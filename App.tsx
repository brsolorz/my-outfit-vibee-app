import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ImageBackground,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { createProcessedImageFromUri, ProcessedOutfitImage } from './src/lib/outfitImage';
import { EMPTY_STYLE_PROFILE } from './src/lib/profile';
import { removeBackgroundWithPhotoroom } from './src/services/backgroundRemoval';
import { deleteOutfit, loadAppData, saveOutfit, updateOutfitImage } from './src/services/outfitRepository';
import { OutfitRecord, OutfitSource, StyleProfile } from './src/types/outfit';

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

const sourceOptions: { label: string; value: OutfitSource }[] = [
  { label: 'Instagram', value: 'instagram' },
  { label: 'TikTok', value: 'tiktok' },
  { label: 'Phone', value: 'phone' },
];

const LOOKBOOK_BACKGROUND_URI =
  'https://images.pexels.com/photos/10526896/pexels-photo-10526896.jpeg?cs=srgb&dl=pexels-ron-lach-10526896.jpg&fm=jpg';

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
  const [profile, setProfile] = useState<StyleProfile>(EMPTY_STYLE_PROFILE);
  const [outfits, setOutfits] = useState<OutfitRecord[]>([]);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [source, setSource] = useState<OutfitSource>('phone');
  const [selectedOutfitId, setSelectedOutfitId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isPickingImage, setIsPickingImage] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isUpdatingOutfitImage, setIsUpdatingOutfitImage] = useState(false);
  const [uploadStep, setUploadStep] = useState<UploadStep>('idle');
  const [processedUpload, setProcessedUpload] = useState<ProcessedOutfitImage | null>(null);
  const [isReviewConfirmed, setIsReviewConfirmed] = useState(false);

  useEffect(() => {
    async function bootstrap() {
      try {
        const appData = await loadAppData();
        setProfile(appData.profile);
        setOutfits(appData.outfits);
      } catch {
        setProfile(EMPTY_STYLE_PROFILE);
        setOutfits([]);
        Alert.alert('Could not load outfits', 'Try reloading the app.');
      } finally {
        setIsLoading(false);
      }
    }

    void bootstrap();
  }, []);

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
        Alert.alert(
          'Smart cutout failed',
          `${smartError instanceof Error ? smartError.message : 'Unknown smart cutout error.'}\n\nYou can still crop the photo manually before saving.`
        );
      } catch (manualError) {
        Alert.alert(
          'Smart cutout failed',
          `${smartError instanceof Error ? smartError.message : 'Unknown smart cutout error.'}\n\nManual fallback also failed: ${manualError instanceof Error ? manualError.message : 'Unknown manual fallback error.'}`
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
        Alert.alert('Crop unavailable', 'Open the app in the development build instead of Expo Go to use photo uploads.');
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
        Alert.alert('Photo selection failed', message);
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
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The outfit photo could not be cropped.';
      if (!message.toLowerCase().includes('cancel')) {
        Alert.alert('Crop unavailable', message);
      }
    } finally {
      setIsProcessingImage(false);
    }
  }

  async function handleSaveOutfit() {
    if (!title.trim()) {
      Alert.alert('Add a title', 'Give the outfit a short name before saving it.');
      return;
    }

    if (source === 'phone' && !processedUpload) {
      Alert.alert('Add a photo', 'Choose a photo from your phone before saving a phone upload.');
      return;
    }

    if (processedUpload && !isReviewConfirmed) {
      Alert.alert('Confirm the outfit cutout', 'Tap "Looks good" after reviewing the processed outfit image.');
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
      setUploadStep('idle');
      Alert.alert('Outfit saved', 'Your outfit is now stored on this device.');
    } catch {
      Alert.alert('Save failed', 'The outfit could not be saved.');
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
            } catch {
              Alert.alert('Delete failed', 'The outfit could not be deleted.');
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
  }

  function handleStartUploadFlow() {
    setTitle('');
    setNotes('');
    setSource('phone');
    setProcessedUpload(null);
    setIsReviewConfirmed(false);
    setUploadStep('source');
  }

  function handleSelectUploadSource(nextSource: OutfitSource) {
    setSource(nextSource);

    if (nextSource === 'phone') {
      void handlePickImage();
      return;
    }

    Alert.alert('Coming soon', `${nextSource === 'instagram' ? 'Instagram post' : 'TikTok post'} upload is not implemented yet.`);
  }

  function handleApproveReview() {
    setIsReviewConfirmed(true);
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
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The outfit photo could not be cropped.';
      if (!message.toLowerCase().includes('cancel')) {
        Alert.alert('Crop unavailable', message);
      }
    } finally {
      setIsUpdatingOutfitImage(false);
    }
  }

  const selectedOutfit = outfits.find((outfit) => outfit.id === selectedOutfitId) ?? null;

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color="#264653" />
        <Text style={styles.loadingCopy}>Loading your vibee.id...</Text>
      </SafeAreaView>
    );
  }

  if (selectedOutfit) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Pressable onPress={() => setSelectedOutfitId(null)} style={styles.backButton}>
            <Text style={styles.backButtonText}>Back to vibee.id</Text>
          </Pressable>

          <View style={styles.detailHero}>
            {selectedOutfit.processedImageUri || selectedOutfit.imageUri ? (
              <FittedDetailImage uri={selectedOutfit.processedImageUri ?? selectedOutfit.imageUri!} />
            ) : null}
            <Text style={styles.detailTitle}>{selectedOutfit.title}</Text>
            <Text style={styles.detailMeta}>
              {selectedOutfit.source} upload • {new Date(selectedOutfit.createdAt).toLocaleDateString()}
            </Text>
            <Text style={styles.detailNotes}>{selectedOutfit.notes || 'No notes added yet.'}</Text>
            <View style={styles.detailPaletteRow}>
              {selectedOutfit.dominantColors.slice(0, 4).map((color) => (
                <View key={`${selectedOutfit.id}-${color}`} style={[styles.detailPaletteCircle, { backgroundColor: color }]} />
              ))}
            </View>
            {selectedOutfit.processedImageUri || selectedOutfit.imageUri ? (
              <Pressable
                onPress={() => void handleStartDetailCrop(selectedOutfit)}
                style={styles.secondaryGhostButton}
              >
                <Text style={styles.secondaryGhostButtonText}>Crop photo</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={() => handleDeleteOutfit(selectedOutfit.id)} style={styles.deleteButton}>
              <Text style={styles.deleteButtonText}>Delete outfit</Text>
            </Pressable>
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.sectionTitle}>Outfit breakdown</Text>
            {selectedOutfit.pieces.map((piece) => (
              <View key={piece.id} style={styles.breakdownRow}>
                <View style={styles.breakdownCopy}>
                  <Text style={styles.listTitle}>{piece.name}</Text>
                  <Text style={styles.listMeta}>{piece.category}</Text>
                </View>
                <Text style={styles.breakdownDescriptor}>{piece.descriptor}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (uploadStep !== 'idle') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Pressable onPress={handleCancelUpload} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>×</Text>
          </Pressable>

          {uploadStep === 'source' ? (
            <View style={styles.uploadScreen}>
              <View style={styles.headerBlock}>
                <Text style={styles.eyebrow}>new outfit</Text>
                <Text style={styles.title}>How do you want to add this outfit?</Text>
              </View>

              <View style={styles.uploadSourceStack}>
                <Pressable onPress={() => handleSelectUploadSource('instagram')} style={styles.uploadSourceCard}>
                  <Text style={styles.uploadSourceTitle}>Instagram post</Text>
                  <Text style={styles.uploadSourceCopy}>Paste or link a photo post later.</Text>
                </Pressable>
                <Pressable onPress={() => handleSelectUploadSource('tiktok')} style={styles.uploadSourceCard}>
                  <Text style={styles.uploadSourceTitle}>TikTok post</Text>
                  <Text style={styles.uploadSourceCopy}>Use a TikTok photo post later.</Text>
                </Pressable>
                <Pressable onPress={() => handleSelectUploadSource('phone')} style={styles.uploadSourceCard}>
                  <Text style={styles.uploadSourceTitle}>Photo from camera roll</Text>
                  <Text style={styles.uploadSourceCopy}>Pick a photo, crop it, then review the cutout.</Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          {uploadStep === 'review' ? (
            <View style={styles.uploadScreen}>
              <View style={styles.headerBlock}>
                <Text style={styles.eyebrow}>review</Text>
                <Text style={styles.title}>Make sure the outfit cutout looks right.</Text>
              </View>

              {isProcessingImage ? (
                <View style={styles.processingCard}>
                  <ActivityIndicator color="#B45309" />
                  <Text style={styles.processingCopy}>Building a smart outfit cutout and palette...</Text>
                </View>
              ) : null}

              {processedUpload ? (
                <View style={styles.reviewCard}>
                  <Text style={styles.reviewTitle}>Outfit preview</Text>

                  <View style={styles.reviewPreviewFrame}>
                    <FittedPreviewImage uri={processedUpload.processedImageUri} />
                  </View>

                  <View style={styles.reviewPaletteRow}>
                    {processedUpload.dominantColors.map((color) => (
                      <View key={`${processedUpload.processedImageUri}-${color}`} style={[styles.reviewPaletteCircle, { backgroundColor: color }]} />
                    ))}
                  </View>

                  <View style={styles.reviewActionsRow}>
                    <Pressable onPress={handleApproveReview} style={[styles.reviewActionPill, styles.reviewActionPrimary]}>
                      <Text style={[styles.reviewActionIcon, styles.reviewActionIconPrimary]}>✓</Text>
                      <Text style={[styles.reviewActionText, styles.reviewActionTextPrimary]}>Approve</Text>
                    </Pressable>
                    <Pressable onPress={() => void handleStartUploadCrop()} style={styles.reviewActionPill}>
                      <Text style={styles.reviewActionIcon}>✂</Text>
                      <Text style={styles.reviewActionText}>Crop</Text>
                    </Pressable>
                    <Pressable onPress={() => void handleResetSmartPreview()} style={styles.reviewActionPill}>
                      <Text style={styles.reviewActionIcon}>↺</Text>
                      <Text style={styles.reviewActionText}>Revert</Text>
                    </Pressable>
                  </View>
                </View>
              ) : (
                <View style={styles.uploadHintCard}>
                  <Text style={styles.uploadHintText}>Pick a photo to review your outfit cutout.</Text>
                </View>
              )}
            </View>
          ) : null}

          {uploadStep === 'details' ? (
            <View style={styles.uploadScreen}>
              <View style={styles.detailsHeaderRow}>
                <View style={styles.detailsHeaderCopy}>
                  <Text style={styles.eyebrow}>details</Text>
                  <Text style={styles.title}>Give this outfit a name and add notes if you want.</Text>
                </View>
                {processedUpload ? (
                  <View style={styles.detailsPreviewShell}>
                    <Image source={{ uri: processedUpload.processedImageUri }} style={styles.detailsPreviewImage} />
                  </View>
                ) : null}
              </View>

              <View style={styles.formCard}>
                <Text style={styles.inputLabel}>Outfit title</Text>
                <TextInput
                  placeholder="Sunday brunch look"
                  placeholderTextColor="#94A3B8"
                  style={styles.input}
                  value={title}
                  onChangeText={setTitle}
                />

                <Text style={styles.inputLabel}>Optional notes</Text>
                <TextInput
                  placeholder="Oversized blazer, trousers, and silver bag."
                  placeholderTextColor="#94A3B8"
                  style={[styles.input, styles.notesInput]}
                  value={notes}
                  onChangeText={setNotes}
                  multiline
                />

                <Pressable
                  onPress={handleSaveOutfit}
                  disabled={isSaving || isProcessingImage}
                  style={[styles.primaryActionButton, (isSaving || isProcessingImage) && styles.buttonDisabled]}
                >
                  <Text style={styles.primaryActionText}>{isSaving ? 'Saving...' : 'Save outfit'}</Text>
                </Pressable>

                <Pressable onPress={handleCancelUpload} style={styles.secondaryActionButton}>
                  <Text style={styles.secondaryActionText}>Cancel</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.headerBlock}>
          <Text style={styles.eyebrow}>your vibee.id</Text>
          <Text style={styles.title}>Your style identity, built from the outfits you save.</Text>
        </View>

        <View style={styles.identityCard}>
          {outfits.length === 0 ? (
            <View style={styles.emptyIdentityState}>
              <Text style={styles.emptyIdentityTitle}>No vibee yet</Text>
              <Text style={styles.emptyIdentityCopy}>
                Find out your color palette and aesthetic to complete your vibee.id :)
              </Text>
            </View>
          ) : (
            <>
              <Text style={styles.identityLabel}>Average color palette</Text>
              <View style={styles.paletteCircleRow}>
                {profile.colorPalettes[0]?.colors.map((color) => (
                  <View key={color} style={[styles.paletteCircle, { backgroundColor: color }]} />
                ))}
              </View>
              <Text style={styles.identityLabel}>Average aesthetics</Text>
              <View style={styles.tagRow}>
                {profile.aesthetics.map((aesthetic) => (
                  <Text key={aesthetic} style={styles.tag}>
                    {aesthetic}
                  </Text>
                ))}
              </View>
            </>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeadingRow}>
            <Text style={styles.sectionTitle}>Recent outfits</Text>
            <Text style={styles.sectionHint}>
              {outfits.length > 0 ? 'Tap a look to open the breakdown.' : 'Your saved looks will appear here.'}
            </Text>
          </View>

          {outfits.length === 0 ? (
            <View style={styles.emptyPanel}>
              <Text style={styles.cardCopy}>No outfits yet. Upload one below to start your carousel.</Text>
            </View>
          ) : (
            <ImageBackground source={{ uri: LOOKBOOK_BACKGROUND_URI }} imageStyle={styles.lookbookBackgroundImage} style={styles.lookbookSurface}>
              <View style={styles.lookbookSurfaceOverlay} />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.lookbookRow}>
                {outfits.slice(0, 12).map((outfit, index) => (
                <Pressable key={outfit.id} onPress={() => setSelectedOutfitId(outfit.id)} style={styles.carouselCard}>
                  {outfit.processedImageUri || outfit.imageUri ? (
                    <OutfitLookbookImage
                      uri={outfit.processedImageUri ?? outfit.imageUri!}
                      rotation={index % 3 === 0 ? -3 : index % 3 === 1 ? 2 : -1}
                    />
                  ) : (
                    <View style={styles.carouselPlaceholder}>
                      <Text style={styles.carouselPlaceholderText}>{outfit.source}</Text>
                    </View>
                  )}
                </Pressable>
              ))}
              </ScrollView>
            </ImageBackground>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Most loved pieces</Text>
          {profile.lovedPieces.length === 0 ? (
            <View style={styles.emptyPanel}>
              <Text style={styles.cardCopy}>Once you save a few outfits, your most repeated pieces will show up here.</Text>
            </View>
          ) : (
            <View style={styles.insightCard}>
              {profile.lovedPieces.map((piece) => (
                <View key={piece.name} style={styles.lovedPieceRow}>
                  <View>
                    <Text style={styles.listTitle}>{piece.name}</Text>
                    <Text style={styles.listMeta}>{piece.reason}</Text>
                  </View>
                  <Text style={styles.countPill}>{piece.appearances} looks</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Pressable onPress={handleStartUploadFlow} style={styles.primaryActionButton}>
            <Text style={styles.primaryActionText}>Upload new outfit</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function OutfitLookbookImage({ uri, rotation }: { uri: string; rotation: number }) {
  const [aspectRatio, setAspectRatio] = useState(4 / 6);

  useEffect(() => {
    let isActive = true;

    Image.getSize(
      uri,
      (width, height) => {
        if (!isActive || height === 0) {
          return;
        }
        setAspectRatio(Math.min(1, Math.max(0.56, width / height)));
      },
      () => {
        if (isActive) {
          setAspectRatio(4 / 6);
        }
      }
    );

    return () => {
      isActive = false;
    };
  }, [uri]);

  return (
    <View style={[styles.lookbookPhotoShell, { transform: [{ rotate: `${rotation}deg` }] }]}>
      <Image source={{ uri }} style={[styles.lookbookPhoto, { aspectRatio }]} />
    </View>
  );
}

function FittedPreviewImage({ uri }: { uri: string }) {
  const [aspectRatio, setAspectRatio] = useState(4 / 5);

  useEffect(() => {
    let isActive = true;

    Image.getSize(
      uri,
      (width, height) => {
        if (!isActive || height === 0) {
          return;
        }
        setAspectRatio(Math.min(1.1, Math.max(0.5, width / height)));
      },
      () => {
        if (isActive) {
          setAspectRatio(4 / 5);
        }
      }
    );

    return () => {
      isActive = false;
    };
  }, [uri]);

  return <Image source={{ uri }} style={[styles.fittedPreviewImage, { aspectRatio }]} />;
}

function FittedDetailImage({ uri }: { uri: string }) {
  const [aspectRatio, setAspectRatio] = useState(4 / 5);

  useEffect(() => {
    let isActive = true;

    Image.getSize(
      uri,
      (width, height) => {
        if (!isActive || height === 0) {
          return;
        }
        setAspectRatio(Math.min(1.1, Math.max(0.5, width / height)));
      },
      () => {
        if (isActive) {
          setAspectRatio(4 / 5);
        }
      }
    );

    return () => {
      isActive = false;
    };
  }, [uri]);

  return <Image source={{ uri }} style={[styles.fittedDetailImage, { aspectRatio }]} />;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F3EE',
  },
  loadingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#F8F3EE',
  },
  loadingCopy: {
    color: '#52606D',
    fontSize: 15,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 40,
    gap: 22,
  },
  headerBlock: {
    gap: 10,
  },
  eyebrow: {
    color: '#B45309',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.1,
    textTransform: 'lowercase',
  },
  title: {
    color: '#1F2937',
    fontSize: 30,
    fontWeight: '700',
    lineHeight: 36,
  },
  identityCard: {
    backgroundColor: '#FFF8F1',
    borderRadius: 28,
    padding: 22,
    gap: 16,
    borderWidth: 1,
    borderColor: '#F2E7DB',
  },
  emptyIdentityState: {
    gap: 8,
    alignItems: 'flex-start',
  },
  emptyIdentityTitle: {
    color: '#9A3412',
    fontSize: 22,
    fontWeight: '700',
  },
  emptyIdentityCopy: {
    color: '#6B7280',
    fontSize: 15,
    lineHeight: 22,
  },
  identityLabel: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  paletteCircleRow: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  paletteCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  section: {
    gap: 12,
  },
  uploadScreen: {
    gap: 18,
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
    color: '#1F2937',
    fontSize: 24,
    fontWeight: '700',
  },
  sectionHint: {
    color: '#6B7280',
    fontSize: 14,
  },
  emptyPanel: {
    backgroundColor: '#FFF8F1',
    borderRadius: 20,
    padding: 18,
  },
  cardCopy: {
    color: '#6B7280',
    fontSize: 15,
    lineHeight: 22,
  },
  lookbookSurface: {
    borderRadius: 10,
    paddingVertical: 14,
    paddingLeft: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  lookbookBackgroundImage: {
    borderRadius: 10,
    opacity: 0.68,
  },
  lookbookSurfaceOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(252, 248, 241, 0.18)',
  },
  lookbookRow: {
    gap: 6,
    paddingRight: 10,
    alignItems: 'flex-end',
  },
  carouselCard: {
    backgroundColor: 'transparent',
  },
  lookbookPhotoShell: {
    width: 168,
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
    backgroundColor: '#FFF8F1',
    borderRadius: 20,
    padding: 18,
    gap: 14,
  },
  lovedPieceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  listTitle: {
    color: '#18212F',
    fontSize: 16,
    fontWeight: '600',
  },
  listMeta: {
    color: '#667085',
    fontSize: 14,
    lineHeight: 20,
    textTransform: 'capitalize',
  },
  countPill: {
    color: '#3F3F46',
    backgroundColor: '#E7E5E4',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
    fontWeight: '700',
    overflow: 'hidden',
  },
  primaryActionButton: {
    backgroundColor: '#264653',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryActionText: {
    color: '#FFFBF5',
    fontSize: 16,
    fontWeight: '700',
  },
  uploadSourceStack: {
    gap: 14,
  },
  uploadSourceCard: {
    backgroundColor: '#FFF8F1',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: '#F0E2D1',
    gap: 6,
  },
  uploadSourceTitle: {
    color: '#1F2937',
    fontSize: 20,
    fontWeight: '700',
  },
  uploadSourceCopy: {
    color: '#6B7280',
    fontSize: 14,
    lineHeight: 20,
  },
  detailsPreviewShell: {
    width: 112,
    borderRadius: 18,
    padding: 8,
    backgroundColor: '#FFF8F1',
    borderWidth: 1,
    borderColor: '#F0E2D1',
  },
  detailsPreviewImage: {
    width: '100%',
    aspectRatio: 4 / 5,
    resizeMode: 'contain',
    backgroundColor: 'transparent',
  },
  secondaryActionButton: {
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D6C8BA',
  },
  secondaryActionText: {
    color: '#6B7280',
    fontSize: 15,
    fontWeight: '700',
  },
  formCard: {
    backgroundColor: '#FFF8F1',
    borderRadius: 24,
    padding: 18,
    gap: 12,
  },
  inputLabel: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8DED3',
    backgroundColor: '#FFFFFF',
    color: '#0F172A',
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
    borderColor: '#D9CFC3',
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  sourceButtonSelected: {
    backgroundColor: '#264653',
    borderColor: '#264653',
  },
  sourceButtonText: {
    color: '#475569',
    fontSize: 13,
    fontWeight: '700',
  },
  sourceButtonTextSelected: {
    color: '#FFF8F1',
  },
  photoPickerButton: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F4A261',
    backgroundColor: '#FFF4E8',
    paddingVertical: 14,
    alignItems: 'center',
  },
  photoPickerButtonText: {
    color: '#B45309',
    fontSize: 15,
    fontWeight: '700',
  },
  uploadHintCard: {
    borderRadius: 14,
    backgroundColor: '#FFF4E8',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  uploadHintText: {
    color: '#9A3412',
    fontSize: 13,
    lineHeight: 18,
  },
  processingCard: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    backgroundColor: '#FFF4E8',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  processingCopy: {
    color: '#9A3412',
    fontSize: 14,
    flex: 1,
  },
  reviewCard: {
    backgroundColor: '#FFFDF8',
    borderRadius: 18,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: '#F0E2D1',
  },
  reviewTitle: {
    color: '#1F2937',
    fontSize: 18,
    fontWeight: '700',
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
    borderColor: '#DCCDBE',
    backgroundColor: '#FFFCF8',
    paddingHorizontal: 16,
    paddingVertical: 11,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  reviewActionPrimary: {
    backgroundColor: '#264653',
    borderColor: '#264653',
  },
  reviewActionIcon: {
    color: '#475569',
    fontSize: 17,
    fontWeight: '700',
  },
  reviewActionText: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '700',
  },
  reviewActionTextPrimary: {
    color: '#FFFBF5',
  },
  reviewActionIconPrimary: {
    color: '#FFFBF5',
  },
  secondaryGhostButton: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCCDBE',
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#FFFDF8',
  },
  secondaryGhostButtonText: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '700',
  },
  reviewWarning: {
    color: '#B45309',
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  reviewSuccess: {
    color: '#166534',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tag: {
    color: '#124559',
    backgroundColor: '#D7EEF4',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    fontWeight: '600',
    overflow: 'hidden',
  },
  backButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF8F1',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  backButtonText: {
    color: '#264653',
    fontSize: 14,
    fontWeight: '700',
  },
  closeButton: {
    alignSelf: 'flex-start',
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFF8F1',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F0E2D1',
  },
  closeButtonText: {
    color: '#475569',
    fontSize: 26,
    lineHeight: 28,
  },
  detailHero: {
    backgroundColor: '#FFF8F1',
    borderRadius: 24,
    padding: 18,
    gap: 12,
  },
  fittedDetailImage: {
    width: '100%',
    borderRadius: 18,
    maxHeight: 420,
    resizeMode: 'contain',
  },
  detailTitle: {
    color: '#1F2937',
    fontSize: 26,
    fontWeight: '700',
  },
  detailMeta: {
    color: '#6B7280',
    fontSize: 14,
    textTransform: 'capitalize',
  },
  detailNotes: {
    color: '#475569',
    fontSize: 15,
    lineHeight: 22,
  },
  detailPaletteRow: {
    flexDirection: 'row',
    gap: 10,
  },
  detailPaletteCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  deleteButton: {
    marginTop: 4,
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: '#FEE2E2',
  },
  deleteButtonText: {
    color: '#B91C1C',
    fontSize: 14,
    fontWeight: '700',
  },
  detailSection: {
    backgroundColor: '#FFF8F1',
    borderRadius: 24,
    padding: 18,
    gap: 12,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#EFE5DB',
    paddingTop: 14,
  },
  breakdownCopy: {
    flex: 1,
    gap: 2,
  },
  breakdownDescriptor: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '600',
  },
});
