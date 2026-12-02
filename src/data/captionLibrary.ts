import {
  CaptionFeelingTheme,
  DiscoverFrameTemplate,
  FrameCategoryId,
  FrameLayoutType,
} from '../types/cutscene';

export interface FeelingCollectionMeta {
  theme: CaptionFeelingTheme;
  tagline: string;
  captions: string[];
  preferredCategories: FrameCategoryId[];
  preferredLayouts: FrameLayoutType[];
}

export const CAPTION_FEELING_THEMES: FeelingCollectionMeta[] = [
  {
    theme: 'Love & Romance',
    tagline: 'Handwritten love notes, red ribbons & timeless keepsakes',
    captions: [
      'Somewhere in another universe',
      'You feel like home',
      'A little piece of forever',
      'Written in the stars',
      'My favourite chapter',
      'Love looks like this',
      'Held softly in golden light',
      'Every song sounds like us',
      'Always you, in every lifetime',
      'Quietly in love with this life',
    ],
    preferredCategories: ['Love & Special Moments', 'Soft & Aesthetic', 'Flowers & Nature'],
    preferredLayouts: ['love-letter', 'editorial', 'polaroid', 'torn-paper', 'music-card'],
  },
  {
    theme: 'Friendship',
    tagline: 'Photo booth strips, doodles, stickers & messy nights out',
    captions: [
      'My favourite humans',
      "Memories we didn't plan",
      'Life lately, with them',
      'The people who make life prettier',
      'Us against boring days',
      'Better together',
      'Same chaos, another weekend',
      'Proof we left the group chat',
      'Keeping these nights in my pocket',
      'Found my people early',
    ],
    preferredCategories: ['Friendship & Memories', 'Photo Dump', 'Scrapbook & Journal'],
    preferredLayouts: ['film-strip', 'scrapbook', 'polaroid', 'memory-wall', 'collage'],
  },
  {
    theme: 'Self-Love & Personal',
    tagline: 'Editorial frames, arched mirrors, florals & soft self-portraits',
    captions: [
      'Becoming her',
      'In my own little world',
      'Romanticising my life',
      'A girl with a thousand dreams',
      'Currently blooming',
      'This is my era',
      'Soft mornings, quiet clarity',
      'Gentle with who I am becoming',
      'Unfolding at my own pace',
      'Curated by peace',
    ],
    preferredCategories: ['Soft & Aesthetic', 'Editorial & Creative', 'Flowers & Nature'],
    preferredLayouts: ['editorial', 'magazine', 'minimal', 'story', 'moodboard'],
  },
  {
    theme: 'Photo Dump & Random',
    tagline: 'Camera roll fragments, multi-slot collages & unscripted days',
    captions: [
      'Bits and pieces',
      'Camera roll lately',
      'Things I never want to forget',
      'No context, just memories',
      'Life through my lens',
      'A little life lately',
      'Collected between coffee runs',
      'Unedited, slightly blurry, mine',
      'Scenes from a very good week',
      'Snapshots before the sun went down',
    ],
    preferredCategories: ['Photo Dump', 'Scrapbook & Journal', 'Vintage & Retro'],
    preferredLayouts: ['memory-wall', 'collage', 'grid', 'moodboard', 'camera-viewfinder'],
  },
  {
    theme: 'Birthday',
    tagline: 'Candlelit wishes, pink covers, balloons & celebration keepsakes',
    captions: [
      'Another trip around the sun',
      'A day worth remembering',
      'Chapter unlocked',
      'Made of birthday magic',
      'Wishes sealed in candlelight',
      'Older, softer, infinitely luckier',
      'Cake crumbs & midnight laughter',
      'To another golden year',
    ],
    preferredCategories: ['Birthday & Celebration', 'Soft & Aesthetic', 'Editorial & Creative'],
    preferredLayouts: ['magazine', 'newspaper', 'polaroid', 'scrapbook', 'story'],
  },
  {
    theme: 'Travel',
    tagline: 'Stamped postcards, boarding passes, maps & window seats',
    captions: [
      'Somewhere between here and everywhere',
      'Collecting little moments',
      'Wish you were here',
      'Postcards from my camera roll',
      'Window seat daydreaming',
      'Left a piece of my heart here',
      'Salt air, warm stone, slow hours',
      'Passport stamped in golden light',
    ],
    preferredCategories: ['Travel & Adventure', 'Vintage & Retro', 'Scrapbook & Journal'],
    preferredLayouts: ['postcard', 'boarding-pass', 'scrapbook', 'film-strip', 'torn-paper'],
  },
  {
    theme: 'Nostalgic & Deep',
    tagline: '35mm grain, quiet film reels, muted tones & archival notes',
    captions: [
      'Wish I could pause this moment',
      'Some memories stay',
      'A little nostalgia',
      'Everything felt different then',
      'Moments I wish could last forever',
      'Faded at the edges, clear in the heart',
      'Back when evenings felt endless',
      'Time keeps moving; photos hold still',
    ],
    preferredCategories: ['Vintage & Retro', 'Dark & Experimental', 'Scrapbook & Journal'],
    preferredLayouts: ['film-strip', 'camera-viewfinder', 'torn-paper', 'retro-window', 'minimal'],
  },
  {
    theme: 'Attitude & Confidence',
    tagline: 'Bold monochrome, magazine issues, flash photography & drama',
    captions: [
      "Not everyone's cup of tea",
      'Main character energy',
      'Unbothered, mostly',
      'In my own era',
      'A different kind of ordinary',
      'Front page of my own story',
      'Rare, unfiltered, intentional',
      'Quietly raising the standard',
    ],
    preferredCategories: ['Editorial & Creative', 'Dark & Experimental', 'Ethnic & Indian Aesthetic'],
    preferredLayouts: ['magazine', 'film-poster', 'newspaper', 'story', 'editorial'],
  },
];

export const TRENDING_CAPTIONS: string[] = [
  'Wish I could pause this moment',
  'Somewhere in another universe',
  'Life lately, with them',
  'Romanticising my life',
  'Main character energy',
  'Postcards from my camera roll',
  'Another trip around the sun',
  'No context, just memories',
  'Becoming her',
  'You feel like home',
];

export function getRandomFeelingCaption(theme?: CaptionFeelingTheme): {
  text: string;
  theme: CaptionFeelingTheme;
} {
  const pool = theme
    ? CAPTION_FEELING_THEMES.filter((t) => t.theme === theme)
    : CAPTION_FEELING_THEMES;
  const chosenGroup = pool[Math.floor(Math.random() * pool.length)] || CAPTION_FEELING_THEMES[0];
  const caption =
    chosenGroup.captions[Math.floor(Math.random() * chosenGroup.captions.length)];
  return { text: caption, theme: chosenGroup.theme };
}

interface KeywordRule {
  keywords: string[];
  categories: FrameCategoryId[];
  layouts: FrameLayoutType[];
  feeling: CaptionFeelingTheme;
  moodLabel: string;
}

const KEYWORD_RULES: KeywordRule[] = [
  {
    keywords: ['love', 'forever', 'heart', 'home', 'universe', 'stars', 'kiss', 'date', 'anniversary', 'couple', 'you', 'us', 'romance', 'cupid', 'soul'],
    categories: ['Love & Special Moments', 'Soft & Aesthetic', 'Flowers & Nature'],
    layouts: ['love-letter', 'editorial', 'polaroid', 'music-card', 'torn-paper'],
    feeling: 'Love & Romance',
    moodLabel: 'Romantic & Intimate',
  },
  {
    keywords: ['friend', 'bestie', 'girls', 'night', 'crew', 'squad', 'together', 'humans', 'chaotic', 'laugh', 'group', 'party'],
    categories: ['Friendship & Memories', 'Photo Dump', 'Scrapbook & Journal'],
    layouts: ['film-strip', 'polaroid', 'memory-wall', 'scrapbook', 'collage'],
    feeling: 'Friendship',
    moodLabel: 'Warm & Playful Friendship',
  },
  {
    keywords: ['birthday', 'cake', 'candle', 'candles', 'sun', 'chapter', 'year', 'wish', 'celebrate', 'bday', '20', '21', '18', 'party'],
    categories: ['Birthday & Celebration', 'Editorial & Creative', 'Soft & Aesthetic'],
    layouts: ['magazine', 'newspaper', 'polaroid', 'scrapbook', 'story'],
    feeling: 'Birthday',
    moodLabel: 'Celebratory & Keepsake',
  },
  {
    keywords: ['travel', 'trip', 'airport', 'flight', 'passport', 'beach', 'ocean', 'sea', 'mountain', 'city', 'summer', 'postcard', 'road', 'paris', 'london', 'italy', 'vacation', 'here'],
    categories: ['Travel & Adventure', 'Flowers & Nature', 'Vintage & Retro'],
    layouts: ['postcard', 'boarding-pass', 'film-strip', 'scrapbook', 'torn-paper'],
    feeling: 'Travel',
    moodLabel: 'Wanderlust & Postcard',
  },
  {
    keywords: ['last forever', 'pause', 'nostalgia', 'nostalgic', 'miss', 'time', 'old', 'memory', 'memories', 'stay', 'yesterday', 'felt', 'vintage', 'film', '90s'],
    categories: ['Vintage & Retro', 'Scrapbook & Journal', 'Dark & Experimental'],
    layouts: ['film-strip', 'camera-viewfinder', 'torn-paper', 'retro-window', 'minimal'],
    feeling: 'Nostalgic & Deep',
    moodLabel: 'Nostalgic Film & Archival',
  },
  {
    keywords: ['dump', 'camera roll', 'lately', 'bits', 'pieces', 'random', 'week', 'month', 'context', 'lens', 'snapshots'],
    categories: ['Photo Dump', 'Scrapbook & Journal', 'Friendship & Memories'],
    layouts: ['memory-wall', 'collage', 'grid', 'moodboard', 'camera-viewfinder'],
    feeling: 'Photo Dump & Random',
    moodLabel: 'Candid Camera Roll Collage',
  },
  {
    keywords: ['saree', 'desi', 'indian', 'diwali', 'festive', 'mehendi', 'haldi', 'wedding', 'jhumka', 'marigold', 'puja', 'bengali', 'lehenga', 'kurti', 'bollywood'],
    categories: ['Ethnic & Indian Aesthetic', 'Flowers & Nature', 'Editorial & Creative'],
    layouts: ['magazine', 'editorial', 'scrapbook', 'floral-border' as unknown as FrameLayoutType, 'polaroid'].filter(Boolean) as FrameLayoutType[],
    feeling: 'Self-Love & Personal',
    moodLabel: 'Heritage & Festive Glow',
  },
  {
    keywords: ['becoming', 'era', 'dream', 'bloom', 'mirror', 'self', 'world', 'soft', 'gentle', 'morning', 'matcha', 'coffee', 'cafe', 'pink', 'bow', 'coquette', 'clean'],
    categories: ['Soft & Aesthetic', 'Flowers & Nature', 'Editorial & Creative'],
    layouts: ['editorial', 'magazine', 'minimal', 'story', 'moodboard'],
    feeling: 'Self-Love & Personal',
    moodLabel: 'Soft Editorial Self-Love',
  },
  {
    keywords: ['main character', 'tea', 'unbothered', 'boss', 'power', 'dark', 'shadow', 'night', 'monochrome', 'black', 'grunge', 'ordinary', 'rare', 'attitude', 'sleaze'],
    categories: ['Dark & Experimental', 'Editorial & Creative', 'Vintage & Retro'],
    layouts: ['magazine', 'film-poster', 'newspaper', 'editorial', 'minimal'],
    feeling: 'Attitude & Confidence',
    moodLabel: 'Editorial & Bold Attitude',
  },
];

export interface CaptionMatchResult {
  matchedMood: string;
  detectedFeeling: CaptionFeelingTheme;
  recommendedCategories: FrameCategoryId[];
  alternativeCaptions: string[];
  frames: DiscoverFrameTemplate[];
}

export function matchCaptionToFrames(
  captionInput: string,
  templates: DiscoverFrameTemplate[],
  photoCountFilter: 'any' | '1' | '2-3' | '4+' = 'any'
): CaptionMatchResult {
  const q = captionInput.trim().toLowerCase();
  const words = q.split(/[^a-z0-9']+/).filter((w) => w.length >= 2);

  // Score keyword rules
  const matchedRules = KEYWORD_RULES.map((rule) => {
    let hits = 0;
    for (const kw of rule.keywords) {
      if (q.includes(kw)) hits += kw.includes(' ') ? 3 : 2;
      else if (words.some((w) => kw.startsWith(w) || w.startsWith(kw))) hits += 1;
    }
    return { rule, hits };
  })
    .filter((r) => r.hits > 0)
    .sort((a, b) => b.hits - a.hits);

  const primaryRule = matchedRules[0]?.rule || KEYWORD_RULES[4]; // default Nostalgic & Deep
  const preferredCats = new Set<FrameCategoryId>(
    matchedRules.length > 0
      ? matchedRules.slice(0, 2).flatMap((r) => r.rule.categories)
      : primaryRule.categories
  );
  const preferredLayouts = new Set<FrameLayoutType>(
    matchedRules.length > 0
      ? matchedRules.slice(0, 2).flatMap((r) => r.rule.layouts)
      : primaryRule.layouts
  );

  const scored = templates
    .filter((tpl) => {
      if (photoCountFilter === '1') return tpl.photoSlotsCount === 1;
      if (photoCountFilter === '2-3') return tpl.photoSlotsCount >= 2 && tpl.photoSlotsCount <= 3;
      if (photoCountFilter === '4+') return tpl.photoSlotsCount >= 4;
      return true;
    })
    .map((tpl) => {
      let score = 0;
      if (tpl.feelingTheme === primaryRule.feeling) score += 26;
      if (tpl.categories.some((c) => preferredCats.has(c))) score += 18;
      if (preferredLayouts.has(tpl.layoutType)) score += 12;

      const haystack = [
        tpl.name,
        tpl.subMood,
        tpl.featuredCaption || '',
        tpl.description,
        tpl.decorativeStyle,
        ...tpl.tags,
      ]
        .join(' ')
        .toLowerCase();

      for (const w of words) {
        if (haystack.includes(w)) score += 7;
      }

      if (tpl.trending) score += 3;
      return { tpl, score };
    })
    .sort((a, b) => b.score - a.score || b.tpl.popularity - a.tpl.popularity);

  // Pick top 9 with layout diversity so we don't return 9 identical layouts
  const picked: DiscoverFrameTemplate[] = [];
  const layoutCounts = new Map<FrameLayoutType, number>();
  for (const item of scored) {
    if (picked.length >= 9) break;
    const count = layoutCounts.get(item.tpl.layoutType) || 0;
    if (count < 2 || scored.indexOf(item) < 3) {
      picked.push(item.tpl);
      layoutCounts.set(item.tpl.layoutType, count + 1);
    }
  }
  for (const item of scored) {
    if (picked.length >= 9) break;
    if (!picked.some((p) => p.id === item.tpl.id)) picked.push(item.tpl);
  }

  const feelingMeta =
    CAPTION_FEELING_THEMES.find((f) => f.theme === primaryRule.feeling) ||
    CAPTION_FEELING_THEMES[0];

  const alternativeCaptions = feelingMeta.captions
    .filter((c) => c.toLowerCase() !== q)
    .slice(0, 5);

  return {
    matchedMood: primaryRule.moodLabel,
    detectedFeeling: primaryRule.feeling,
    recommendedCategories: Array.from(preferredCats).slice(0, 3),
    alternativeCaptions,
    frames: picked,
  };
}
