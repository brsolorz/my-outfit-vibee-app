import { OutfitRecord } from '../types/outfit';

export const seedOutfits: OutfitRecord[] = [
  {
    id: 'outfit-1',
    title: 'Gallery opening look',
    source: 'instagram',
    sourceUrl: 'https://instagram.com/p/example-gallery-look',
    notes: 'Longline outerwear, tonal layers, and gold accessories create a polished night-out look.',
    vibeTags: ['Neutral layers', 'Polished', 'Evening'],
    dominantColors: ['#F5E6D3', '#D9C2A3', '#B08968', '#4A403A'],
    createdAt: '2026-03-24T18:30:00.000Z',
    pieces: [
      { id: 'piece-1', name: 'Camel trench coat', category: 'Outerwear', descriptor: 'Tailored' },
      { id: 'piece-2', name: 'Cream knit top', category: 'Top', descriptor: 'Fitted' },
      { id: 'piece-3', name: 'Chocolate midi skirt', category: 'Bottom', descriptor: 'Satin' },
      { id: 'piece-4', name: 'Black square-toe boots', category: 'Shoes', descriptor: 'Heeled' },
      { id: 'piece-5', name: 'Gold chain bag', category: 'Accessory', descriptor: 'Statement' },
    ],
  },
  {
    id: 'outfit-2',
    title: 'Weekend coffee fit',
    source: 'phone',
    imageUri: 'file://camera-roll/weekend-coffee-fit.jpg',
    notes: 'Relaxed denim paired with a ribbed knit and sneakers leans casual without losing structure.',
    vibeTags: ['Casual', 'Soft basics', 'Daywear'],
    dominantColors: ['#C6CCD8', '#7A8AA0', '#536274', '#1F2937'],
    createdAt: '2026-03-27T16:15:00.000Z',
    pieces: [
      { id: 'piece-6', name: 'Grey ribbed sweater', category: 'Top', descriptor: 'Soft knit' },
      { id: 'piece-7', name: 'Vintage straight-leg denim', category: 'Bottom', descriptor: 'Relaxed' },
      { id: 'piece-8', name: 'White leather sneakers', category: 'Shoes', descriptor: 'Minimal' },
      { id: 'piece-9', name: 'Black tote bag', category: 'Accessory', descriptor: 'Everyday' },
    ],
  },
  {
    id: 'outfit-3',
    title: 'Dinner reservation look',
    source: 'tiktok',
    sourceUrl: 'https://tiktok.com/@example/photo/dinner-look',
    notes: 'Monochrome black separates and a standout bag push the profile toward sleek evening dressing.',
    vibeTags: ['Monochrome', 'Sleek', 'Night'],
    dominantColors: ['#2B2B2B', '#52525B', '#A1A1AA', '#E4E4E7'],
    createdAt: '2026-03-30T20:45:00.000Z',
    pieces: [
      { id: 'piece-10', name: 'Black draped blazer', category: 'Outerwear', descriptor: 'Structured' },
      { id: 'piece-11', name: 'Black fitted tank', category: 'Top', descriptor: 'Clean line' },
      { id: 'piece-12', name: 'Black tailored trousers', category: 'Bottom', descriptor: 'Wide-leg' },
      { id: 'piece-13', name: 'Black square-toe boots', category: 'Shoes', descriptor: 'Heeled' },
      { id: 'piece-14', name: 'Silver shoulder bag', category: 'Accessory', descriptor: 'Statement' },
    ],
  },
];
