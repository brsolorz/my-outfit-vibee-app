import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { theme } from '../theme/tokens';
import type { OutfitSource } from '../types/outfit';
import type { ProcessedOutfitImage } from '../lib/outfitImage';
import {
  CloseCircleButton,
  IconPillButton,
  PrimaryButton,
  SecondaryButton,
  StepTransitionView,
} from './ui';

type UploadStep = 'source' | 'review' | 'details';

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

export function UploadFlowScreen({
  uploadStep,
  processedUpload,
  isProcessingImage,
  isSaving,
  title,
  notes,
  onChangeTitle,
  onChangeNotes,
  onClose,
  onSelectSource,
  onApprove,
  onCrop,
  onRevert,
  onSave,
}: {
  uploadStep: UploadStep;
  processedUpload: ProcessedOutfitImage | null;
  isProcessingImage: boolean;
  isSaving: boolean;
  title: string;
  notes: string;
  onChangeTitle: (value: string) => void;
  onChangeNotes: (value: string) => void;
  onClose: () => void;
  onSelectSource: (source: OutfitSource) => void;
  onApprove: () => void;
  onCrop: () => void;
  onRevert: () => void;
  onSave: () => void;
}) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <CloseCircleButton onPress={onClose} />

        <StepTransitionView stepKey={uploadStep} style={styles.uploadStepFrame}>
          {uploadStep === 'source' ? (
            <View style={styles.uploadScreen}>
              <View style={styles.uploadHeroBlock}>
                <Text style={styles.eyebrow}>new outfit</Text>
                <Text style={styles.title}>How do you want to add this outfit?</Text>
                <Text style={styles.uploadLeadCopy}>Start with a source, then we&apos;ll guide you through crop, review, and outfit details.</Text>
              </View>

              <View style={styles.uploadSourceStack}>
                <Pressable onPress={() => onSelectSource('instagram')} style={({ pressed }) => [styles.uploadSourceCard, pressed && styles.pressableLift]}>
                  <Text style={styles.uploadSourceTitle}>Instagram post</Text>
                  <Text style={styles.uploadSourceCopy}>Paste or link a photo post later.</Text>
                </Pressable>
                <Pressable onPress={() => onSelectSource('tiktok')} style={({ pressed }) => [styles.uploadSourceCard, pressed && styles.pressableLift]}>
                  <Text style={styles.uploadSourceTitle}>TikTok post</Text>
                  <Text style={styles.uploadSourceCopy}>Use a TikTok photo post later.</Text>
                </Pressable>
                <Pressable onPress={() => onSelectSource('phone')} style={({ pressed }) => [styles.uploadSourceCard, pressed && styles.pressableLift]}>
                  <Text style={styles.uploadSourceTitle}>Photo from camera roll</Text>
                  <Text style={styles.uploadSourceCopy}>Pick a photo, crop it, then review the cutout.</Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          {uploadStep === 'review' ? (
            <View style={styles.uploadScreen}>
              <View style={styles.uploadHeroBlock}>
                <Text style={styles.eyebrow}>review</Text>
                <Text style={styles.title}>Make sure the outfit cutout looks right.</Text>
                <Text style={styles.uploadLeadCopy}>Approve it if it looks clean, crop tighter if it needs help, or revert back to the last version.</Text>
              </View>

              {isProcessingImage ? (
                <View style={styles.processingCard}>
                  <ActivityIndicator color="#B45309" />
                  <Text style={styles.processingCopy}>Building a smart outfit cutout and palette...</Text>
                </View>
              ) : null}

              {processedUpload ? (
                <View style={styles.reviewCard}>
                  <View style={styles.reviewPreviewFrame}>
                    <FittedPreviewImage uri={processedUpload.processedImageUri} />
                  </View>

                  <View style={styles.reviewPaletteRow}>
                    {processedUpload.dominantColors.map((color) => (
                      <View key={`${processedUpload.processedImageUri}-${color}`} style={[styles.reviewPaletteCircle, { backgroundColor: color }]} />
                    ))}
                  </View>

                  <View style={styles.reviewActionsRow}>
                    <IconPillButton icon="✓" label="Approve" onPress={onApprove} primary />
                    <IconPillButton icon="✂" label="Crop" onPress={onCrop} />
                    <IconPillButton icon="↺" label="Revert" onPress={onRevert} />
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
                  <Text style={styles.uploadLeadCopy}>Keep it short and memorable so it&apos;s easy to spot in your lookbook later.</Text>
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
                  onChangeText={onChangeTitle}
                />

                <Text style={styles.inputLabel}>Optional notes</Text>
                <TextInput
                  placeholder="Oversized blazer, trousers, and silver bag."
                  placeholderTextColor="#94A3B8"
                  style={[styles.input, styles.notesInput]}
                  value={notes}
                  onChangeText={onChangeNotes}
                  multiline
                />

                <PrimaryButton label={isSaving ? 'Saving...' : 'Save outfit'} onPress={onSave} disabled={isSaving || isProcessingImage} />
                <SecondaryButton label="Cancel" onPress={onClose} />
              </View>
            </View>
          ) : null}
        </StepTransitionView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.canvas,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 44,
    gap: 24,
  },
  uploadStepFrame: {
    minHeight: 520,
  },
  uploadScreen: {
    gap: 24,
  },
  uploadHeroBlock: {
    gap: 12,
    paddingTop: 12,
    paddingBottom: 8,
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
    fontFamily: theme.fonts.display,
    fontSize: theme.type.title.fontSize,
    lineHeight: theme.type.title.lineHeight,
    letterSpacing: -0.75,
  },
  uploadLeadCopy: {
    color: theme.colors.textSoft,
    fontFamily: theme.fonts.body,
    fontSize: theme.type.body.fontSize,
    lineHeight: theme.type.body.lineHeight,
    letterSpacing: 0.1,
    maxWidth: 320,
  },
  uploadSourceStack: {
    gap: 16,
  },
  uploadSourceCard: {
    backgroundColor: theme.colors.glassStrong,
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 10,
    ...theme.shadows.glass,
  },
  uploadSourceTitle: {
    color: theme.colors.text,
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.15,
  },
  uploadSourceCopy: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.body,
    fontSize: theme.type.bodySmall.fontSize,
    lineHeight: theme.type.bodySmall.lineHeight,
    letterSpacing: 0.1,
  },
  pressableLift: {
    opacity: 0.92,
    transform: [{ scale: 0.985 }],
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
    fontFamily: theme.fonts.bodyMedium,
    fontSize: theme.type.bodySmall.fontSize,
    lineHeight: theme.type.bodySmall.lineHeight,
    letterSpacing: 0.1,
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
    fontFamily: theme.fonts.bodyMedium,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.15,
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
  formCard: {
    backgroundColor: theme.colors.glassStrong,
    borderRadius: theme.radii.lg,
    padding: 22,
    gap: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.glass,
  },
  inputLabel: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: theme.type.label.fontSize,
    letterSpacing: theme.type.label.letterSpacing,
    textTransform: 'uppercase',
  },
  input: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    backgroundColor: theme.colors.input,
    color: theme.colors.inputText,
    fontFamily: theme.fonts.body,
    fontSize: theme.type.body.fontSize,
    lineHeight: theme.type.body.lineHeight,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  notesInput: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
});
