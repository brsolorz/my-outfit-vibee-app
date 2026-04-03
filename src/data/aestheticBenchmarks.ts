import type { OutfitRecord } from '../types/outfit';

export type AestheticBenchmark = {
  id: string;
  name: string;
  expectedTop: string;
  expectedSecondary?: string;
  outfits: OutfitRecord[];
};

function buildOutfit(partial: Partial<OutfitRecord> & Pick<OutfitRecord, 'id' | 'title' | 'notes' | 'vibeTags' | 'dominantColors' | 'pieces'>): OutfitRecord {
  return {
    source: 'phone',
    createdAt: '2026-04-01T12:00:00.000Z',
    ...partial,
  };
}

export const AESTHETIC_BENCHMARKS: AestheticBenchmark[] = [
  {
    id: 'old-money-polish',
    name: 'Old-money tailoring',
    expectedTop: 'Old Money',
    expectedSecondary: 'Preppy',
    outfits: [
      buildOutfit({
        id: 'benchmark-old-money-1',
        title: 'Gallery lunch tailoring',
        notes: 'Tailored neutral layers with loafers and a structured bag.',
        vibeTags: ['Polished', 'Neutral layers', 'Daywear'],
        dominantColors: ['#d8ccb8', '#9a8265', '#f1ece3', '#2f2a26'],
        pieces: [
          { id: 'o1-1', name: 'Camel blazer', category: 'Outerwear', descriptor: 'tailored structured polished' },
          { id: 'o1-2', name: 'Cream button-up', category: 'Top', descriptor: 'clean line minimal' },
          { id: 'o1-3', name: 'Pleated trouser', category: 'Bottom', descriptor: 'tailored minimal' },
          { id: 'o1-4', name: 'Leather loafer', category: 'Shoes', descriptor: 'polished classic' },
          { id: 'o1-5', name: 'Structured tote', category: 'Accessory', descriptor: 'elevated everyday' },
        ],
      }),
      buildOutfit({
        id: 'benchmark-old-money-2',
        title: 'Quiet luxury commute',
        notes: 'Cashmere knit, trench, and classic loafers.',
        vibeTags: ['Polished', 'Daywear'],
        dominantColors: ['#eee3d0', '#a48668', '#cbb39a', '#55473c'],
        pieces: [
          { id: 'o2-1', name: 'Trench coat', category: 'Outerwear', descriptor: 'tailored polished' },
          { id: 'o2-2', name: 'Cashmere sweater', category: 'Top', descriptor: 'minimal soft knit' },
          { id: 'o2-3', name: 'Straight trouser', category: 'Bottom', descriptor: 'structured clean line' },
          { id: 'o2-4', name: 'Penny loafer', category: 'Shoes', descriptor: 'classic polished' },
        ],
      }),
    ],
  },
  {
    id: 'coquette-dream',
    name: 'Coquette romantic',
    expectedTop: 'Coquette',
    expectedSecondary: 'Fairycore',
    outfits: [
      buildOutfit({
        id: 'benchmark-coquette-1',
        title: 'Bow cardigan date fit',
        notes: 'Soft ribbon details with pearls and a satin mini skirt.',
        vibeTags: ['Soft basics', 'Polished'],
        dominantColors: ['#f6dce8', '#f5edf2', '#c28ea3', '#fff7fb'],
        pieces: [
          { id: 'c1-1', name: 'Ribbon cardigan', category: 'Top', descriptor: 'delicate soft knit fitted' },
          { id: 'c1-2', name: 'Satin mini skirt', category: 'Bottom', descriptor: 'satin delicate' },
          { id: 'c1-3', name: 'Mary Jane heel', category: 'Shoes', descriptor: 'heeled romantic' },
          { id: 'c1-4', name: 'Pearl necklace', category: 'Accessory', descriptor: 'delicate polished' },
        ],
      }),
      buildOutfit({
        id: 'benchmark-coquette-2',
        title: 'Lace picnic look',
        notes: 'Pastel lace dress and floral ribbon clips.',
        vibeTags: ['Soft basics', 'Daywear'],
        dominantColors: ['#f4e6d8', '#f7dbe7', '#d7bfcb', '#fdf5ef'],
        pieces: [
          { id: 'c2-1', name: 'Lace dress', category: 'Dress', descriptor: 'flowy delicate fitted' },
          { id: 'c2-2', name: 'Ribbon clips', category: 'Accessory', descriptor: 'statement cute' },
          { id: 'c2-3', name: 'Cardigan', category: 'Outerwear', descriptor: 'soft knit delicate' },
        ],
      }),
    ],
  },
  {
    id: 'acubi-street',
    name: 'Acubi streetwear',
    expectedTop: 'Acubi',
    expectedSecondary: 'Grunge',
    outfits: [
      buildOutfit({
        id: 'benchmark-acubi-1',
        title: 'Layered city fit',
        notes: 'Minimal streetwear with cargos, bolero layers, and a monochrome base.',
        vibeTags: ['Sleek', 'Monochrome', 'Casual'],
        dominantColors: ['#1c1d21', '#5e5d67', '#7d736e', '#cfc7be'],
        pieces: [
          { id: 'a1-1', name: 'Bolero layer', category: 'Outerwear', descriptor: 'layering piece minimal' },
          { id: 'a1-2', name: 'Baby tee', category: 'Top', descriptor: 'fitted clean line' },
          { id: 'a1-3', name: 'Cargo pant', category: 'Bottom', descriptor: 'wide-leg relaxed' },
          { id: 'a1-4', name: 'Platform boot', category: 'Shoes', descriptor: 'statement sleek' },
        ],
      }),
      buildOutfit({
        id: 'benchmark-acubi-2',
        title: 'After-dark cargo look',
        notes: 'Dark neutral layers with a mini skirt and leg warmers.',
        vibeTags: ['Night', 'Casual', 'Monochrome'],
        dominantColors: ['#111317', '#433f44', '#746a61', '#d7d4cf'],
        pieces: [
          { id: 'a2-1', name: 'Shrug top', category: 'Top', descriptor: 'minimal fitted' },
          { id: 'a2-2', name: 'Mini skirt', category: 'Bottom', descriptor: 'clean line fitted' },
          { id: 'a2-3', name: 'Leg warmer set', category: 'Accessory', descriptor: 'layering piece statement' },
          { id: 'a2-4', name: 'Cargo bag', category: 'Accessory', descriptor: 'streetwear relaxed' },
        ],
      }),
    ],
  },
  {
    id: 'office-siren-night',
    name: 'Office siren',
    expectedTop: 'Office Siren',
    expectedSecondary: 'Old Money',
    outfits: [
      buildOutfit({
        id: 'benchmark-office-1',
        title: 'After-hours office siren',
        notes: 'Fitted knit, pencil skirt, heel, and sleek glasses.',
        vibeTags: ['Polished', 'Night', 'Elevated evening'],
        dominantColors: ['#16181d', '#5a5151', '#d5c8bb', '#9b8887'],
        pieces: [
          { id: 'os1-1', name: 'Pinstripe blazer', category: 'Outerwear', descriptor: 'tailored fitted sleek' },
          { id: 'os1-2', name: 'Fitted knit top', category: 'Top', descriptor: 'fitted polished' },
          { id: 'os1-3', name: 'Pencil skirt', category: 'Bottom', descriptor: 'tailored fitted' },
          { id: 'os1-4', name: 'Slingback heel', category: 'Shoes', descriptor: 'heeled statement' },
          { id: 'os1-5', name: 'Slim glasses', category: 'Accessory', descriptor: 'sleek' },
        ],
      }),
    ],
  },
];
