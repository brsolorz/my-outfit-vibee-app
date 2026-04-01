import { StatusBar } from 'expo-status-bar';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { EMPTY_STYLE_PROFILE } from './src/lib/profile';
import { deleteOutfit, loadAppData, saveOutfit } from './src/services/outfitRepository';
import { OutfitRecord, OutfitSource, StyleProfile } from './src/types/outfit';

const sourceOptions: { label: string; value: OutfitSource }[] = [
  { label: 'Instagram', value: 'instagram' },
  { label: 'TikTok', value: 'tiktok' },
  { label: 'Phone', value: 'phone' },
];

export default function App() {
  const [profile, setProfile] = useState<StyleProfile>(EMPTY_STYLE_PROFILE);
  const [outfits, setOutfits] = useState<OutfitRecord[]>([]);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [source, setSource] = useState<OutfitSource>('phone');
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [selectedOutfitId, setSelectedOutfitId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isPickingImage, setIsPickingImage] = useState(false);
  const [showUploadForm, setShowUploadForm] = useState(false);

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

  async function handlePickImage() {
    setIsPickingImage(true);

    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Photo access required',
          'Allow photo library access so the app can upload outfit images from your phone.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        setSelectedImageUri(result.assets[0].uri);
        setSource('phone');
      }
    } catch {
      Alert.alert('Photo selection failed', 'The selected photo could not be loaded.');
    } finally {
      setIsPickingImage(false);
    }
  }

  async function handleSaveOutfit() {
    if (!title.trim()) {
      Alert.alert('Add a title', 'Give the outfit a short name before saving it.');
      return;
    }

    if (source === 'phone' && !selectedImageUri) {
      Alert.alert('Add a photo', 'Choose a photo from your phone before saving a phone upload.');
      return;
    }

    setIsSaving(true);

    try {
      const appData = await saveOutfit({
        title,
        notes,
        source,
        imageUri: source === 'phone' ? selectedImageUri ?? undefined : undefined,
      });

      setProfile(appData.profile);
      setOutfits(appData.outfits);
      setTitle('');
      setNotes('');
      setSource('phone');
      setSelectedImageUri(null);
      setShowUploadForm(false);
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
    setShowUploadForm(false);
    setTitle('');
    setNotes('');
    setSource('phone');
    setSelectedImageUri(null);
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
            {selectedOutfit.imageUri ? (
              <Image source={{ uri: selectedOutfit.imageUri }} style={styles.detailImage} />
            ) : null}
            <Text style={styles.detailTitle}>{selectedOutfit.title}</Text>
            <Text style={styles.detailMeta}>
              {selectedOutfit.source} upload • {new Date(selectedOutfit.createdAt).toLocaleDateString()}
            </Text>
            <Text style={styles.detailNotes}>{selectedOutfit.notes || 'No notes added yet.'}</Text>
            <Pressable
              onPress={() => handleDeleteOutfit(selectedOutfit.id)}
              style={styles.deleteButton}
            >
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
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carouselRow}>
              {outfits.slice(0, 8).map((outfit) => (
                <Pressable
                  key={outfit.id}
                  onPress={() => setSelectedOutfitId(outfit.id)}
                  style={styles.carouselCard}
                >
                  {outfit.imageUri ? (
                    <OutfitCarouselImage uri={outfit.imageUri} />
                  ) : (
                    <View style={styles.carouselPlaceholder}>
                      <Text style={styles.carouselPlaceholderText}>{outfit.source}</Text>
                    </View>
                  )}
                  <Text style={styles.carouselTitle} numberOfLines={1}>
                    {outfit.title}
                  </Text>
                  <View style={styles.carouselPaletteRow}>
                    {outfit.dominantColors.slice(0, 4).map((color) => (
                      <View key={`${outfit.id}-${color}`} style={[styles.carouselPaletteCircle, { backgroundColor: color }]} />
                    ))}
                  </View>
                </Pressable>
              ))}
            </ScrollView>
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
          {!showUploadForm ? (
            <Pressable onPress={() => setShowUploadForm(true)} style={styles.primaryActionButton}>
              <Text style={styles.primaryActionText}>Upload new outfit</Text>
            </Pressable>
          ) : (
            <View style={styles.formCard}>
              <Text style={styles.sectionTitle}>Upload new outfit</Text>

              <Text style={styles.inputLabel}>Outfit title</Text>
              <TextInput
                placeholder="Sunday brunch look"
                placeholderTextColor="#94A3B8"
                style={styles.input}
                value={title}
                onChangeText={setTitle}
              />

              <Text style={styles.inputLabel}>Source</Text>
              <View style={styles.sourceRow}>
                {sourceOptions.map((option) => {
                  const isSelected = option.value === source;
                  return (
                    <Pressable
                      key={option.value}
                      onPress={() => setSource(option.value)}
                      style={[styles.sourceButton, isSelected && styles.sourceButtonSelected]}
                    >
                      <Text style={[styles.sourceButtonText, isSelected && styles.sourceButtonTextSelected]}>
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.inputLabel}>Photo upload</Text>
              <Pressable
                onPress={handlePickImage}
                disabled={isPickingImage}
                style={[styles.photoPickerButton, isPickingImage && styles.buttonDisabled]}
              >
                <Text style={styles.photoPickerButtonText}>
                  {isPickingImage ? 'Opening library...' : 'Choose photo from library'}
                </Text>
              </Pressable>

              {selectedImageUri ? (
                <Image source={{ uri: selectedImageUri }} style={styles.previewImage} />
              ) : (
                <Text style={styles.helperCopy}>
                  Required for phone uploads. Social entries can stay text-only for now.
                </Text>
              )}

              <Text style={styles.inputLabel}>Notes</Text>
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
                disabled={isSaving}
                style={[styles.primaryActionButton, isSaving && styles.buttonDisabled]}
              >
                <Text style={styles.primaryActionText}>{isSaving ? 'Saving...' : 'Save outfit'}</Text>
              </Pressable>

              <Pressable onPress={handleCancelUpload} style={styles.secondaryActionButton}>
                <Text style={styles.secondaryActionText}>Cancel</Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function OutfitCarouselImage({ uri }: { uri: string }) {
  const [aspectRatio, setAspectRatio] = useState<number | null>(null);

  useEffect(() => {
    let isActive = true;

    Image.getSize(
      uri,
      (width, height) => {
        if (!isActive || height === 0) {
          return;
        }

        setAspectRatio(width / height);
      },
      () => {
        if (isActive) {
          setAspectRatio(null);
        }
      }
    );

    return () => {
      isActive = false;
    };
  }, [uri]);

  const isSquareLike = aspectRatio !== null && aspectRatio >= 0.9 && aspectRatio <= 1.1;

  return (
    <View style={isSquareLike ? styles.carouselSquareFrame : styles.carouselPortraitFrame}>
      <Image
        source={{ uri }}
        style={isSquareLike ? styles.carouselSquareImage : styles.carouselPortraitImage}
      />
    </View>
  );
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
  carouselRow: {
    gap: 14,
    paddingRight: 8,
  },
  carouselCard: {
    width: 180,
    backgroundColor: '#FFF8F1',
    borderRadius: 22,
    padding: 12,
    gap: 10,
  },
  carouselSquareFrame: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  carouselPortraitFrame: {
    width: '100%',
    aspectRatio: 4 / 6,
    borderRadius: 16,
    overflow: 'hidden',
  },
  carouselSquareImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  carouselPortraitImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  carouselPlaceholder: {
    width: '100%',
    height: 220,
    borderRadius: 16,
    backgroundColor: '#E9D5C4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  carouselPlaceholderText: {
    color: '#7C2D12',
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  carouselTitle: {
    color: '#1F2937',
    fontSize: 16,
    fontWeight: '700',
  },
  carouselPaletteRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  carouselPaletteCircle: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#FFFFFF',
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
  previewImage: {
    width: '100%',
    height: 280,
    borderRadius: 18,
    backgroundColor: '#E5E7EB',
    resizeMode: 'contain',
  },
  helperCopy: {
    color: '#6B7280',
    fontSize: 13,
    lineHeight: 19,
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
  detailHero: {
    backgroundColor: '#FFF8F1',
    borderRadius: 24,
    padding: 18,
    gap: 12,
  },
  detailImage: {
    width: '100%',
    height: 360,
    borderRadius: 18,
    backgroundColor: '#E5E7EB',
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
