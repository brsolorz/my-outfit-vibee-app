import { AESTHETIC_BENCHMARKS } from '../data/aestheticBenchmarks';
import { AESTHETIC_ALIAS_LOOKUP, AESTHETIC_TAXONOMY, type AestheticDefinition } from '../data/aestheticTaxonomy';
import { OutfitRecord, OutfitSource, RankedAestheticDebug, StyleProfile, StyleProfileDebug } from '../types/outfit';

const sourceLabels: Record<OutfitSource, string> = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  phone: 'Phone',
};

const COLOR_FAMILY_LOOKUP = [
  { family: 'light', test: (hex: string) => getLightness(hex) >= 0.8 },
  { family: 'pastel', test: (hex: string) => getLightness(hex) >= 0.72 && getSaturation(hex) <= 0.45 },
  { family: 'soft-neutral', test: (hex: string) => getSaturation(hex) <= 0.2 && getLightness(hex) >= 0.55 },
  { family: 'cool-neutral', test: (hex: string) => getSaturation(hex) <= 0.2 && isCool(hex) },
  { family: 'monochrome', test: (hex: string) => getSaturation(hex) <= 0.08 },
  { family: 'dark', test: (hex: string) => getLightness(hex) <= 0.28 },
  { family: 'earth', test: (hex: string) => isEarthTone(hex) },
  { family: 'metallic', test: (hex: string) => getLightness(hex) >= 0.62 && getSaturation(hex) <= 0.18 },
  { family: 'bright-accent', test: (hex: string) => getSaturation(hex) >= 0.55 && getLightness(hex) >= 0.45 },
] as const;

const PLAYFUL_COLOR_WORDS: Record<string, string[]> = {
  dark: ['after-hours', 'midnight', 'ink-smudged'],
  'soft-neutral': ['oat-milk', 'cashmere-latte', 'soft-focus'],
  pastel: ['sugarcloud', 'petal-pop', 'frosted'],
  earth: ['matcha', 'cinnamon', 'mossy'],
  monochrome: ['single-shade', 'one-note', 'smoke-screen'],
  'bright-accent': ['pop-flash', 'juice-box', 'highlighter'],
  light: ['daylight', 'cloud-washed', 'sunlit'],
  'cool-neutral': ['silver-lining', 'cool-girl', 'blue-hour'],
  metallic: ['chrome-kissed', 'mirrorball', 'liquid-sheen'],
};

const PLAYFUL_MOOD_WORDS: Record<string, string[]> = {
  polished: ['heiress', 'intern', 'boardroom'],
  night: ['afterparty', 'moonlight', 'last-call'],
  casual: ['coffee-run', 'weekend', 'off-duty'],
  soft: ['daydream', 'sleepover', 'rom-com'],
  edgy: ['villain', 'downtown', 'red-eye'],
  dreamy: ['storybook', 'fairy', 'cloud'],
  academic: ['lecture-hall', 'annotated', 'library'],
};

const PLAYFUL_AESTHETIC_NOUNS: Record<string, string[]> = {
  'Old Money': ['minimalism', 'inheritance', 'polish'],
  Acubi: ['layering', 'cool-girl energy', 'street theory'],
  Coquette: ['ribbons', 'heart-eyes', 'drama'],
  'Dark Academia': ['syllabus', 'mystery', 'poetry'],
  'Light Academia': ['daybook', 'notes app', 'sunroom'],
  Grunge: ['chaos', 'static', 'rebellion'],
  'Indie Sleaze': ['flashback', 'dancefloor', 'mischief'],
  'Clean Girl': ['glow', 'uniform', 'ritual'],
  'Office Siren': ['briefing', 'flirtation', 'agenda'],
  Preppy: ['semester', 'tennis club', 'campus charm'],
  Fairycore: ['garden magic', 'moss', 'sparkle'],
  Ethereal: ['haze', 'moonbeam', 'soft-focus'],
  Cottagecore: ['picnic', 'wildflower', 'bakeshop'],
  Vintage: ['time capsule', 'heirloom', 'rerun'],
  Y2K: ['throwback', 'pop-up', 'main character'],
  Boho: ['wanderlust', 'festival', 'freefall'],
  Kawaii: ['cuteness', 'bubblegum', 'wink'],
};

const DEFAULT_PLAYFUL_COLOR = ['vibey'];
const DEFAULT_PLAYFUL_MOOD = ['main-character'];
const DEFAULT_PLAYFUL_NOUN = ['energy'];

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

type WardrobeSignals = {
  text: string;
  colorFamilies: string[];
  moodTraits: string[];
};

type ScoredAesthetic = {
  definition: AestheticDefinition;
  score: number;
  reasons: string[];
};

export type AestheticBenchmarkResult = {
  id: string;
  name: string;
  expectedTop: string;
  expectedSecondary?: string;
  actualTop: string | null;
  actualSecondary: string | null;
  playful: string | null;
  passed: boolean;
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

  const signals = collectWardrobeSignals(outfits);
  const rankedAesthetics = scoreAesthetics(signals);
  const canonicalAesthetics = rankedAesthetics.slice(0, 2).map((result) => result.definition.name);
  const playfulAesthetic = buildPlayfulAestheticName(rankedAesthetics[0]?.definition.name, signals);
  const aesthetics = [playfulAesthetic, ...canonicalAesthetics].filter(Boolean).slice(0, 3);
  const benchmarkSummary = runAestheticBenchmarks();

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
    debug: buildStyleProfileDebug(signals, rankedAesthetics, benchmarkSummary, outfits),
  };
}

function buildStyleProfileDebug(
  signals: WardrobeSignals,
  rankedAesthetics: ScoredAesthetic[],
  benchmarkResults: AestheticBenchmarkResult[],
  outfits: OutfitRecord[]
): StyleProfileDebug {
  const topColorFamilies = [...countStrings(signals.colorFamilies).entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([family]) => family);

  const rankedDebug: RankedAestheticDebug[] = rankedAesthetics.slice(0, 5).map((result) => ({
    name: result.definition.name,
    score: Number(result.score.toFixed(2)),
    reasons: result.reasons.slice(0, 4),
  }));

  return {
    topColorFamilies,
    moodTraits: signals.moodTraits,
    rankedAesthetics: rankedDebug,
    outfitDiagnostics: outfits.slice(0, 5).map((outfit) => {
      const outfitSignals = collectWardrobeSignals([outfit]);
      const outfitRanked = scoreAesthetics(outfitSignals);
      return {
        outfitId: outfit.id,
        title: outfit.title,
        topAesthetics: outfitRanked.slice(0, 2).map((result) => result.definition.name),
        topColorFamilies: [...countStrings(outfitSignals.colorFamilies).entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([family]) => family),
      };
    }),
    benchmarkSummary: {
      passed: benchmarkResults.filter((result) => result.passed).length,
      total: benchmarkResults.length,
    },
  };
}

function collectWardrobeSignals(outfits: OutfitRecord[]): WardrobeSignals {
  const textParts: string[] = [];
  const colorFamilies: string[] = [];
  const moodTraits = new Set<string>();

  for (const outfit of outfits) {
    textParts.push(outfit.title, outfit.notes);
    textParts.push(...outfit.vibeTags);
    for (const tag of outfit.vibeTags) {
      const normalized = tag.toLowerCase();
      if (normalized.includes('polished') || normalized.includes('neutral')) moodTraits.add('polished');
      if (normalized.includes('night') || normalized.includes('evening')) moodTraits.add('night');
      if (normalized.includes('casual') || normalized.includes('daywear')) moodTraits.add('casual');
      if (normalized.includes('soft')) moodTraits.add('soft');
      if (normalized.includes('sleek') || normalized.includes('monochrome')) moodTraits.add('edgy');
    }

    for (const piece of outfit.pieces) {
      textParts.push(piece.name, piece.descriptor, piece.category);
      const normalizedDescriptor = piece.descriptor.toLowerCase();
      if (normalizedDescriptor.includes('tailored') || normalizedDescriptor.includes('structured')) moodTraits.add('polished');
      if (normalizedDescriptor.includes('relaxed') || normalizedDescriptor.includes('everyday')) moodTraits.add('casual');
      if (normalizedDescriptor.includes('soft') || normalizedDescriptor.includes('satin') || normalizedDescriptor.includes('delicate')) {
        moodTraits.add('soft');
      }
      if (normalizedDescriptor.includes('statement') || normalizedDescriptor.includes('heeled') || normalizedDescriptor.includes('clean line')) {
        moodTraits.add('edgy');
      }
      if (normalizedDescriptor.includes('vintage')) moodTraits.add('academic');
      if (normalizedDescriptor.includes('flowy')) moodTraits.add('dreamy');
    }

    for (const color of outfit.dominantColors) {
      colorFamilies.push(...classifyColorFamilies(color));
    }
  }

  return {
    text: normalizeText(textParts.join(' ')),
    colorFamilies,
    moodTraits: [...moodTraits],
  };
}

function scoreAesthetics(signals: WardrobeSignals): ScoredAesthetic[] {
  const counts = countStrings(signals.colorFamilies);
  const normalizedTokens = new Set(signals.text.split(' ').filter(Boolean));

  const scored = AESTHETIC_TAXONOMY.map((definition) => {
    let score = 0;
    const reasons: string[] = [];

    for (const alias of [definition.name, ...definition.aliases]) {
      if (normalizedTokens.has(alias.toLowerCase())) {
        score += 5;
        reasons.push(`explicit match: ${alias}`);
      }
    }

    for (const keyword of definition.keywords) {
      if (signals.text.includes(normalizeText(keyword))) {
        score += 3;
        reasons.push(`keyword: ${keyword}`);
      }
    }

    for (const keyword of definition.pieceSignals) {
      if (signals.text.includes(normalizeText(keyword))) {
        score += 2.5;
        reasons.push(`piece: ${keyword}`);
      }
    }

    for (const keyword of definition.descriptorSignals) {
      if (signals.text.includes(normalizeText(keyword))) {
        score += 2;
        reasons.push(`descriptor: ${keyword}`);
      }
    }

    for (const keyword of definition.vibeSignals) {
      const aliasId = AESTHETIC_ALIAS_LOOKUP.get(keyword.toLowerCase());
      if (aliasId === definition.id || signals.text.includes(normalizeText(keyword))) {
        score += 1.5;
        reasons.push(`vibe: ${keyword}`);
      }
    }

    for (const family of definition.colorFamilies) {
      const familyCount = counts.get(family) ?? 0;
      if (familyCount > 0) {
        score += familyCount * 0.75;
        reasons.push(`palette: ${family}`);
      }
    }

    if (definition.id === 'dark-academia' || definition.id === 'light-academia') {
      if (signals.moodTraits.includes('academic')) {
        score += 2;
        reasons.push('mood: academic');
      }
    }

    if (definition.id === 'ethereal' || definition.id === 'fairycore' || definition.id === 'cottagecore') {
      if (signals.moodTraits.includes('dreamy') || signals.moodTraits.includes('soft')) {
        score += 1.5;
        reasons.push('mood: dreamy/soft');
      }
    }

    if (definition.id === 'old-money' || definition.id === 'preppy' || definition.id === 'office-siren') {
      if (signals.moodTraits.includes('polished')) {
        score += 1.5;
        reasons.push('mood: polished');
      }
    }

    if (definition.id === 'preppy' && signals.text.includes('loafer')) {
      score += 1.25;
      reasons.push('piece cluster: loafer');
    }

    if (definition.id === 'preppy' && signals.text.includes('pleated')) {
      score += 1;
      reasons.push('piece cluster: pleated');
    }

    if (definition.id === 'grunge' || definition.id === 'indie-sleaze' || definition.id === 'acubi') {
      if (signals.moodTraits.includes('edgy')) {
        score += 1.5;
        reasons.push('mood: edgy');
      }
    }

    if (definition.id === 'clean-girl' || definition.id === 'boho' || definition.id === 'vintage') {
      if (signals.moodTraits.includes('casual')) {
        score += 0.75;
        reasons.push('mood: casual');
      }
    }

    return { definition, score, reasons };
  })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.length > 0 ? scored : fallbackAesthetics(signals);
}

function fallbackAesthetics(signals: WardrobeSignals): ScoredAesthetic[] {
  const fallbackIds = signals.colorFamilies.includes('dark')
    ? ['Acubi', 'Old Money', 'Grunge']
    : ['Clean Girl', 'Old Money', 'Preppy'];

  return fallbackIds
    .map((name) => AESTHETIC_TAXONOMY.find((item) => item.name === name))
    .filter((item): item is AestheticDefinition => Boolean(item))
    .map((definition, index) => ({
      definition,
      score: 3 - index,
      reasons: ['fallback ranking'],
    }));
}

function buildPlayfulAestheticName(topAesthetic: string | undefined, signals: WardrobeSignals) {
  const topColor = topCount(signals.colorFamilies) ?? 'soft-neutral';
  const topMood = signals.moodTraits[0] ?? 'soft';
  const colorWord = chooseWord(PLAYFUL_COLOR_WORDS[topColor] ?? DEFAULT_PLAYFUL_COLOR);
  const moodWord = chooseWord(PLAYFUL_MOOD_WORDS[topMood] ?? DEFAULT_PLAYFUL_MOOD);
  const nounWord = chooseWord(PLAYFUL_AESTHETIC_NOUNS[topAesthetic ?? ''] ?? DEFAULT_PLAYFUL_NOUN);

  return [colorWord, moodWord, nounWord].join(' ');
}

function chooseWord(options: string[]) {
  return options[0];
}

function topCount(values: string[]) {
  const counts = countStrings(values);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
}

function countStrings(values: string[]) {
  const counts = new Map<string, number>();
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}

function normalizeText(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function classifyColorFamilies(hex: string) {
  const families = COLOR_FAMILY_LOOKUP.filter((rule) => rule.test(hex)).map((rule) => rule.family);
  return families.length > 0 ? families : ['soft-neutral'];
}

function hexToRgb(hex: string) {
  const normalized = hex.replace('#', '');
  const value =
    normalized.length === 3
      ? normalized
          .split('')
          .map((char) => char + char)
          .join('')
      : normalized;

  const int = Number.parseInt(value, 16);
  return {
    r: (int >> 16) & 255,
    g: (int >> 8) & 255,
    b: int & 255,
  };
}

function getLightness(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  return (max + min) / 2;
}

function getSaturation(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const lightness = (max + min) / 2;
  if (max === min) return 0;
  const delta = max - min;
  return lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
}

function isCool(hex: string) {
  const { r, b } = hexToRgb(hex);
  return b >= r;
}

function isEarthTone(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  return r > b && g >= b && getLightness(hex) >= 0.25 && getLightness(hex) <= 0.72;
}

export function runAestheticBenchmarks(): AestheticBenchmarkResult[] {
  return AESTHETIC_BENCHMARKS.map((benchmark) => {
    const signals = collectWardrobeSignals(benchmark.outfits);
    const ranked = scoreAesthetics(signals);
    const actualTop = ranked[0]?.definition.name ?? null;
    const actualSecondary = ranked[1]?.definition.name ?? null;
    const playful = buildPlayfulAestheticName(actualTop ?? undefined, signals);
    const passed =
      actualTop === benchmark.expectedTop &&
      (benchmark.expectedSecondary ? actualSecondary === benchmark.expectedSecondary : true);

    return {
      id: benchmark.id,
      name: benchmark.name,
      expectedTop: benchmark.expectedTop,
      expectedSecondary: benchmark.expectedSecondary,
      actualTop,
      actualSecondary,
      playful,
      passed,
    };
  });
}
