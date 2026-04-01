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

export type OutfitRecord = {
  id: string;
  title: string;
  source: OutfitSource;
  sourceUrl?: string;
  imageUri?: string;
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
};

export type CreateOutfitInput = {
  title: string;
  source: OutfitSource;
  notes: string;
  imageUri?: string;
};
