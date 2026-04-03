import fs from 'node:fs';

import { computeStyleProfile } from '../src/lib/profile';
import type { OutfitRecord } from '../src/types/outfit';

const filePath = process.argv[2];

if (!filePath) {
  console.error('Usage: node reviewOutfitsFile.js <path-to-outfits-json>');
  process.exit(1);
}

const raw = fs.readFileSync(filePath, 'utf8');
const outfits = JSON.parse(raw) as OutfitRecord[];
const profile = computeStyleProfile(outfits);

console.log(`Reviewed ${outfits.length} outfits\n`);
console.log(`Playful vibee: ${profile.aesthetics[0] ?? 'none'}`);
console.log(`Canonical: ${profile.aesthetics.slice(1).join(' / ') || 'none'}`);
console.log(`Top color families: ${profile.debug?.topColorFamilies.join(' • ') || 'none'}`);
console.log(`Mood traits: ${profile.debug?.moodTraits.join(' • ') || 'none'}`);
console.log('');

for (const diagnostic of profile.debug?.outfitDiagnostics ?? []) {
  console.log(`${diagnostic.title}`);
  console.log(`  top aesthetics: ${diagnostic.topAesthetics.join(' / ') || 'none'}`);
  console.log(`  color families: ${diagnostic.topColorFamilies.join(' • ') || 'none'}`);
  console.log('');
}
