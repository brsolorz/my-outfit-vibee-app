import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { createProcessedImageFromUri, ProcessedOutfitImage } from './src/lib/outfitImage';
import { OutfitDetailScreen } from './src/components/detailScreen';
import { AestheticDebugSection, HomeIdentitySection, LovedPiecesSection, RecentOutfitsSection } from './src/components/homeSections';
import {
  FadeInView,
  LoadingScreen,
  PrimaryButton,
  ToastBanner,
  type NoticeTone,
} from './src/components/ui';
import { EMPTY_STYLE_PROFILE, runAestheticBenchmarks } from './src/lib/profile';
import { removeBackgroundWithPhotoroom } from './src/services/backgroundRemoval';
import { deleteOutfit, loadAppData, saveOutfit, updateOutfitImage } from './src/services/outfitRepository';
import { theme } from './src/theme/tokens';
import { OutfitRecord, OutfitSource, StyleProfile } from './src/types/outfit';
import { UploadFlowScreen } from './src/components/uploadFlow';
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from '@expo-google-fonts/manrope';
import { Syne_700Bold } from '@expo-google-fonts/syne';

type NativeCropper = {
  openPicker: (options: {
    mediaType?: 'photo';
    cropping?: boolean;
    compressImageQuality?: number;
    compressImageMaxWidth?: number;
    compressImageMaxHeight?: number;
    freeStyleCropEnabled?: boolean;
    forceJpg?: boolean;
    cropperToolbarTitle?: string;
    cropperChooseText?: string;
    cropperCancelText?: string;
    avoidEmptySpaceAroundImage?: boolean;
    cropperRotateButtonsHidden?: boolean;
  }) => Promise<{ path: string; width?: number; height?: number }>;
  openCropper: (options: {
    path: string;
    width?: number;
    height?: number;
    mediaType?: 'photo';
    compressImageQuality?: number;
    compressImageMaxWidth?: number;
    compressImageMaxHeight?: number;
    freeStyleCropEnabled?: boolean;
    forceJpg?: boolean;
    cropperToolbarTitle?: string;
    cropperChooseText?: string;
    cropperCancelText?: string;
    avoidEmptySpaceAroundImage?: boolean;
    cropperRotateButtonsHidden?: boolean;
  }) => Promise<{ path: string }>;
};

const INTRO_ANIMATION_DURATION_MS = 1700;

type UploadStep = 'idle' | 'source' | 'review' | 'details';

function getNativeCropper(): NativeCropper | null {
  try {
    const module = require('react-native-image-crop-picker');
    return (module.default ?? module) as NativeCropper;
  } catch {
    return null;
  }
}

function getImageSize(uri: string) {
  return new Promise<{ width: number; height: number }>((resolve, reject) => {
    Image.getSize(
      uri,
      (width, height) => resolve({ width, height }),
      reject
    );
  });
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Syne_700Bold,
  });
  const [profile, setProfile] = useState<StyleProfile>(EMPTY_STYLE_PROFILE);
  const [outfits, setOutfits] = useState<OutfitRecord[]>([]);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [source, setSource] = useState<OutfitSource>('phone');
  const [selectedOutfitId, setSelectedOutfitId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasFinishedIntro, setHasFinishedIntro] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isPickingImage, setIsPickingImage] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isUpdatingOutfitImage, setIsUpdatingOutfitImage] = useState(false);
  const [uploadStep, setUploadStep] = useState<UploadStep>('idle');
  const [processedUpload, setProcessedUpload] = useState<ProcessedOutfitImage | null>(null);
  const [isReviewConfirmed, setIsReviewConfirmed] = useState(false);
  const [identityRefreshKey, setIdentityRefreshKey] = useState(0);
  const [uploadNotice, setUploadNotice] = useState<{ tone: NoticeTone; title: string; body: string } | null>(null);
  const [toastNotice, setToastNotice] = useState<{ tone: NoticeTone; title: string; body?: string } | null>(null);
  const benchmarkResults = useMemo(() => runAestheticBenchmarks(), []);

  function showToast(tone: NoticeTone, title: string, body?: string) {
    setToastNotice({ tone, title, body });
  }

  function showUploadNotice(tone: NoticeTone, title: string, body: string) {
    setUploadNotice({ tone, title, body });
  }

  useEffect(() => {
    async function bootstrap() {
      try {
        const appData = await loadAppData();
        setProfile(appData.profile);
        setOutfits(appData.outfits);
      } catch {
        setProfile(EMPTY_STYLE_PROFILE);
        setOutfits([]);
        showToast('error', 'Could not load outfits', 'Try reloading the app.');
      } finally {
        setIsLoading(false);
      }
    }

    void bootstrap();
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setHasFinishedIntro(true);
    }, INTRO_ANIMATION_DURATION_MS);

    return () => {
      clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    if (!toastNotice) {
      return;
    }

    const timeout = setTimeout(() => {
      setToastNotice(null);
    }, 2600);

    return () => {
      clearTimeout(timeout);
    };
  }, [toastNotice]);

  async function runSmartReview(uri: string) {
    setIsProcessingImage(true);

    try {
      const smartImage = await removeBackgroundWithPhotoroom(uri);
      setProcessedUpload(smartImage);
      setIsReviewConfirmed(false);
    } catch (smartError) {
      try {
        const fallbackImage = await createProcessedImageFromUri(uri);
        setProcessedUpload(fallbackImage);
        setIsReviewConfirmed(false);
        showUploadNotice(
          'warning',
          'Smart cutout missed the outfit',
          `${smartError instanceof Error ? smartError.message : 'Unknown smart cutout error.'} You can still crop and continue.`
        );
      } catch (manualError) {
        showUploadNotice(
          'error',
          'Photo processing failed',
          `${smartError instanceof Error ? smartError.message : 'Unknown smart cutout error.'} Manual fallback also failed: ${manualError instanceof Error ? manualError.message : 'Unknown manual fallback error.'}`
        );
        setProcessedUpload(null);
      }
    } finally {
      setIsProcessingImage(false);
    }
  }

  async function handlePickImage() {
    setIsPickingImage(true);

    try {
      const cropper = getNativeCropper();
      if (!cropper) {
        showUploadNotice('error', 'Crop unavailable', 'Open the app in the development build instead of Expo Go to use photo uploads.');
        return;
      }

      const picked = await cropper.openPicker({
        mediaType: 'photo',
        cropping: false,
        compressImageQuality: 1,
        cropperToolbarTitle: 'Crop tight for best cutout',
        cropperChooseText: 'Use crop',
        cropperCancelText: 'Back',
      });

      if (picked?.path) {
        setSource('phone');
        setUploadNotice(null);
        setUploadStep('review');
        const cropped = await openNativeCropper(picked.path);
        if (cropped?.path) {
          await runSmartReview(cropped.path);
        } else {
          setUploadStep('source');
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The selected photo could not be loaded.';
      if (!message.toLowerCase().includes('cancel')) {
        showUploadNotice('error', 'Photo selection failed', message);
      } else {
        setUploadStep('source');
      }
    } finally {
      setIsPickingImage(false);
    }
  }

  async function handleResetSmartPreview() {
    if (!processedUpload) {
      return;
    }

    await runSmartReview(processedUpload.imageUri);
  }

  async function openNativeCropper(uri: string) {
    const cropper = getNativeCropper();
    if (!cropper) {
      throw new Error('The native cropper is not available. Install and open the development build instead of Expo Go.');
    }

    const size = await getImageSize(uri);

    return cropper.openCropper({
      path: uri,
      width: Math.round(size.width),
      height: Math.round(size.height),
      mediaType: 'photo',
      compressImageQuality: 1,
      freeStyleCropEnabled: true,
      forceJpg: false,
      cropperToolbarTitle: 'Crop tight for best cutout',
      cropperChooseText: 'Use crop',
      cropperCancelText: 'Back',
      avoidEmptySpaceAroundImage: true,
      cropperRotateButtonsHidden: false,
    });
  }

  async function handleStartUploadCrop() {
    if (!processedUpload) {
      return;
    }

    try {
      const result = await openNativeCropper(processedUpload.processedImageUri);
      if (!result?.path) {
        return;
      }

      setIsProcessingImage(true);
      const croppedImage = await createProcessedImageFromUri(result.path, processedUpload.imageUri);
      setProcessedUpload(croppedImage);
      setIsReviewConfirmed(false);
      setUploadNotice(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The outfit photo could not be cropped.';
      if (!message.toLowerCase().includes('cancel')) {
        showUploadNotice('error', 'Crop unavailable', message);
      }
    } finally {
      setIsProcessingImage(false);
    }
  }

  async function handleSaveOutfit() {
    if (!title.trim()) {
      showUploadNotice('warning', 'Add a title', 'Give the outfit a short name before saving it.');
      return;
    }

    if (source === 'phone' && !processedUpload) {
      showUploadNotice('warning', 'Add a photo', 'Choose a photo from your phone before saving a phone upload.');
      return;
    }

    if (processedUpload && !isReviewConfirmed) {
      showUploadNotice('warning', 'Confirm the outfit cutout', 'Tap approve after reviewing the processed outfit image.');
      return;
    }

    setIsSaving(true);

    try {
      const appData = await saveOutfit({
        title,
        notes,
        source,
        imageUri: processedUpload?.imageUri,
        processedImageUri: processedUpload?.processedImageUri,
        dominantColors: processedUpload?.dominantColors,
        imageProcessingMode: processedUpload?.imageProcessingMode,
      });

      setProfile(appData.profile);
      setOutfits(appData.outfits);
      setTitle('');
      setNotes('');
      setSource('phone');
      setProcessedUpload(null);
      setIsReviewConfirmed(false);
      setUploadNotice(null);
      setUploadStep('idle');
      setIdentityRefreshKey((current) => current + 1);
    } catch {
      showUploadNotice('error', 'Save failed', 'The outfit could not be saved.');
    } finally {
      setIsSaving(false);
    }
  }

  function handleDeleteOutfit(outfitId: string) {
    Alert.alert(
      'Delete outfit?',
      'This will remove the outfit from your vibee.id on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const appData = await deleteOutfit(outfitId);
              setProfile(appData.profile);
              setOutfits(appData.outfits);
              setSelectedOutfitId(null);
              showToast('success', 'Outfit deleted', 'The outfit was removed from this device.');
            } catch {
              showToast('error', 'Delete failed', 'The outfit could not be deleted.');
            }
          },
        },
      ]
    );
  }

  function handleCancelUpload() {
    setUploadStep('idle');
    setTitle('');
    setNotes('');
    setSource('phone');
    setProcessedUpload(null);
    setIsReviewConfirmed(false);
    setUploadNotice(null);
  }

  function handleStartUploadFlow() {
    setTitle('');
    setNotes('');
    setSource('phone');
    setProcessedUpload(null);
    setIsReviewConfirmed(false);
    setUploadNotice(null);
    setUploadStep('source');
  }

  function handleSelectUploadSource(nextSource: OutfitSource) {
    setSource(nextSource);

    if (nextSource === 'phone') {
      void handlePickImage();
      return;
    }

    showUploadNotice(
      'info',
      'Coming soon',
      `${nextSource === 'instagram' ? 'Instagram post' : 'TikTok post'} upload is on the roadmap. For now, use a photo from your camera roll.`
    );
  }

  function handleApproveReview() {
    setIsReviewConfirmed(true);
    setUploadNotice(null);
    setUploadStep('details');
  }

  async function handleStartDetailCrop(outfit: OutfitRecord) {
    const sourceUri = outfit.processedImageUri ?? outfit.imageUri;
    if (!sourceUri) {
      return;
    }

    try {
      setIsUpdatingOutfitImage(true);
      const result = await openNativeCropper(sourceUri);
      if (!result?.path) {
        return;
      }

      const croppedImage = await createProcessedImageFromUri(result.path, outfit.imageUri ?? sourceUri);
      const appData = await updateOutfitImage(outfit.id, {
        processedImageUri: croppedImage.processedImageUri,
        dominantColors: croppedImage.dominantColors,
        imageProcessingMode: croppedImage.imageProcessingMode,
      });
      setProfile(appData.profile);
      setOutfits(appData.outfits);
      showToast('success', 'Photo updated', 'The outfit image was refreshed.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The outfit photo could not be cropped.';
      if (!message.toLowerCase().includes('cancel')) {
        showToast('error', 'Crop unavailable', message);
      }
    } finally {
      setIsUpdatingOutfitImage(false);
    }
  }

  const selectedOutfit = outfits.find((outfit) => outfit.id === selectedOutfitId) ?? null;

  if (!fontsLoaded || isLoading || !hasFinishedIntro) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="light" />
        <LoadingScreen />
        {toastNotice ? <ToastBanner tone={toastNotice.tone} title={toastNotice.title} body={toastNotice.body} /> : null}
      </SafeAreaView>
    );
  }

  if (selectedOutfit) {
    return (
      <>
        <OutfitDetailScreen
          outfit={selectedOutfit}
          isUpdatingOutfitImage={isUpdatingOutfitImage}
          onBack={() => setSelectedOutfitId(null)}
          onCrop={() => void handleStartDetailCrop(selectedOutfit)}
          onDelete={() => handleDeleteOutfit(selectedOutfit.id)}
        />
        {toastNotice ? <ToastBanner tone={toastNotice.tone} title={toastNotice.title} body={toastNotice.body} /> : null}
      </>
    );
  }

  if (uploadStep !== 'idle') {
    return (
      <>
        <UploadFlowScreen
          uploadStep={uploadStep}
          processedUpload={processedUpload}
          isProcessingImage={isProcessingImage}
          isSaving={isSaving}
          title={title}
          notes={notes}
          onChangeTitle={setTitle}
          onChangeNotes={setNotes}
          onClose={handleCancelUpload}
          onSelectSource={handleSelectUploadSource}
          onApprove={handleApproveReview}
          onCrop={() => void handleStartUploadCrop()}
          onRevert={() => void handleResetSmartPreview()}
          onSave={handleSaveOutfit}
          notice={uploadNotice}
        />
        {toastNotice ? <ToastBanner tone={toastNotice.tone} title={toastNotice.title} body={toastNotice.body} /> : null}
      </>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <FadeInView style={styles.headerBlock}>
          <Text style={styles.eyebrow}>your vibee.id</Text>
        </FadeInView>

        <HomeIdentitySection outfitsCount={outfits.length} profile={profile} refreshKey={identityRefreshKey} />
        <RecentOutfitsSection outfits={outfits} onSelectOutfit={setSelectedOutfitId} />
        <LovedPiecesSection profile={profile} />
        <AestheticDebugSection profile={profile} benchmarkResults={benchmarkResults} />

        <FadeInView delay={190} style={styles.section}>
          <PrimaryButton label="Upload new outfit" onPress={handleStartUploadFlow} />
        </FadeInView>
      </ScrollView>
      {toastNotice ? <ToastBanner tone={toastNotice.tone} title={toastNotice.title} body={toastNotice.body} /> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.canvas,
  },
  loadingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 14,
    backgroundColor: theme.colors.canvas,
  },
  loadingWordRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 1,
  },
  loadingWordLetter: {
    color: theme.colors.text,
    fontSize: 42,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  loadingCopy: {
    color: theme.colors.textSoft,
    fontSize: 14,
    letterSpacing: 0.8,
    textTransform: 'lowercase',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 48,
    gap: 28,
  },
  headerBlock: {
    gap: 10,
  },
  eyebrow: {
    color: theme.colors.accentSoft,
    fontFamily: theme.fonts.bodyBold,
    fontSize: theme.type.eyebrow.fontSize,
    letterSpacing: theme.type.eyebrow.letterSpacing,
    textTransform: 'lowercase',
  },
  title: {
    color: theme.colors.text,
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 38,
  },
  identityCard: {
    paddingVertical: 12,
    gap: 16,
    alignItems: 'center',
  },
  emptyIdentityState: {
    gap: 8,
    alignItems: 'center',
  },
  emptyIdentityTitle: {
    color: theme.colors.text,
    fontSize: 24,
    fontWeight: '700',
  },
  emptyIdentityCopy: {
    color: theme.colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  identityHero: {
    color: theme.colors.text,
    fontSize: 40,
    fontWeight: '700',
    lineHeight: 42,
    textAlign: 'center',
  },
  paletteCircleRow: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityRefreshShell: {
    alignItems: 'center',
    gap: 14,
    paddingVertical: 8,
  },
  identityRefreshPaletteRow: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityRefreshCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: theme.colors.surfaceAlt,
    borderWidth: 2,
    borderColor: theme.colors.border,
  },
  identityRefreshLabel: {
    color: theme.colors.textSoft,
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 1.1,
    textTransform: 'lowercase',
  },
  paletteCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 3,
    borderColor: theme.colors.canvas,
  },
  identitySubAesthetics: {
    gap: 4,
    alignItems: 'center',
  },
  identitySubAesthetic: {
    color: theme.colors.textSoft,
    fontSize: 15,
    lineHeight: 20,
    textAlign: 'center',
  },
  section: {
    gap: 14,
  },
  uploadStepFrame: {
    minHeight: 520,
  },
  uploadScreen: {
    gap: 22,
  },
  uploadHeroBlock: {
    gap: 10,
    paddingTop: 10,
    paddingBottom: 6,
  },
  uploadLeadCopy: {
    color: theme.colors.textSoft,
    fontSize: 15,
    lineHeight: 22,
    maxWidth: 320,
  },
  detailsHeaderRow: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'flex-start',
  },
  detailsHeaderCopy: {
    flex: 1,
    gap: 10,
  },
  sectionHeadingRow: {
    gap: 4,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: 24,
    fontWeight: '700',
  },
  sectionHint: {
    color: theme.colors.textSoft,
    fontSize: 14,
  },
  emptyPanel: {
    backgroundColor: theme.colors.glass,
    borderRadius: theme.radii.md,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cardCopy: {
    color: theme.colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  lookbookSurface: {
    borderRadius: 18,
    paddingVertical: 10,
    paddingLeft: 4,
    overflow: 'hidden',
    position: 'relative',
  },
  lookbookBackgroundImage: {
    borderRadius: 18,
    opacity: 0.8,
  },
  lookbookSurfaceOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.paperOverlay,
  },
  lookbookRow: {
    gap: 2,
    paddingRight: 4,
    alignItems: 'flex-end',
  },
  carouselCard: {
    backgroundColor: 'transparent',
  },
  lookbookPressed: {
    opacity: 0.84,
    transform: [{ scale: 0.985 }],
  },
  lookbookPhotoShell: {
    width: 178,
    backgroundColor: 'transparent',
  },
  lookbookPhoto: {
    width: '100%',
    resizeMode: 'contain',
    backgroundColor: 'transparent',
  },
  carouselPlaceholder: {
    width: 150,
    height: 220,
    borderRadius: 12,
    backgroundColor: '#E9D5C4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  carouselPlaceholderText: {
    color: '#7C2D12',
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  insightCard: {
    backgroundColor: theme.colors.glass,
    borderRadius: theme.radii.md,
    padding: 18,
    gap: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.soft,
  },
  lovedPieceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  listTitle: {
    color: theme.colors.text,
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: -0.1,
  },
  listMeta: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.body,
    fontSize: theme.type.bodySmall.fontSize,
    lineHeight: theme.type.bodySmall.lineHeight,
    letterSpacing: 0.1,
    textTransform: 'capitalize',
  },
  countPill: {
    color: theme.colors.text,
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
    fontWeight: '700',
    overflow: 'hidden',
  },
  primaryActionButton: {
    backgroundColor: theme.colors.accent,
    borderRadius: theme.radii.sm,
    paddingVertical: 16,
    alignItems: 'center',
    ...theme.shadows.soft,
  },
  primaryActionText: {
    color: theme.colors.canvas,
    fontSize: 16,
    fontWeight: '700',
  },
  uploadSourceStack: {
    gap: 14,
  },
  uploadSourceCard: {
    backgroundColor: theme.colors.glassStrong,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 8,
    ...theme.shadows.glass,
  },
  uploadSourceTitle: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: '700',
  },
  uploadSourceCopy: {
    color: theme.colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  detailsPreviewShell: {
    width: 112,
    borderRadius: 18,
    padding: 8,
    backgroundColor: theme.colors.glass,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  detailsPreviewImage: {
    width: '100%',
    aspectRatio: 4 / 5,
    resizeMode: 'contain',
    backgroundColor: 'transparent',
  },
  secondaryActionButton: {
    borderRadius: theme.radii.sm,
    paddingVertical: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    backgroundColor: theme.colors.surfaceSoft,
  },
  secondaryActionText: {
    color: theme.colors.textMuted,
    fontSize: 15,
    fontWeight: '700',
  },
  formCard: {
    backgroundColor: theme.colors.glassStrong,
    borderRadius: theme.radii.lg,
    padding: 20,
    gap: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.glass,
  },
  inputLabel: {
    color: theme.colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  input: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    backgroundColor: theme.colors.input,
    color: theme.colors.inputText,
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  notesInput: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  sourceRow: {
    flexDirection: 'row',
    gap: 10,
  },
  sourceButton: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceSoft,
  },
  sourceButtonSelected: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  sourceButtonText: {
    color: theme.colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  sourceButtonTextSelected: {
    color: theme.colors.canvas,
  },
  photoPickerButton: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.accent,
    backgroundColor: theme.colors.accentPanel,
    paddingVertical: 14,
    alignItems: 'center',
  },
  photoPickerButtonText: {
    color: theme.colors.accentSoft,
    fontSize: 15,
    fontWeight: '700',
  },
  uploadHintCard: {
    borderRadius: 14,
    backgroundColor: theme.colors.accentPanel,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(198, 138, 82, 0.26)',
  },
  uploadHintText: {
    color: theme.colors.accentSoft,
    fontSize: 13,
    lineHeight: 18,
  },
  processingCard: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    backgroundColor: theme.colors.accentPanel,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(198, 138, 82, 0.26)',
  },
  processingCopy: {
    color: theme.colors.accentSoft,
    fontSize: 14,
    flex: 1,
  },
  reviewCard: {
    backgroundColor: theme.colors.glassStrong,
    borderRadius: 24,
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.glass,
  },
  reviewPreviewFrame: {
    width: '100%',
    borderRadius: 22,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fittedPreviewImage: {
    width: '100%',
    maxHeight: 420,
    resizeMode: 'contain',
  },
  reviewPaletteRow: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reviewPaletteCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  reviewActionsRow: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  reviewActionPill: {
    minWidth: 92,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    backgroundColor: theme.colors.surfaceSoft,
    paddingHorizontal: 16,
    paddingVertical: 11,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  reviewActionPrimary: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  reviewActionIcon: {
    color: theme.colors.textMuted,
    fontSize: 17,
    fontWeight: '700',
  },
  reviewActionText: {
    color: theme.colors.textMuted,
    fontSize: 14,
    fontWeight: '700',
  },
  reviewActionTextPrimary: {
    color: theme.colors.canvas,
  },
  reviewActionIconPrimary: {
    color: theme.colors.canvas,
  },
  secondaryGhostButton: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceSoft,
  },
  secondaryGhostButtonText: {
    color: theme.colors.textMuted,
    fontSize: 14,
    fontWeight: '700',
  },
  reviewWarning: {
    color: theme.colors.accentSoft,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  reviewSuccess: {
    color: theme.colors.success,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  pressableLift: {
    opacity: 0.92,
    transform: [{ scale: 0.985 }],
  },
  pressableSoft: {
    opacity: 0.82,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tag: {
    color: theme.colors.text,
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    fontWeight: '600',
    overflow: 'hidden',
  },
  backButton: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.surfaceSoft,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  backButtonText: {
    color: theme.colors.textMuted,
    fontSize: 14,
    fontWeight: '700',
  },
  closeButton: {
    alignSelf: 'flex-start',
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: theme.colors.surfaceSoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  closeButtonText: {
    color: theme.colors.textMuted,
    fontSize: 26,
    lineHeight: 28,
  },
  detailHero: {
    backgroundColor: theme.colors.glassStrong,
    borderRadius: 28,
    padding: 20,
    gap: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.glass,
  },
  fittedDetailImage: {
    width: '100%',
    borderRadius: 18,
    maxHeight: 420,
    resizeMode: 'contain',
  },
  detailTitle: {
    color: theme.colors.text,
    fontSize: 30,
    fontWeight: '700',
  },
  detailMeta: {
    color: theme.colors.textSoft,
    fontSize: 14,
    textTransform: 'capitalize',
    letterSpacing: 0.4,
  },
  detailNotes: {
    color: theme.colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  detailPaletteRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  detailPaletteCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: theme.colors.canvas,
  },
  deleteButton: {
    marginTop: 4,
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: 'rgba(242, 155, 155, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(242, 155, 155, 0.22)',
  },
  deleteButtonText: {
    color: theme.colors.danger,
    fontSize: 14,
    fontWeight: '700',
  },
  detailSection: {
    backgroundColor: theme.colors.glassStrong,
    borderRadius: 24,
    padding: 18,
    gap: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.glass,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: 14,
  },
  breakdownCopy: {
    flex: 1,
    gap: 2,
  },
  breakdownDescriptor: {
    color: theme.colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
  },
});
