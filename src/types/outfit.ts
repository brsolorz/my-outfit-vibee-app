export type OutfitSource = 'instagram' | 'tiktok' | 'phone';

export type OutfitPieceCategory =
  | 'Outerwear'
  | 'Top'
  | 'Bottom'
  | 'Dress'
  | 'Shoes'
  | 'Accessory';

export type OutfitPiece = {
  id: string;
  name: string;
  category: OutfitPieceCategory;
  descriptor: string;
};

export type ImageProcessingMode = 'smart' | 'manual';

export type ManualFocus = {
  zoom: number;
  offsetX: number;
  offsetY: number;
};

export type CropSelection = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

export type OutfitRecord = {
  id: string;
  title: string;
  source: OutfitSource;
  sourceUrl?: string;
  imageUri?: string;
  processedImageUri?: string;
  imageProcessingMode?: ImageProcessingMode;
  notes: string;
  vibeTags: string[];
  dominantColors: string[];
  pieces: OutfitPiece[];
  createdAt: string;
};

export type ColorPalette = {
  name: string;
  colors: string[];
};

export type LovedPiece = {
  name: string;
  reason: string;
  appearances: number;
};

export type RecentOutfitSummary = {
  id: string;
  title: string;
  source: string;
  sourceLabel: string;
  date: string;
  notes: string;
  vibeTags: string[];
  imageUri?: string;
};

export type SelectedOutfitSummary = {
  title: string;
  context: string;
  pieces: OutfitPiece[];
  imageUri?: string;
};

export type StyleProfile = {
  colorPalettes: ColorPalette[];
  aesthetics: string[];
  lovedPieces: LovedPiece[];
  recentOutfits: RecentOutfitSummary[];
  selectedOutfit: SelectedOutfitSummary | null;
  debug?: StyleProfileDebug;
};

export type RankedAestheticDebug = {
  name: string;
  score: number;
  reasons: string[];
};

export type StyleProfileDebug = {
  topColorFamilies: string[];
  moodTraits: string[];
  rankedAesthetics: RankedAestheticDebug[];
  outfitDiagnostics?: {
    outfitId: string;
    title: string;
    topAesthetics: string[];
    topColorFamilies: string[];
  }[];
  benchmarkSummary?: {
    passed: number;
    total: number;
  };
};

export type CreateOutfitInput = {
  title: string;
  source: OutfitSource;
  notes: string;
  imageUri?: string;
  processedImageUri?: string;
  dominantColors?: string[];
  imageProcessingMode?: ImageProcessingMode;
};
