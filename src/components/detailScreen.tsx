import { useEffect, useState } from 'react';
import { Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { theme } from '../theme/tokens';
import type { OutfitRecord } from '../types/outfit';
import { BackPillButton, FadeInView, GhostButton, SectionHeader } from './ui';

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

export function OutfitDetailScreen({
  outfit,
  isUpdatingOutfitImage,
  onBack,
  onCrop,
  onDelete,
}: {
  outfit: OutfitRecord;
  isUpdatingOutfitImage: boolean;
  onBack: () => void;
  onCrop: () => void;
  onDelete: () => void;
}) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <BackPillButton label="Back to vibee.id" onPress={onBack} />

        <FadeInView style={styles.detailHero}>
          {outfit.processedImageUri || outfit.imageUri ? (
            <FittedDetailImage uri={outfit.processedImageUri ?? outfit.imageUri!} />
          ) : null}
          <Text style={styles.detailTitle}>{outfit.title}</Text>
          <Text style={styles.detailMeta}>
            {outfit.source} upload • {new Date(outfit.createdAt).toLocaleDateString()}
          </Text>
          <Text style={styles.detailNotes}>{outfit.notes || 'No notes added yet.'}</Text>
          <View style={styles.detailPaletteRow}>
            {outfit.dominantColors.slice(0, 4).map((color) => (
              <View key={`${outfit.id}-${color}`} style={[styles.detailPaletteCircle, { backgroundColor: color }]} />
            ))}
          </View>
          {outfit.processedImageUri || outfit.imageUri ? (
            <GhostButton label={isUpdatingOutfitImage ? 'Cropping...' : 'Crop photo'} onPress={onCrop} />
          ) : null}
          <Pressable onPress={onDelete} style={({ pressed }) => [styles.deleteButton, pressed && styles.pressableSoft]}>
            <Text style={styles.deleteButtonText}>Delete outfit</Text>
          </Pressable>
        </FadeInView>

        <FadeInView delay={70} style={styles.detailSection}>
          <SectionHeader title="Outfit breakdown" />
          {outfit.pieces.map((piece) => (
            <View key={piece.id} style={styles.breakdownRow}>
              <View style={styles.breakdownCopy}>
                <Text style={styles.listTitle}>{piece.name}</Text>
                <Text style={styles.listMeta}>{piece.category}</Text>
              </View>
              <Text style={styles.breakdownDescriptor}>{piece.descriptor}</Text>
            </View>
          ))}
        </FadeInView>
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
    paddingTop: 24,
    paddingBottom: 48,
    gap: 26,
  },
  detailHero: {
    backgroundColor: theme.colors.surfaceCard,
    borderRadius: 28,
    padding: 22,
    gap: 16,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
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
    fontFamily: theme.fonts.display,
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -0.85,
  },
  detailMeta: {
    color: theme.colors.textSoft,
    fontFamily: theme.fonts.bodyMedium,
    fontSize: theme.type.bodySmall.fontSize,
    textTransform: 'capitalize',
    letterSpacing: 0.25,
  },
  detailNotes: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.body,
    fontSize: theme.type.body.fontSize,
    lineHeight: theme.type.body.lineHeight,
    letterSpacing: 0.1,
  },
  detailPaletteRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  detailPaletteCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.colors.canvas,
  },
  deleteButton: {
    marginTop: 4,
    alignSelf: 'flex-start',
    borderRadius: 999,
    minHeight: 44,
    paddingHorizontal: 18,
    paddingVertical: 11,
    backgroundColor: 'rgba(242, 155, 155, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(242, 155, 155, 0.22)',
    justifyContent: 'center',
  },
  deleteButtonText: {
    color: theme.colors.danger,
    fontFamily: theme.fonts.bodyBold,
    fontSize: theme.type.bodySmall.fontSize,
  },
  pressableSoft: {
    opacity: 0.82,
  },
  detailSection: {
    backgroundColor: theme.colors.surfaceCard,
    borderRadius: 24,
    padding: 20,
    gap: 14,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    ...theme.shadows.glass,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 14,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: 15,
  },
  breakdownCopy: {
    flex: 1,
    gap: 2,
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
  breakdownDescriptor: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: theme.type.bodySmall.fontSize,
    letterSpacing: 0.05,
  },
});
