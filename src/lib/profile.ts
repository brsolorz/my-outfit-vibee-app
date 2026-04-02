import { OutfitRecord, OutfitSource, StyleProfile } from '../types/outfit';

const sourceLabels: Record<OutfitSource, string> = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  phone: 'Phone',
};

const aestheticLookup: Record<string, string> = {
  'Neutral layers': 'Quiet luxury',
  Polished: 'Modern romantic',
  Evening: 'Elevated evening',
  Casual: 'Off-duty minimal',
  'Soft basics': 'Clean streetwear',
  Daywear: 'Daily essentials',
  Monochrome: 'Urban monochrome',
  Sleek: 'Modern edge',
  Night: 'After-dark dressing',
};

function formatOutfitDate(date: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(date));
}

function buildPaletteName(index: number) {
  const names = ['Most worn neutrals', 'Secondary mood', 'Style accent'];
  return names[index] ?? `Palette ${index + 1}`;
}

export const EMPTY_STYLE_PROFILE: StyleProfile = {
  colorPalettes: [],
  aesthetics: [],
  lovedPieces: [],
  recentOutfits: [],
  selectedOutfit: null,
};

export function computeStyleProfile(outfits: OutfitRecord[]): StyleProfile {
  if (outfits.length === 0) {
    return EMPTY_STYLE_PROFILE;
  }

  const sortedOutfits = [...outfits].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const colorCounts = new Map<string, number>();

  for (const outfit of outfits) {
    for (const color of outfit.dominantColors) {
      colorCounts.set(color, (colorCounts.get(color) ?? 0) + 1);
    }
  }

  const lovedPieceCounts = new Map<string, number>();
  for (const outfit of outfits) {
    for (const piece of outfit.pieces) {
      lovedPieceCounts.set(piece.name, (lovedPieceCounts.get(piece.name) ?? 0) + 1);
    }
  }

  const lovedPieces = [...lovedPieceCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name, appearances]) => ({
      name,
      reason: appearances > 1 ? 'Repeated across saved outfits.' : 'Emerging favorite from recent uploads.',
      appearances,
    }));

  const aesthetics = Array.from(
    new Set(
      sortedOutfits
        .flatMap((outfit) => outfit.vibeTags)
        .map((tag) => aestheticLookup[tag] ?? tag)
    )
  ).slice(0, 4);

  const averagedPalette = [...colorCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([color]) => color);

  const colorPalettes = [
    {
      name: buildPaletteName(0),
      colors: averagedPalette,
    },
  ];

  const recentOutfits = sortedOutfits.slice(0, 3).map((outfit) => ({
    id: outfit.id,
    title: outfit.title,
    source: `${sourceLabels[outfit.source]} upload`,
    sourceLabel: sourceLabels[outfit.source],
    date: formatOutfitDate(outfit.createdAt),
    notes: outfit.notes,
    vibeTags: outfit.vibeTags,
    imageUri: outfit.processedImageUri ?? outfit.imageUri,
  }));

  const selectedOutfit = sortedOutfits[0]
    ? {
        title: sortedOutfits[0].title,
        context:
          sortedOutfits[0].sourceUrl || sortedOutfits[0].imageUri
            ? `Saved from ${sourceLabels[sortedOutfits[0].source]}`
            : 'Saved outfit',
        pieces: sortedOutfits[0].pieces,
        imageUri: sortedOutfits[0].processedImageUri ?? sortedOutfits[0].imageUri,
      }
    : null;

  return {
    colorPalettes,
    aesthetics,
    lovedPieces,
    recentOutfits,
    selectedOutfit,
  };
}
