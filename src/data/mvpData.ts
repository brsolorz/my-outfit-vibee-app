export const mvpProfile = {
  colorPalettes: [
    {
      name: 'Soft contrast neutrals',
      colors: ['#F5E6D3', '#D9C2A3', '#B08968', '#4A403A'],
    },
    {
      name: 'City dusk',
      colors: ['#C6CCD8', '#7A8AA0', '#536274', '#1F2937'],
    },
  ],
  aesthetics: ['Quiet luxury', 'Modern romantic', 'Clean streetwear'],
  lovedPieces: [
    {
      name: 'Structured camel trench',
      reason: 'Shows up across casual and elevated looks.',
      appearances: 5,
    },
    {
      name: 'Black square-toe boots',
      reason: 'Anchors your darker evening outfits.',
      appearances: 4,
    },
    {
      name: 'Vintage straight-leg denim',
      reason: 'Most repeated foundation piece in daytime outfits.',
      appearances: 4,
    },
  ],
  recentOutfits: [
    {
      id: 'outfit-1',
      title: 'Gallery opening look',
      source: 'Instagram photo upload',
      sourceLabel: 'Instagram',
      date: 'Mar 24',
      notes: 'Longline outerwear, tonal layers, and gold accessories create a polished night-out look.',
      vibeTags: ['Neutral layers', 'Polished', 'Evening'],
    },
    {
      id: 'outfit-2',
      title: 'Weekend coffee fit',
      source: 'Camera roll upload',
      sourceLabel: 'Phone',
      date: 'Mar 27',
      notes: 'Relaxed denim paired with a ribbed knit and sneakers leans casual without losing structure.',
      vibeTags: ['Casual', 'Soft basics', 'Daywear'],
    },
    {
      id: 'outfit-3',
      title: 'Dinner reservation look',
      source: 'TikTok photo carousel link',
      sourceLabel: 'TikTok',
      date: 'Mar 30',
      notes: 'Monochrome black separates and a standout bag push the profile toward sleek evening dressing.',
      vibeTags: ['Monochrome', 'Sleek', 'Night'],
    },
  ],
  selectedOutfit: {
    title: 'Gallery opening look',
    context: 'Uploaded from Instagram photo post',
    pieces: [
      {
        name: 'Camel trench coat',
        category: 'Outerwear',
        descriptor: 'Tailored',
      },
      {
        name: 'Cream knit top',
        category: 'Top',
        descriptor: 'Fitted',
      },
      {
        name: 'Chocolate midi skirt',
        category: 'Bottom',
        descriptor: 'Satin',
      },
      {
        name: 'Black square-toe boots',
        category: 'Shoes',
        descriptor: 'Heeled',
      },
      {
        name: 'Gold chain bag',
        category: 'Accessory',
        descriptor: 'Statement',
      },
    ],
  },
};
