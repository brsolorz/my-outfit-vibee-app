import AsyncStorage from '@react-native-async-storage/async-storage';

import { computeStyleProfile, EMPTY_STYLE_PROFILE } from '../lib/profile';
import { CreateOutfitInput, OutfitPiece, OutfitRecord, OutfitSource, StyleProfile } from '../types/outfit';

const OUTFITS_STORAGE_KEY = 'my-outfit-vibee-app/outfits';

type AppData = {
  outfits: OutfitRecord[];
  profile: StyleProfile;
};

function buildTemplatePieces(source: OutfitSource): OutfitPiece[] {
  if (source === 'phone') {
    return [
      { id: createId('piece'), name: 'Statement jacket', category: 'Outerwear', descriptor: 'Layering piece' },
      { id: createId('piece'), name: 'Core top', category: 'Top', descriptor: 'Base layer' },
      { id: createId('piece'), name: 'Favorite bottom', category: 'Bottom', descriptor: 'Go-to fit' },
      { id: createId('piece'), name: 'Everyday shoes', category: 'Shoes', descriptor: 'Comfort first' },
    ];
  }

  return [
    { id: createId('piece'), name: 'Hero outer layer', category: 'Outerwear', descriptor: 'Camera-ready' },
    { id: createId('piece'), name: 'Main top', category: 'Top', descriptor: 'Styled for the post' },
    { id: createId('piece'), name: 'Main bottom', category: 'Bottom', descriptor: 'Balances the silhouette' },
    { id: createId('piece'), name: 'Accent accessory', category: 'Accessory', descriptor: 'Adds personality' },
  ];
}

function inferVibes(source: OutfitSource) {
  if (source === 'instagram') return ['Polished', 'Neutral layers', 'Evening'];
  if (source === 'tiktok') return ['Sleek', 'Monochrome', 'Night'];
  return ['Casual', 'Soft basics', 'Daywear'];
}

function inferColors(source: OutfitSource) {
  if (source === 'instagram') return ['#F3E9DC', '#C08552', '#6B4F4F', '#2F2F2F'];
  if (source === 'tiktok') return ['#1F2937', '#4B5563', '#9CA3AF', '#E5E7EB'];
  return ['#D6D3D1', '#A8A29E', '#6B7280', '#E7E5E4'];
}

function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

async function readOutfits() {
  try {
    const saved = await AsyncStorage.getItem(OUTFITS_STORAGE_KEY);
    if (!saved) {
      await AsyncStorage.setItem(OUTFITS_STORAGE_KEY, JSON.stringify([]));
      return [];
    }

    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) {
      await AsyncStorage.setItem(OUTFITS_STORAGE_KEY, JSON.stringify([]));
      return [];
    }

    return parsed as OutfitRecord[];
  } catch {
    await AsyncStorage.setItem(OUTFITS_STORAGE_KEY, JSON.stringify([]));
    return [];
  }
}

async function writeOutfits(outfits: OutfitRecord[]) {
  await AsyncStorage.setItem(OUTFITS_STORAGE_KEY, JSON.stringify(outfits));
}

export async function loadAppData(): Promise<AppData> {
  const outfits = await readOutfits();
  return {
    outfits,
    profile: outfits.length === 0 ? EMPTY_STYLE_PROFILE : computeStyleProfile(outfits),
  };
}

export async function saveOutfit(input: CreateOutfitInput): Promise<AppData> {
  const outfits = await readOutfits();
  const newOutfit: OutfitRecord = {
    id: createId('outfit'),
    title: input.title.trim(),
    source: input.source,
    notes: input.notes.trim(),
    vibeTags: inferVibes(input.source),
    dominantColors: input.dominantColors ?? inferColors(input.source),
    pieces: buildTemplatePieces(input.source),
    createdAt: new Date().toISOString(),
    imageUri: input.imageUri,
    processedImageUri: input.processedImageUri,
    imageProcessingMode: input.imageProcessingMode,
    sourceUrl:
      input.source === 'instagram'
        ? 'https://instagram.com/p/new-upload'
        : input.source === 'tiktok'
          ? 'https://tiktok.com/@new/photo/upload'
          : undefined,
  };

  const updated = [newOutfit, ...outfits];
  await writeOutfits(updated);

  return {
    outfits: updated,
    profile: computeStyleProfile(updated),
  };
}

export async function deleteOutfit(outfitId: string): Promise<AppData> {
  const outfits = await readOutfits();
  const updated = outfits.filter((outfit) => outfit.id !== outfitId);
  await writeOutfits(updated);

  return {
    outfits: updated,
    profile: updated.length === 0 ? EMPTY_STYLE_PROFILE : computeStyleProfile(updated),
  };
}

export async function updateOutfitImage(
  outfitId: string,
  imageUpdate: Pick<OutfitRecord, 'processedImageUri' | 'dominantColors' | 'imageProcessingMode'>
): Promise<AppData> {
  const outfits = await readOutfits();
  const updated = outfits.map((outfit) =>
    outfit.id === outfitId
      ? {
          ...outfit,
          processedImageUri: imageUpdate.processedImageUri,
          dominantColors: imageUpdate.dominantColors,
          imageProcessingMode: imageUpdate.imageProcessingMode,
        }
      : outfit
  );

  await writeOutfits(updated);

  return {
    outfits: updated,
    profile: updated.length === 0 ? EMPTY_STYLE_PROFILE : computeStyleProfile(updated),
  };
}
