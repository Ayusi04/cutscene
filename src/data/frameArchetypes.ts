import {
  CaptionFeelingTheme,
  DiscoverFrameTemplate,
  FrameBackgroundPattern,
  FrameCameraEffect,
  FrameCategoryId,
  FrameCategoryMeta,
  FrameDecorationSpec,
  FrameLayoutType,
  FrameOverlayStyle,
  FrameSlotSpec,
  FrameTextPlaceholder,
  StickerId,
} from '../types/cutscene';

export const SCENE_IMAGES = {
  heroParis: '/src/assets/images/hero_editorial_scene_1796123119541.jpg',
  coquetteTea: '/src/assets/images/coquette_tea_table_1796123120356.jpg',
  amalfiTravel: '/src/assets/images/travel_amalfi_film_1796123120516.jpg',
  darkAcademia: '/src/assets/images/dark_academia_library_1796123121270.jpg',
  y2kFlash: '/src/assets/images/y2k_flash_cam_1796123121408.jpg',
  minimalArch: '/src/assets/images/minimal_architecture_shadow_1796123122375.jpg',
  birthdayCake: '/src/assets/images/occasion_birthday_cake_1796124147822.jpg',
  ethnicSaree: '/src/assets/images/occasion_ethnic_saree_1796124148826.jpg',
  friendsPolaroid: '/src/assets/images/occasion_friends_polaroid_1796124150016.jpg',
  coupleGolden: '/src/assets/images/occasion_couple_golden_1796124150437.jpg',
  travelMountain: '/src/assets/images/occasion_travel_mountain_1796124150943.jpg',
  specialGraduation: '/src/assets/images/occasion_special_graduation_1796124151069.jpg',
  koreanCafe: '/src/assets/images/korean_cafe_matcha_1796220498031.jpg',
  beachSunset: '/src/assets/images/beach_golden_sunset_1796220498310.jpg',
  mirrorCoquette: '/src/assets/images/mirror_coquette_floral_1796220498380.jpg',
  vinylTurntable: '/src/assets/images/vinyl_music_turntable_1796220501067.jpg',
  flowerGarden: '/src/assets/images/flower_garden_meadow_1796220499971.jpg',
  collageDesk: '/src/assets/images/collage_polaroid_desk_1796220499791.jpg',
} as const;

export const STICKER_OPTIONS: { id: StickerId; label: string }[] = [
  { id: 'bow', label: 'Silk Ribbon' },
  { id: 'flower', label: 'Pressed Flora' },
  { id: 'tape-pink', label: 'Washi Tape' },
  { id: 'stamp', label: 'Postage Stamp' },
  { id: 'wax-seal', label: 'Wax Seal' },
  { id: 'starlight', label: 'Starlight' },
  { id: 'film-date', label: '35mm Date' },
  { id: 'music-note', label: 'Music Note' },
  { id: 'shell', label: 'Seashell' },
  { id: 'coffee-cup', label: 'Cafe Cup' },
  { id: 'heart-doodle', label: 'Ink Heart' },
  { id: 'butterfly', label: 'Butterfly' },
];

export const FRAME_BACKGROUND_SWATCHES = [
  { hex: '#FFFFFF', label: 'Pure Paper' },
  { hex: '#FAF4F0', label: 'Warm Ivory' },
  { hex: '#F3EFE6', label: 'Newsprint' },
  { hex: '#E8D7C9', label: 'Kraft Linen' },
  { hex: '#EBC9CD', label: 'Blush Pink' },
  { hex: '#DCD5EE', label: 'Lavender' },
  { hex: '#C9D5C2', label: 'Sage' },
  { hex: '#F2E6B9', label: 'Buttercream' },
  { hex: '#572632', label: 'Burgundy' },
  { hex: '#1E1A1D', label: 'Charcoal' },
];

export const FRAME_CATEGORY_LIST: FrameCategoryMeta[] = [
  {
    id: 'Soft & Aesthetic',
    title: 'Soft & Aesthetic',
    subtitle: 'Coquette ribbons, lavender clouds, vanilla light & Korean minimalism.',
    coverImage: SCENE_IMAGES.mirrorCoquette,
    accentHex: '#C58D98',
    surfaceHex: '#F9EEF0',
    subMoods: [
      'Soft girl aesthetic',
      'Coquette aesthetic',
      'Pink Pinterest',
      'Vanilla aesthetic',
      'Dreamy pastel',
      'Korean aesthetic',
      'Clean girl',
      'Angelcore',
      'Fairycore',
      'Vintage feminine',
      'Minimal aesthetic',
      'Cloudcore',
      'Lavender aesthetic',
      'Ribbon aesthetic',
    ],
  },
  {
    id: 'Scrapbook & Journal',
    title: 'Scrapbook & Journal',
    subtitle: 'Torn newsprint, washi tape spreads, handwritten letters & diary walls.',
    coverImage: SCENE_IMAGES.collageDesk,
    accentHex: '#7A543E',
    surfaceHex: '#F4EDE2',
    subMoods: [
      'Vintage scrapbook',
      'Messy scrapbook',
      'Newspaper collage',
      'Diary pages',
      'Torn paper',
      'Washi tape collage',
      'Sticker journal',
      'Vintage letters',
      'Memory journal',
      'Handwritten notes',
      'Layered paper collage',
      'Vintage postcards',
      'Notebook doodles',
      'Scrapbook memory walls',
    ],
  },
  {
    id: 'Photo Dump',
    title: 'Photo Dump',
    subtitle: 'Messy camera rolls, 6–12 photo memory walls, digicam dumps & overlapping stacks.',
    coverImage: SCENE_IMAGES.y2kFlash,
    accentHex: '#3B4252',
    surfaceHex: '#EFEFEF',
    subMoods: [
      'Instagram photo dump',
      'Random memories',
      'Film photo dump',
      'Messy camera roll',
      'Multiple Polaroid collage',
      'Digital camera memories',
      'Disposable camera aesthetic',
      'Mini photo grids',
      'Overlapping photographs',
      'Asymmetric photo dump',
      'Camera roll layouts',
    ],
  },
  {
    id: 'Vintage & Retro',
    title: 'Vintage & Retro',
    subtitle: 'Retro computer windows, CRT televisions, VHS tapes & 90s film strips.',
    coverImage: SCENE_IMAGES.vinylTurntable,
    accentHex: '#6E4B32',
    surfaceHex: '#ECE3D3',
    subMoods: [
      '90s nostalgia',
      'Y2K aesthetic',
      'Retro digital camera',
      'Vintage film strips',
      'Old photographs',
      'Brown vintage',
      'Retro magazine',
      'VHS aesthetic',
      'Retro computer windows',
      'Old money editorial',
      'Retro flash photography',
      'Vintage television frames',
    ],
  },
  {
    id: 'Flowers & Nature',
    title: 'Flowers & Nature',
    subtitle: 'Pressed botanicals, sunflower light, sakura petals, ocean tides & sunsets.',
    coverImage: SCENE_IMAGES.flowerGarden,
    accentHex: '#4F6D52',
    surfaceHex: '#EEF3EC',
    subMoods: [
      'Sunflower frames',
      'Rose collage',
      'Pink tulips',
      'Lotus aesthetic',
      'Butterfly frames',
      'Garden scrapbook',
      'Pressed flowers',
      'Ocean memories',
      'Sunset aesthetic',
      'Botanical vintage',
      'Cherry blossom',
      'Daisy collage',
      'Wildflower diary',
    ],
  },
  {
    id: 'Friendship & Memories',
    title: 'Friendship & Memories',
    subtitle: 'Photo booth strips, bestie Polaroids, group memory walls & friendship zines.',
    coverImage: SCENE_IMAGES.friendsPolaroid,
    accentHex: '#B85D43',
    surfaceHex: '#F7EFE7',
    subMoods: [
      'Best friend collage',
      "Girls' night memories",
      'Friendship magazine',
      'Our memories',
      'Photo booth strips',
      'Bestie Polaroids',
      'Group photo collage',
      'Friendship scrapbook',
      'Memory wall',
      'Friendship timeline',
      'Multiple-picture memories',
    ],
  },
  {
    id: 'Birthday & Celebration',
    title: 'Birthday & Celebration',
    subtitle: 'Birthday broadsheets, cover issues, candlelit Polaroid walls & party invites.',
    coverImage: SCENE_IMAGES.birthdayCake,
    accentHex: '#8C3B51',
    surfaceHex: '#F9ECEF',
    subMoods: [
      'Birthday scrapbook',
      'Birthday magazine cover',
      'Birthday Polaroid wall',
      'Pink birthday',
      'Vintage birthday',
      'Cake and candles',
      'Party memories',
      'Birthday photo dump',
      'Birthday newspaper',
      'Birthday invitation collage',
    ],
  },
  {
    id: 'Love & Special Moments',
    title: 'Love & Special Moments',
    subtitle: 'Heart cutouts, sealed love letters, crimson aesthetics & anniversary films.',
    coverImage: SCENE_IMAGES.coupleGolden,
    accentHex: '#8B2635',
    surfaceHex: '#F8ECEE',
    subMoods: [
      'Romantic scrapbook',
      'Love letters',
      'Heart collage',
      'Anniversary memories',
      'Vintage romance',
      'Red aesthetic',
      'Couple Polaroids',
      'Cupid aesthetic',
      'Romantic film frames',
    ],
  },
  {
    id: 'Travel & Adventure',
    title: 'Travel & Adventure',
    subtitle: 'Boarding passes, stamped passports, coastal postcards & road trip journals.',
    coverImage: SCENE_IMAGES.amalfiTravel,
    accentHex: '#2C5270',
    surfaceHex: '#ECF1F5',
    subMoods: [
      'Travel diary',
      'Passport collage',
      'Boarding pass aesthetic',
      'Postcard frames',
      'Map scrapbook',
      'Beach memories',
      'Mountain diary',
      'City exploration',
      'Summer vacation',
      'Travel photo dump',
      'Airport memories',
      'Road trip journal',
    ],
  },
  {
    id: 'Ethnic & Indian Aesthetic',
    title: 'Ethnic & Indian Aesthetic',
    subtitle: 'Marigold garlands, silk saree heirloom plates, mehendi & Bollywood covers.',
    coverImage: SCENE_IMAGES.ethnicSaree,
    accentHex: '#9E4720',
    surfaceHex: '#FAF0E1',
    subMoods: [
      'Traditional Indian scrapbook',
      'Saree memories',
      'Mehendi aesthetic',
      'Marigold decorations',
      'Indian wedding memories',
      'Desi girl aesthetic',
      'Traditional jewellery collage',
      'Festive memories',
      'Bollywood magazine aesthetic',
      'Indian textile-inspired frames',
      'Bengali festive aesthetic',
      'Traditional photo diary',
    ],
  },
  {
    id: 'Editorial & Creative',
    title: 'Editorial & Creative',
    subtitle: 'Fashion spreads, film posters, gallery mats, album covers & broadsheets.',
    coverImage: SCENE_IMAGES.heroParis,
    accentHex: '#261B1D',
    surfaceHex: '#F5F3F0',
    subMoods: [
      'Magazine cover',
      'Fashion editorial',
      'Newspaper layouts',
      'Minimal typography',
      'Pinterest moodboard',
      'Fashion collage',
      'Film poster',
      'Editorial photo grid',
      'Album cover aesthetic',
      'Art gallery frames',
      'Fashion portfolio layouts',
    ],
  },
  {
    id: 'Dark & Experimental',
    title: 'Dark & Experimental',
    subtitle: 'Dark academia, gothic romance, silver gelatin monochrome, grunge & cyber Y2K.',
    coverImage: SCENE_IMAGES.darkAcademia,
    accentHex: '#181416',
    surfaceHex: '#E5E1DE',
    subMoods: [
      'Dark academia',
      'Gothic romance',
      'Black and white',
      'Grunge collage',
      'Indie sleaze',
      'Dark vintage',
      'Alternative scrapbook',
      'Dark floral',
      'Monochrome editorial',
      'Cyber Y2K',
    ],
  },
];

export interface TrendingCollectionMeta {
  id: string;
  label: string;
  description: string;
  categories: FrameCategoryId[];
  coverImage: string;
}

export const TRENDING_COLLECTIONS: TrendingCollectionMeta[] = [
  {
    id: 'photo-walls',
    label: '8–12 Photo Memory Walls',
    description: 'Camera roll dumps, photo booth strips & multi-shot walls',
    categories: ['Photo Dump', 'Friendship & Memories', 'Birthday & Celebration'],
    coverImage: SCENE_IMAGES.collageDesk,
  },
  {
    id: 'newsprint-press',
    label: 'Newspapers & Magazines',
    description: 'Broadsheet cutouts, fashion issues & Bollywood covers',
    categories: ['Editorial & Creative', 'Scrapbook & Journal', 'Birthday & Celebration'],
    coverImage: SCENE_IMAGES.heroParis,
  },
  {
    id: 'retro-tech',
    label: 'Retro OS & CRT Frames',
    description: 'Y2K desktop windows, vintage TVs & camcorder screens',
    categories: ['Vintage & Retro', 'Dark & Experimental', 'Photo Dump'],
    coverImage: SCENE_IMAGES.y2kFlash,
  },
  {
    id: 'soft-korean',
    label: 'Coquette & Korean Cafe',
    description: 'Vanilla journals, lavender ribbons & Seoul minimalism',
    categories: ['Soft & Aesthetic', 'Flowers & Nature'],
    coverImage: SCENE_IMAGES.koreanCafe,
  },
  {
    id: 'travel-tickets',
    label: 'Boarding Passes & Postcards',
    description: 'Passport stamps, coastal airmail & road trip diaries',
    categories: ['Travel & Adventure', 'Scrapbook & Journal'],
    coverImage: SCENE_IMAGES.beachSunset,
  },
  {
    id: 'desi-heirloom',
    label: 'Saree & Desi Festive',
    description: 'Marigold borders, Bengali Puja & heirloom silk frames',
    categories: ['Ethnic & Indian Aesthetic', 'Love & Special Moments'],
    coverImage: SCENE_IMAGES.ethnicSaree,
  },
];

export type ArchetypeKey =
  | 'polaroid-classic'
  | 'polaroid-duo'
  | 'polaroid-triple'
  | 'torn-portrait'
  | 'torn-duo'
  | 'film-strip-3'
  | 'photobooth-4'
  | 'film-contact-4'
  | 'film-leica-2'
  | 'camcorder-rec'
  | 'digicam-quartz'
  | 'camera-screen'
  | 'vintage-tv-crt'
  | 'retro-os-window'
  | 'magazine-cover'
  | 'newspaper-broadsheet'
  | 'film-poster'
  | 'editorial-arch'
  | 'oval-heirloom'
  | 'heart-cutout'
  | 'love-letter-envelope'
  | 'boarding-pass'
  | 'postcard-airmail'
  | 'minimal-mat'
  | 'minimal-square'
  | 'full-bleed-type'
  | 'split-diptych'
  | 'letter-and-photo'
  | 'diagonal-staircase'
  | 'scrapbook-overlap'
  | 'moodboard-bento-5'
  | 'moodboard-triptych'
  | 'grid-square-4'
  | 'camera-roll-6'
  | 'editorial-grid-6'
  | 'memory-wall-8'
  | 'scrapbook-wall-9'
  | 'camera-dump-12'
  | 'story-frosted'
  | 'music-vinyl'
  | 'music-player'
  | 'floral-wreath';

export interface FrameBlueprintRecipe {
  id: string;
  name: string;
  archetype: ArchetypeKey;
  primaryCategory: FrameCategoryId;
  secondaryCategories?: FrameCategoryId[];
  subMood: string;
  feelingTheme?: CaptionFeelingTheme;
  featuredCaption?: string;
  tags: string[];
  description: string;
  decorativeStyle: string;
  images: string[];
  titleText: string;
  subtitleText?: string;
  bgColor?: string;
  pattern?: FrameBackgroundPattern;
  borderColor?: string;
  textColor?: string;
  accentColor?: string;
  stickers?: StickerId[];
  cameraEffect?: FrameCameraEffect;
  overlayStyle?: FrameOverlayStyle;
  musicMeta?: { songTitle: string; artist: string; timestamp?: string };
  trending?: boolean;
  recentlyAdded?: boolean;
  popularity?: number;
}

const ARCHETYPE_DIMENSIONS: Record<
  ArchetypeKey,
  { width: number; height: number; aspectClass: string; layoutType: FrameLayoutType }
> = {
  'polaroid-classic': { width: 900, height: 1125, aspectClass: 'aspect-[4/5]', layoutType: 'polaroid' },
  'polaroid-duo': { width: 1000, height: 800, aspectClass: 'aspect-[5/4]', layoutType: 'polaroid' },
  'polaroid-triple': { width: 720, height: 1280, aspectClass: 'aspect-[9/16]', layoutType: 'polaroid' },
  'torn-portrait': { width: 900, height: 1200, aspectClass: 'aspect-[3/4]', layoutType: 'torn-paper' },
  'torn-duo': { width: 900, height: 1125, aspectClass: 'aspect-[4/5]', layoutType: 'torn-paper' },
  'film-strip-3': { width: 720, height: 1280, aspectClass: 'aspect-[9/16]', layoutType: 'film-strip' },
  'photobooth-4': { width: 680, height: 1360, aspectClass: 'aspect-[1/2]', layoutType: 'film-strip' },
  'film-contact-4': { width: 900, height: 1200, aspectClass: 'aspect-[3/4]', layoutType: 'film-strip' },
  'film-leica-2': { width: 1000, height: 750, aspectClass: 'aspect-[4/3]', layoutType: 'film-strip' },
  'camcorder-rec': { width: 1000, height: 750, aspectClass: 'aspect-[4/3]', layoutType: 'camera-viewfinder' },
  'digicam-quartz': { width: 900, height: 1125, aspectClass: 'aspect-[4/5]', layoutType: 'camera-viewfinder' },
  'camera-screen': { width: 1000, height: 780, aspectClass: 'aspect-[5/4]', layoutType: 'camera-viewfinder' },
  'vintage-tv-crt': { width: 1000, height: 820, aspectClass: 'aspect-[5/4]', layoutType: 'retro-window' },
  'retro-os-window': { width: 940, height: 1040, aspectClass: 'aspect-[9/10]', layoutType: 'retro-window' },
  'magazine-cover': { width: 900, height: 1200, aspectClass: 'aspect-[3/4]', layoutType: 'magazine' },
  'newspaper-broadsheet': { width: 900, height: 1260, aspectClass: 'aspect-[5/7]', layoutType: 'newspaper' },
  'film-poster': { width: 840, height: 1260, aspectClass: 'aspect-[2/3]', layoutType: 'film-poster' },
  'editorial-arch': { width: 840, height: 1260, aspectClass: 'aspect-[2/3]', layoutType: 'editorial' },
  'oval-heirloom': { width: 900, height: 1125, aspectClass: 'aspect-[4/5]', layoutType: 'editorial' },
  'heart-cutout': { width: 960, height: 960, aspectClass: 'aspect-square', layoutType: 'love-letter' },
  'love-letter-envelope': { width: 900, height: 1180, aspectClass: 'aspect-[3/4]', layoutType: 'love-letter' },
  'boarding-pass': { width: 1080, height: 680, aspectClass: 'aspect-[16/10]', layoutType: 'boarding-pass' },
  'postcard-airmail': { width: 1000, height: 750, aspectClass: 'aspect-[4/3]', layoutType: 'postcard' },
  'minimal-mat': { width: 1000, height: 800, aspectClass: 'aspect-[5/4]', layoutType: 'minimal' },
  'minimal-square': { width: 1000, height: 1000, aspectClass: 'aspect-square', layoutType: 'minimal' },
  'full-bleed-type': { width: 900, height: 1200, aspectClass: 'aspect-[3/4]', layoutType: 'editorial' },
  'split-diptych': { width: 1000, height: 800, aspectClass: 'aspect-[5/4]', layoutType: 'editorial' },
  'letter-and-photo': { width: 1040, height: 780, aspectClass: 'aspect-[4/3]', layoutType: 'scrapbook' },
  'diagonal-staircase': { width: 900, height: 1200, aspectClass: 'aspect-[3/4]', layoutType: 'collage' },
  'scrapbook-overlap': { width: 900, height: 1200, aspectClass: 'aspect-[3/4]', layoutType: 'scrapbook' },
  'moodboard-bento-5': { width: 900, height: 1200, aspectClass: 'aspect-[3/4]', layoutType: 'moodboard' },
  'moodboard-triptych': { width: 900, height: 1125, aspectClass: 'aspect-[4/5]', layoutType: 'moodboard' },
  'grid-square-4': { width: 1000, height: 1000, aspectClass: 'aspect-square', layoutType: 'grid' },
  'camera-roll-6': { width: 900, height: 1200, aspectClass: 'aspect-[3/4]', layoutType: 'collage' },
  'editorial-grid-6': { width: 900, height: 1200, aspectClass: 'aspect-[3/4]', layoutType: 'grid' },
  'memory-wall-8': { width: 900, height: 1260, aspectClass: 'aspect-[5/7]', layoutType: 'memory-wall' },
  'scrapbook-wall-9': { width: 960, height: 1152, aspectClass: 'aspect-[5/6]', layoutType: 'memory-wall' },
  'camera-dump-12': { width: 900, height: 1260, aspectClass: 'aspect-[5/7]', layoutType: 'memory-wall' },
  'story-frosted': { width: 720, height: 1280, aspectClass: 'aspect-[9/16]', layoutType: 'story' },
  'music-vinyl': { width: 900, height: 1125, aspectClass: 'aspect-[4/5]', layoutType: 'music-card' },
  'music-player': { width: 900, height: 1200, aspectClass: 'aspect-[3/4]', layoutType: 'music-card' },
  'floral-wreath': { width: 900, height: 1200, aspectClass: 'aspect-[3/4]', layoutType: 'editorial' },
};

function pickImg(images: string[], idx: number): string {
  return images[idx % images.length] || SCENE_IMAGES.heroParis;
}

export function buildTemplateFromRecipe(
  recipe: FrameBlueprintRecipe,
  indexSeed: number
): DiscoverFrameTemplate {
  const dims = ARCHETYPE_DIMENSIONS[recipe.archetype];
  const isDarkDefault =
    recipe.archetype === 'film-strip-3' ||
    recipe.archetype === 'film-contact-4' ||
    recipe.archetype === 'film-leica-2' ||
    recipe.archetype === 'camcorder-rec' ||
    recipe.archetype === 'camera-screen' ||
    recipe.archetype === 'film-poster' ||
    recipe.archetype === 'vintage-tv-crt';

  const bgColor = recipe.bgColor || (isDarkDefault ? '#1D1719' : '#FAF4F0');
  const pattern: FrameBackgroundPattern =
    recipe.pattern || (isDarkDefault ? 'film-dark' : 'paper-grain');
  const borderColor = recipe.borderColor || (isDarkDefault ? '#572632' : '#E8D7C9');
  const textColor = recipe.textColor || (isDarkDefault ? '#FAF4F0' : '#261B1D');
  const accentColor = recipe.accentColor || (isDarkDefault ? '#EBC9CD' : '#572632');
  const imgs = recipe.images.length > 0 ? recipe.images : [SCENE_IMAGES.heroParis];
  const stickers = recipe.stickers || [];

  let slots: FrameSlotSpec[] = [];
  let decorations: FrameDecorationSpec[] = [];
  let textPlaceholders: FrameTextPlaceholder[] = [];
  let cameraEffect: FrameCameraEffect = recipe.cameraEffect || 'none';
  let overlayStyle: FrameOverlayStyle = recipe.overlayStyle || 'none';
  let innerSpacing = 11;

  switch (recipe.archetype) {
    case 'polaroid-classic': {
      innerSpacing = 10;
      slots = [
        { id: 's1', label: 'Polaroid Shot', x: 0.1, y: 0.08, width: 0.8, height: 0.68, shape: 'rect', sampleImage: pickImg(imgs, 0) },
      ];
      if (stickers[0]) decorations.push({ type: stickers[0], x: 0.85, y: 0.08, rotation: 10, scale: 1 });
      if (stickers[1]) decorations.push({ type: stickers[1], x: 0.14, y: 0.84, rotation: -8, scale: 0.9 });
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.84, fontFamily: 'decorative', fontSize: 40, color: textColor, align: 'center' },
        ...(recipe.subtitleText
          ? [{ id: 't2', text: recipe.subtitleText, x: 0.5, y: 0.915, fontFamily: 'ui' as const, fontSize: 15, color: accentColor, align: 'center' as const }]
          : []),
      ];
      break;
    }

    case 'polaroid-duo': {
      innerSpacing = 10;
      slots = [
        { id: 's1', label: 'Left Instant', x: 0.07, y: 0.13, width: 0.41, height: 0.62, rotation: -3, shape: 'rect', sampleImage: pickImg(imgs, 0) },
        { id: 's2', label: 'Right Instant', x: 0.52, y: 0.13, width: 0.41, height: 0.62, rotation: 3, shape: 'rect', sampleImage: pickImg(imgs, 1) },
      ];
      decorations = [
        { type: 'tape', x: 0.27, y: 0.12, rotation: -8, scale: 1 },
        { type: stickers[0] || 'tape', x: 0.72, y: 0.12, rotation: 8, scale: 1 },
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.86, fontFamily: 'decorative', fontSize: 38, color: textColor, align: 'center' },
      ];
      break;
    }

    case 'polaroid-triple': {
      innerSpacing = 9;
      slots = [
        { id: 's1', label: 'Moment 01', x: 0.12, y: 0.06, width: 0.72, height: 0.25, rotation: -2, shape: 'rect', sampleImage: pickImg(imgs, 0) },
        { id: 's2', label: 'Moment 02', x: 0.16, y: 0.34, width: 0.72, height: 0.25, rotation: 2.5, shape: 'rect', sampleImage: pickImg(imgs, 1) },
        { id: 's3', label: 'Moment 03', x: 0.12, y: 0.62, width: 0.72, height: 0.25, rotation: -1.5, shape: 'rect', sampleImage: pickImg(imgs, 2) },
      ];
      decorations = [
        { type: stickers[0] || 'tape', x: 0.5, y: 0.05, rotation: -4, scale: 1 },
        { type: stickers[1] || 'starlight', x: 0.86, y: 0.9, rotation: 8, scale: 0.9 },
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.93, fontFamily: 'decorative', fontSize: 34, color: textColor, align: 'center' },
      ];
      break;
    }

    case 'torn-portrait': {
      innerSpacing = 8;
      slots = [
        { id: 's1', label: 'Torn Print', x: 0.11, y: 0.1, width: 0.78, height: 0.7, rotation: -1, shape: 'torn', sampleImage: pickImg(imgs, 0) },
      ];
      decorations = [
        { type: 'tape', x: 0.5, y: 0.09, rotation: -3, scale: 1.1 },
        ...(stickers[0] ? [{ type: stickers[0], x: 0.84, y: 0.82, rotation: 6, scale: 0.95 }] : [{ type: 'wax-seal' as StickerId, x: 0.84, y: 0.82, rotation: -6, scale: 0.95 }]),
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.87, fontFamily: 'decorative', fontSize: 38, color: textColor, align: 'center' },
        ...(recipe.subtitleText
          ? [{ id: 't2', text: recipe.subtitleText, x: 0.5, y: 0.93, fontFamily: 'ui' as const, fontSize: 14, color: accentColor, align: 'center' as const }]
          : []),
      ];
      break;
    }

    case 'torn-duo': {
      innerSpacing = 8;
      slots = [
        { id: 's1', label: 'Upper Cutout', x: 0.09, y: 0.09, width: 0.58, height: 0.44, rotation: -2.5, shape: 'torn', sampleImage: pickImg(imgs, 0) },
        { id: 's2', label: 'Lower Cutout', x: 0.33, y: 0.45, width: 0.58, height: 0.39, rotation: 2.5, shape: 'torn', sampleImage: pickImg(imgs, 1) },
      ];
      decorations = [
        { type: stickers[0] || 'flower', x: 0.84, y: 0.14, rotation: 10, scale: 1 },
        { type: stickers[1] || 'tape', x: 0.24, y: 0.78, rotation: -12, scale: 1 },
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.91, fontFamily: 'decorative', fontSize: 36, color: textColor, align: 'center' },
      ];
      break;
    }

    case 'film-strip-3': {
      innerSpacing = 8;
      if (cameraEffect === 'none') cameraEffect = 'quartz-stamp';
      slots = [
        { id: 's1', label: 'Frame 01A', x: 0.13, y: 0.06, width: 0.74, height: 0.26, shape: 'rect', sampleImage: pickImg(imgs, 0) },
        { id: 's2', label: 'Frame 02A', x: 0.13, y: 0.35, width: 0.74, height: 0.26, shape: 'rect', sampleImage: pickImg(imgs, 1) },
        { id: 's3', label: 'Frame 03A', x: 0.13, y: 0.64, width: 0.74, height: 0.26, shape: 'rect', sampleImage: pickImg(imgs, 2) },
      ];
      decorations = [{ type: 'film-date', x: 0.76, y: 0.88, rotation: 0, scale: 0.95 }];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText.toUpperCase(), x: 0.5, y: 0.945, fontFamily: 'ui', fontSize: 17, color: textColor, align: 'center' },
      ];
      break;
    }

    case 'photobooth-4': {
      innerSpacing = 8;
      slots = [
        { id: 's1', label: 'Pose 01', x: 0.12, y: 0.05, width: 0.76, height: 0.195, shape: 'rect', sampleImage: pickImg(imgs, 0) },
        { id: 's2', label: 'Pose 02', x: 0.12, y: 0.265, width: 0.76, height: 0.195, shape: 'rect', sampleImage: pickImg(imgs, 1) },
        { id: 's3', label: 'Pose 03', x: 0.12, y: 0.48, width: 0.76, height: 0.195, shape: 'rect', sampleImage: pickImg(imgs, 2) },
        { id: 's4', label: 'Pose 04', x: 0.12, y: 0.695, width: 0.76, height: 0.195, shape: 'rect', sampleImage: pickImg(imgs, 3) },
      ];
      if (stickers[0]) decorations.push({ type: stickers[0], x: 0.86, y: 0.05, rotation: 8, scale: 0.85 });
      if (stickers[1]) decorations.push({ type: stickers[1], x: 0.14, y: 0.89, rotation: -10, scale: 0.85 });
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.942, fontFamily: 'decorative', fontSize: 30, color: textColor, align: 'center' },
      ];
      break;
    }

    case 'film-contact-4': {
      innerSpacing = 8;
      if (cameraEffect === 'none') cameraEffect = 'film-leak';
      slots = [
        { id: 's1', label: 'Neg 01', x: 0.1, y: 0.08, width: 0.38, height: 0.37, shape: 'rect', sampleImage: pickImg(imgs, 0) },
        { id: 's2', label: 'Neg 02', x: 0.52, y: 0.08, width: 0.38, height: 0.37, shape: 'rect', sampleImage: pickImg(imgs, 1) },
        { id: 's3', label: 'Neg 03', x: 0.1, y: 0.48, width: 0.38, height: 0.37, shape: 'rect', sampleImage: pickImg(imgs, 2) },
        { id: 's4', label: 'Neg 04', x: 0.52, y: 0.48, width: 0.38, height: 0.37, shape: 'rect', sampleImage: pickImg(imgs, 3) },
      ];
      decorations = [{ type: 'film-date', x: 0.81, y: 0.91, rotation: 0, scale: 0.9 }];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText.toUpperCase(), x: 0.42, y: 0.915, fontFamily: 'ui', fontSize: 16, color: accentColor, align: 'center' },
      ];
      break;
    }

    case 'film-leica-2': {
      innerSpacing = 9;
      if (cameraEffect === 'none') cameraEffect = 'film-leak';
      slots = [
        { id: 's1', label: 'Exposure 11', x: 0.08, y: 0.14, width: 0.4, height: 0.66, shape: 'rect', sampleImage: pickImg(imgs, 0) },
        { id: 's2', label: 'Exposure 12', x: 0.52, y: 0.14, width: 0.4, height: 0.66, shape: 'rect', sampleImage: pickImg(imgs, 1) },
      ];
      decorations = [{ type: 'film-date', x: 0.84, y: 0.88, rotation: 0, scale: 0.9 }];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText.toUpperCase(), x: 0.38, y: 0.89, fontFamily: 'ui', fontSize: 17, color: textColor, align: 'center' },
      ];
      break;
    }

    case 'camcorder-rec': {
      innerSpacing = 6;
      cameraEffect = 'camcorder';
      slots = [
        { id: 's1', label: 'Viewfinder Feed', x: 0.06, y: 0.09, width: 0.88, height: 0.74, shape: 'rect', sampleImage: pickImg(imgs, 0) },
      ];
      decorations = stickers[0] ? [{ type: stickers[0], x: 0.88, y: 0.88, rotation: 0, scale: 0.85 }] : [];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText.toUpperCase(), x: 0.5, y: 0.91, fontFamily: 'ui', fontSize: 18, color: accentColor, align: 'center' },
      ];
      break;
    }

    case 'digicam-quartz': {
      innerSpacing = 10;
      cameraEffect = 'viewfinder';
      slots = [
        { id: 's1', label: 'Digicam Shot', x: 0.09, y: 0.1, width: 0.82, height: 0.68, shape: 'rounded', sampleImage: pickImg(imgs, 0) },
      ];
      decorations = [
        { type: 'film-date', x: 0.77, y: 0.73, rotation: 0, scale: 0.9 },
        { type: stickers[0] || 'starlight', x: 0.14, y: 0.12, rotation: 10, scale: 0.9 },
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.86, fontFamily: 'display', fontSize: 34, color: textColor, align: 'center' },
        ...(recipe.subtitleText
          ? [{ id: 't2', text: recipe.subtitleText, x: 0.5, y: 0.92, fontFamily: 'ui' as const, fontSize: 14, color: accentColor, align: 'center' as const }]
          : []),
      ];
      break;
    }

    case 'camera-screen': {
      innerSpacing = 8;
      cameraEffect = 'viewfinder';
      slots = [
        { id: 's1', label: 'LCD Screen', x: 0.1, y: 0.13, width: 0.72, height: 0.68, shape: 'rounded', sampleImage: pickImg(imgs, 0) },
      ];
      decorations = [{ type: 'film-date', x: 0.74, y: 0.88, rotation: 0, scale: 0.85 }];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText.toUpperCase(), x: 0.4, y: 0.88, fontFamily: 'ui', fontSize: 16, color: textColor, align: 'center' },
        { id: 't2', text: recipe.subtitleText || 'ISO 400 · 1/125', x: 0.5, y: 0.065, fontFamily: 'ui', fontSize: 13, color: accentColor, align: 'center' },
      ];
      break;
    }

    case 'vintage-tv-crt': {
      innerSpacing = 10;
      cameraEffect = 'crt-scanlines';
      overlayStyle = 'vintage-tv';
      slots = [
        { id: 's1', label: 'Broadcast Frame', x: 0.08, y: 0.14, width: 0.66, height: 0.66, shape: 'rounded', sampleImage: pickImg(imgs, 0) },
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.9, fontFamily: 'display', fontSize: 30, color: textColor, align: 'center' },
      ];
      break;
    }

    case 'retro-os-window': {
      innerSpacing = 8;
      overlayStyle = 'retro-window';
      slots = [
        { id: 's1', label: 'Window Media', x: 0.08, y: 0.16, width: 0.84, height: 0.65, shape: 'rect', sampleImage: pickImg(imgs, 0) },
      ];
      if (stickers[0]) decorations.push({ type: stickers[0], x: 0.88, y: 0.86, rotation: 6, scale: 0.9 });
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.88, fontFamily: 'decorative', fontSize: 34, color: textColor, align: 'center' },
        ...(recipe.subtitleText
          ? [{ id: 't2', text: recipe.subtitleText, x: 0.36, y: 0.082, fontFamily: 'ui' as const, fontSize: 14, color: textColor, align: 'left' as const }]
          : []),
      ];
      break;
    }

    case 'magazine-cover': {
      innerSpacing = 6;
      overlayStyle = 'editorial-stripe';
      slots = [
        { id: 's1', label: 'Cover Portrait', x: 0.08, y: 0.17, width: 0.84, height: 0.68, shape: 'rect', sampleImage: pickImg(imgs, 0) },
      ];
      decorations = stickers[0] ? [{ type: stickers[0], x: 0.86, y: 0.21, rotation: 8, scale: 0.85 }] : [];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText.toUpperCase(), x: 0.5, y: 0.09, fontFamily: 'display', fontSize: 44, color: accentColor, align: 'center' },
        { id: 't2', text: recipe.subtitleText || 'COLLECTOR ISSUE · VOL. 09', x: 0.5, y: 0.92, fontFamily: 'decorative', fontSize: 26, color: textColor, align: 'center' },
      ];
      break;
    }

    case 'newspaper-broadsheet': {
      innerSpacing = 8;
      overlayStyle = 'newspaper';
      slots = [
        { id: 's1', label: 'Front Page Photo', x: 0.09, y: 0.22, width: 0.82, height: 0.48, shape: 'torn', sampleImage: pickImg(imgs, 0) },
      ];
      if (stickers[0]) decorations.push({ type: stickers[0], x: 0.86, y: 0.72, rotation: -8, scale: 0.9 });
      textPlaceholders = [
        { id: 't1', text: recipe.titleText.toUpperCase(), x: 0.5, y: 0.095, fontFamily: 'display', fontSize: 38, color: textColor, align: 'center' },
        { id: 't2', text: recipe.subtitleText || 'SPECIAL EDITION · DAILY CHRONICLE', x: 0.5, y: 0.165, fontFamily: 'ui', fontSize: 13, color: accentColor, align: 'center' },
        { id: 't3', text: recipe.featuredCaption || 'Some stories deserve the front page.', x: 0.5, y: 0.82, fontFamily: 'decorative', fontSize: 30, color: textColor, align: 'center' },
      ];
      break;
    }

    case 'film-poster': {
      innerSpacing = 4;
      overlayStyle = 'film-poster';
      slots = [
        { id: 's1', label: 'Feature Still', x: 0.07, y: 0.07, width: 0.86, height: 0.71, shape: 'rect', sampleImage: pickImg(imgs, 0) },
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText.toUpperCase(), x: 0.5, y: 0.845, fontFamily: 'display', fontSize: 36, color: textColor, align: 'center' },
        { id: 't2', text: recipe.subtitleText || 'A CUTSCENE FEATURE · 35MM', x: 0.5, y: 0.915, fontFamily: 'ui', fontSize: 13, color: accentColor, align: 'center' },
      ];
      break;
    }

    case 'editorial-arch': {
      innerSpacing = 12;
      slots = [
        { id: 's1', label: 'Arched Portrait', x: 0.12, y: 0.09, width: 0.76, height: 0.71, shape: 'arch', sampleImage: pickImg(imgs, 0) },
      ];
      decorations = [
        { type: stickers[0] || 'bow', x: 0.5, y: 0.08, rotation: 0, scale: 0.9 },
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.87, fontFamily: 'decorative', fontSize: 36, color: textColor, align: 'center' },
        ...(recipe.subtitleText
          ? [{ id: 't2', text: recipe.subtitleText, x: 0.5, y: 0.93, fontFamily: 'ui' as const, fontSize: 14, color: accentColor, align: 'center' as const }]
          : []),
      ];
      break;
    }

    case 'oval-heirloom': {
      innerSpacing = 12;
      overlayStyle = 'floral-border';
      slots = [
        { id: 's1', label: 'Cameo Portrait', x: 0.15, y: 0.12, width: 0.7, height: 0.66, shape: 'oval', sampleImage: pickImg(imgs, 0) },
      ];
      decorations = [
        { type: stickers[0] || 'wax-seal', x: 0.5, y: 0.1, rotation: 0, scale: 0.9 },
        ...(stickers[1] ? [{ type: stickers[1], x: 0.84, y: 0.79, rotation: 8, scale: 0.9 }] : []),
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.86, fontFamily: 'decorative', fontSize: 36, color: textColor, align: 'center' },
        ...(recipe.subtitleText
          ? [{ id: 't2', text: recipe.subtitleText, x: 0.5, y: 0.92, fontFamily: 'ui' as const, fontSize: 14, color: accentColor, align: 'center' as const }]
          : []),
      ];
      break;
    }

    case 'heart-cutout': {
      innerSpacing = 10;
      slots = [
        { id: 's1', label: 'Heart Frame', x: 0.14, y: 0.1, width: 0.72, height: 0.68, shape: 'heart', sampleImage: pickImg(imgs, 0) },
      ];
      decorations = [
        { type: stickers[0] || 'bow', x: 0.82, y: 0.14, rotation: 10, scale: 0.95 },
        { type: stickers[1] || 'heart-doodle', x: 0.16, y: 0.82, rotation: -8, scale: 0.9 },
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.87, fontFamily: 'decorative', fontSize: 36, color: textColor, align: 'center' },
      ];
      break;
    }

    case 'love-letter-envelope': {
      innerSpacing = 10;
      overlayStyle = 'love-letter';
      slots = [
        { id: 's1', label: 'Letter Keepsake', x: 0.13, y: 0.12, width: 0.74, height: 0.56, shape: 'rounded', sampleImage: pickImg(imgs, 0) },
      ];
      decorations = [
        { type: 'wax-seal', x: 0.5, y: 0.68, rotation: 0, scale: 1.05 },
        ...(stickers[0] ? [{ type: stickers[0], x: 0.86, y: 0.12, rotation: 8, scale: 0.9 }] : []),
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.81, fontFamily: 'decorative', fontSize: 38, color: textColor, align: 'center' },
        { id: 't2', text: recipe.subtitleText || 'SEALED WITH LOVE', x: 0.5, y: 0.9, fontFamily: 'ui', fontSize: 13, color: accentColor, align: 'center' },
      ];
      break;
    }

    case 'boarding-pass': {
      innerSpacing = 8;
      overlayStyle = 'boarding-pass';
      slots = [
        { id: 's1', label: 'Window View', x: 0.06, y: 0.16, width: 0.58, height: 0.66, shape: 'rounded', sampleImage: pickImg(imgs, 0) },
      ];
      decorations = [
        { type: 'stamp', x: 0.82, y: 0.28, rotation: -6, scale: 1 },
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText.toUpperCase(), x: 0.81, y: 0.56, fontFamily: 'display', fontSize: 28, color: textColor, align: 'center' },
        { id: 't2', text: recipe.subtitleText || 'SEAT 14A · FIRST CLASS', x: 0.5, y: 0.9, fontFamily: 'ui', fontSize: 14, color: accentColor, align: 'center' },
      ];
      break;
    }

    case 'postcard-airmail': {
      innerSpacing = 10;
      slots = [
        { id: 's1', label: 'Postcard Scene', x: 0.07, y: 0.1, width: 0.86, height: 0.68, shape: 'rect', sampleImage: pickImg(imgs, 0) },
      ];
      decorations = [
        { type: 'stamp', x: 0.86, y: 0.13, rotation: -6, scale: 1 },
        { type: stickers[0] || 'wax-seal', x: 0.12, y: 0.85, rotation: 0, scale: 0.85 },
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.52, y: 0.86, fontFamily: 'decorative', fontSize: 34, color: textColor, align: 'center' },
        ...(recipe.subtitleText
          ? [{ id: 't2', text: recipe.subtitleText, x: 0.52, y: 0.93, fontFamily: 'ui' as const, fontSize: 13, color: accentColor, align: 'center' as const }]
          : []),
      ];
      break;
    }

    case 'minimal-mat': {
      innerSpacing = 16;
      slots = [
        { id: 's1', label: 'Gallery Print', x: 0.13, y: 0.11, width: 0.74, height: 0.66, shape: 'rect', sampleImage: pickImg(imgs, 0) },
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.85, fontFamily: 'display', fontSize: 30, color: textColor, align: 'center' },
        ...(recipe.subtitleText
          ? [{ id: 't2', text: recipe.subtitleText, x: 0.5, y: 0.915, fontFamily: 'ui' as const, fontSize: 13, color: accentColor, align: 'center' as const }]
          : []),
      ];
      break;
    }

    case 'minimal-square': {
      innerSpacing = 14;
      slots = [
        { id: 's1', label: 'Square Print', x: 0.14, y: 0.12, width: 0.72, height: 0.68, shape: 'rect', sampleImage: pickImg(imgs, 0) },
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText.toUpperCase(), x: 0.5, y: 0.89, fontFamily: 'ui', fontSize: 17, color: textColor, align: 'center' },
      ];
      break;
    }

    case 'full-bleed-type': {
      innerSpacing = 0;
      overlayStyle = 'full-bleed';
      slots = [
        { id: 's1', label: 'Full Bleed Photo', x: 0.03, y: 0.03, width: 0.94, height: 0.94, shape: 'rect', sampleImage: pickImg(imgs, 0) },
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.82, fontFamily: 'display', fontSize: 42, color: '#FAF4F0', align: 'center' },
        { id: 't2', text: recipe.subtitleText || 'CUTSCENE ARCHIVE', x: 0.5, y: 0.9, fontFamily: 'ui', fontSize: 14, color: '#EBC9CD', align: 'center' },
      ];
      break;
    }

    case 'split-diptych': {
      innerSpacing = 8;
      slots = [
        { id: 's1', label: 'Left Frame', x: 0.07, y: 0.1, width: 0.41, height: 0.71, shape: 'rect', sampleImage: pickImg(imgs, 0) },
        { id: 's2', label: 'Right Frame', x: 0.52, y: 0.1, width: 0.41, height: 0.71, shape: 'rect', sampleImage: pickImg(imgs, 1) },
      ];
      if (stickers[0]) decorations.push({ type: stickers[0], x: 0.5, y: 0.1, rotation: 0, scale: 0.9 });
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.89, fontFamily: 'display', fontSize: 30, color: textColor, align: 'center' },
      ];
      break;
    }

    case 'letter-and-photo': {
      innerSpacing = 9;
      slots = [
        { id: 's1', label: 'Left Snapshot', x: 0.07, y: 0.12, width: 0.42, height: 0.66, rotation: -2, shape: 'torn', sampleImage: pickImg(imgs, 0) },
        { id: 's2', label: 'Right Detail', x: 0.54, y: 0.52, width: 0.37, height: 0.32, rotation: 2.5, shape: 'rect', sampleImage: pickImg(imgs, 1) },
      ];
      decorations = [
        { type: stickers[0] || 'wax-seal', x: 0.86, y: 0.14, rotation: 0, scale: 0.9 },
        { type: 'tape', x: 0.28, y: 0.11, rotation: -8, scale: 1 },
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.72, y: 0.26, fontFamily: 'decorative', fontSize: 32, color: textColor, align: 'center' },
        { id: 't2', text: recipe.subtitleText || 'handwritten memory', x: 0.72, y: 0.38, fontFamily: 'ui', fontSize: 13, color: accentColor, align: 'center' },
      ];
      break;
    }

    case 'diagonal-staircase': {
      innerSpacing = 8;
      slots = [
        { id: 's1', label: 'Step 01', x: 0.08, y: 0.07, width: 0.46, height: 0.29, rotation: -3, shape: 'rounded', sampleImage: pickImg(imgs, 0) },
        { id: 's2', label: 'Step 02', x: 0.27, y: 0.33, width: 0.46, height: 0.29, rotation: 2, shape: 'rounded', sampleImage: pickImg(imgs, 1) },
        { id: 's3', label: 'Step 03', x: 0.46, y: 0.58, width: 0.46, height: 0.29, rotation: -2, shape: 'rounded', sampleImage: pickImg(imgs, 2) },
      ];
      decorations = [
        { type: stickers[0] || 'starlight', x: 0.84, y: 0.14, rotation: 8, scale: 0.9 },
        { type: stickers[1] || 'tape', x: 0.16, y: 0.74, rotation: -12, scale: 0.95 },
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.93, fontFamily: 'decorative', fontSize: 36, color: textColor, align: 'center' },
      ];
      break;
    }

    case 'scrapbook-overlap': {
      innerSpacing = 10;
      slots = [
        { id: 's1', label: 'Main Cutout', x: 0.08, y: 0.1, width: 0.56, height: 0.5, rotation: -3, shape: 'rect', sampleImage: pickImg(imgs, 0) },
        { id: 's2', label: 'Detail Cutout', x: 0.44, y: 0.34, width: 0.48, height: 0.36, rotation: 4, shape: 'rect', sampleImage: pickImg(imgs, 1) },
        { id: 's3', label: 'Candid Note', x: 0.12, y: 0.59, width: 0.44, height: 0.26, rotation: -2, shape: 'torn', sampleImage: pickImg(imgs, 2) },
      ];
      decorations = [
        { type: 'tape', x: 0.32, y: 0.09, rotation: -10, scale: 1 },
        { type: stickers[0] || 'bow', x: 0.84, y: 0.12, rotation: 8, scale: 1 },
        { type: stickers[1] || 'flower', x: 0.78, y: 0.78, rotation: -6, scale: 0.95 },
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.91, fontFamily: 'decorative', fontSize: 36, color: textColor, align: 'center' },
      ];
      break;
    }

    case 'moodboard-bento-5': {
      innerSpacing = 8;
      slots = [
        { id: 's1', label: 'Hero Frame', x: 0.07, y: 0.07, width: 0.54, height: 0.5, shape: 'rounded', sampleImage: pickImg(imgs, 0) },
        { id: 's2', label: 'Detail Top', x: 0.64, y: 0.07, width: 0.29, height: 0.24, shape: 'rounded', sampleImage: pickImg(imgs, 1) },
        { id: 's3', label: 'Detail Mid', x: 0.64, y: 0.33, width: 0.29, height: 0.24, shape: 'rounded', sampleImage: pickImg(imgs, 2) },
        { id: 's4', label: 'Bottom Left', x: 0.07, y: 0.6, width: 0.41, height: 0.26, shape: 'rounded', sampleImage: pickImg(imgs, 3) },
        { id: 's5', label: 'Bottom Right', x: 0.52, y: 0.6, width: 0.41, height: 0.26, shape: 'rounded', sampleImage: pickImg(imgs, 4) },
      ];
      decorations = stickers[0] ? [{ type: stickers[0], x: 0.88, y: 0.92, rotation: 6, scale: 0.85 }] : [];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.46, y: 0.925, fontFamily: 'display', fontSize: 30, color: textColor, align: 'center' },
      ];
      break;
    }

    case 'moodboard-triptych': {
      innerSpacing = 10;
      slots = [
        { id: 's1', label: 'Tall Feature', x: 0.08, y: 0.09, width: 0.48, height: 0.74, shape: 'rect', sampleImage: pickImg(imgs, 0) },
        { id: 's2', label: 'Upper Accent', x: 0.59, y: 0.09, width: 0.33, height: 0.35, shape: 'rect', sampleImage: pickImg(imgs, 1) },
        { id: 's3', label: 'Lower Accent', x: 0.59, y: 0.48, width: 0.33, height: 0.35, shape: 'rect', sampleImage: pickImg(imgs, 2) },
      ];
      decorations = stickers[0] ? [{ type: stickers[0], x: 0.14, y: 0.07, rotation: -8, scale: 0.9 }] : [];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.91, fontFamily: 'decorative', fontSize: 36, color: textColor, align: 'center' },
      ];
      break;
    }

    case 'grid-square-4': {
      innerSpacing = 10;
      slots = [
        { id: 's1', label: 'Top Left', x: 0.08, y: 0.08, width: 0.4, height: 0.37, shape: 'rect', sampleImage: pickImg(imgs, 0) },
        { id: 's2', label: 'Top Right', x: 0.52, y: 0.08, width: 0.4, height: 0.37, shape: 'rect', sampleImage: pickImg(imgs, 1) },
        { id: 's3', label: 'Bottom Left', x: 0.08, y: 0.49, width: 0.4, height: 0.37, shape: 'rect', sampleImage: pickImg(imgs, 2) },
        { id: 's4', label: 'Bottom Right', x: 0.52, y: 0.49, width: 0.4, height: 0.37, shape: 'rect', sampleImage: pickImg(imgs, 3) },
      ];
      if (stickers[0]) decorations.push({ type: stickers[0], x: 0.89, y: 0.08, rotation: 8, scale: 0.9 });
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.925, fontFamily: 'decorative', fontSize: 34, color: textColor, align: 'center' },
      ];
      break;
    }

    case 'camera-roll-6': {
      innerSpacing = 7;
      slots = [
        { id: 's1', label: 'Roll 01', x: 0.07, y: 0.13, width: 0.41, height: 0.23, rotation: -2, shape: 'rect', sampleImage: pickImg(imgs, 0) },
        { id: 's2', label: 'Roll 02', x: 0.52, y: 0.12, width: 0.41, height: 0.23, rotation: 2.5, shape: 'rect', sampleImage: pickImg(imgs, 1) },
        { id: 's3', label: 'Roll 03', x: 0.07, y: 0.39, width: 0.41, height: 0.23, rotation: 1.5, shape: 'rect', sampleImage: pickImg(imgs, 2) },
        { id: 's4', label: 'Roll 04', x: 0.52, y: 0.38, width: 0.41, height: 0.23, rotation: -2, shape: 'rect', sampleImage: pickImg(imgs, 3) },
        { id: 's5', label: 'Roll 05', x: 0.07, y: 0.65, width: 0.41, height: 0.23, rotation: -1.5, shape: 'rect', sampleImage: pickImg(imgs, 4) },
        { id: 's6', label: 'Roll 06', x: 0.52, y: 0.65, width: 0.41, height: 0.23, rotation: 2, shape: 'rect', sampleImage: pickImg(imgs, 5) },
      ];
      if (stickers[0]) decorations.push({ type: stickers[0], x: 0.88, y: 0.08, rotation: 8, scale: 0.85 });
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.075, fontFamily: 'display', fontSize: 32, color: textColor, align: 'center' },
        { id: 't2', text: recipe.subtitleText || 'CAMERA ROLL LATELY', x: 0.5, y: 0.935, fontFamily: 'ui', fontSize: 14, color: accentColor, align: 'center' },
      ];
      break;
    }

    case 'editorial-grid-6': {
      innerSpacing = 6;
      slots = [
        { id: 's1', label: 'Shot 01', x: 0.07, y: 0.13, width: 0.27, height: 0.34, shape: 'rect', sampleImage: pickImg(imgs, 0) },
        { id: 's2', label: 'Shot 02', x: 0.365, y: 0.13, width: 0.27, height: 0.34, shape: 'rect', sampleImage: pickImg(imgs, 1) },
        { id: 's3', label: 'Shot 03', x: 0.66, y: 0.13, width: 0.27, height: 0.34, shape: 'rect', sampleImage: pickImg(imgs, 2) },
        { id: 's4', label: 'Shot 04', x: 0.07, y: 0.5, width: 0.27, height: 0.34, shape: 'rect', sampleImage: pickImg(imgs, 3) },
        { id: 's5', label: 'Shot 05', x: 0.365, y: 0.5, width: 0.27, height: 0.34, shape: 'rect', sampleImage: pickImg(imgs, 4) },
        { id: 's6', label: 'Shot 06', x: 0.66, y: 0.5, width: 0.27, height: 0.34, shape: 'rect', sampleImage: pickImg(imgs, 5) },
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText.toUpperCase(), x: 0.5, y: 0.07, fontFamily: 'ui', fontSize: 18, color: textColor, align: 'center' },
        { id: 't2', text: recipe.subtitleText || 'six frames in sequence', x: 0.5, y: 0.91, fontFamily: 'decorative', fontSize: 30, color: accentColor, align: 'center' },
      ];
      break;
    }

    case 'memory-wall-8': {
      innerSpacing = 6;
      const rotations = [-3, 2, -1.5, 3, 2.5, -2.5, 1.5, -2];
      slots = Array.from({ length: 8 }).map((_, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        return {
          id: `s${i + 1}`,
          label: `Memory ${i + 1}`,
          x: col === 0 ? 0.08 : 0.52,
          y: 0.11 + row * 0.195,
          width: 0.4,
          height: 0.17,
          rotation: rotations[i],
          shape: 'rect' as const,
          sampleImage: pickImg(imgs, i),
        };
      });
      if (stickers[0]) decorations.push({ type: stickers[0], x: 0.12, y: 0.07, rotation: -8, scale: 0.85 });
      if (stickers[1]) decorations.push({ type: stickers[1], x: 0.88, y: 0.92, rotation: 8, scale: 0.85 });
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.06, fontFamily: 'decorative', fontSize: 34, color: textColor, align: 'center' },
        { id: 't2', text: recipe.subtitleText || '8-PHOTO MEMORY WALL', x: 0.5, y: 0.94, fontFamily: 'ui', fontSize: 13, color: accentColor, align: 'center' },
      ];
      break;
    }

    case 'scrapbook-wall-9': {
      innerSpacing = 5;
      slots = Array.from({ length: 9 }).map((_, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        return {
          id: `s${i + 1}`,
          label: `Snap ${i + 1}`,
          x: 0.06 + col * 0.305,
          y: 0.13 + row * 0.245,
          width: 0.27,
          height: 0.215,
          rotation: (i % 2 === 0 ? -1.5 : 1.5),
          shape: i === 4 ? 'rounded' : 'rect',
          sampleImage: pickImg(imgs, i),
        };
      });
      if (stickers[0]) decorations.push({ type: stickers[0], x: 0.89, y: 0.07, rotation: 10, scale: 0.85 });
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.07, fontFamily: 'display', fontSize: 32, color: textColor, align: 'center' },
        { id: 't2', text: recipe.subtitleText || 'NINE LITTLE MOMENTS', x: 0.5, y: 0.92, fontFamily: 'ui', fontSize: 13, color: accentColor, align: 'center' },
      ];
      break;
    }

    case 'camera-dump-12': {
      innerSpacing = 4;
      slots = Array.from({ length: 12 }).map((_, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        return {
          id: `s${i + 1}`,
          label: `Dump ${i + 1}`,
          x: 0.06 + col * 0.305,
          y: 0.12 + row * 0.192,
          width: 0.27,
          height: 0.168,
          rotation: (i % 3 === 1 ? 1.5 : -1.2),
          shape: 'rect' as const,
          sampleImage: pickImg(imgs, i),
        };
      });
      if (stickers[0]) decorations.push({ type: stickers[0], x: 0.12, y: 0.065, rotation: -6, scale: 0.8 });
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.065, fontFamily: 'decorative', fontSize: 34, color: textColor, align: 'center' },
        { id: 't2', text: recipe.subtitleText || '12-SHOT CAMERA ROLL', x: 0.5, y: 0.935, fontFamily: 'ui', fontSize: 13, color: accentColor, align: 'center' },
      ];
      break;
    }

    case 'story-frosted': {
      innerSpacing = 6;
      overlayStyle = 'frosted-caption';
      slots = [
        { id: 's1', label: 'Story Photo', x: 0.06, y: 0.06, width: 0.88, height: 0.72, shape: 'rounded', sampleImage: pickImg(imgs, 0) },
      ];
      if (stickers[0]) decorations.push({ type: stickers[0], x: 0.84, y: 0.08, rotation: 8, scale: 0.95 });
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.85, fontFamily: 'decorative', fontSize: 36, color: textColor, align: 'center' },
        ...(recipe.subtitleText
          ? [{ id: 't2', text: recipe.subtitleText, x: 0.5, y: 0.915, fontFamily: 'ui' as const, fontSize: 15, color: accentColor, align: 'center' as const }]
          : []),
      ];
      break;
    }

    case 'music-vinyl': {
      innerSpacing = 10;
      overlayStyle = 'music-player';
      slots = [
        { id: 's1', label: 'Vinyl Sleeve Cover', x: 0.16, y: 0.09, width: 0.68, height: 0.55, shape: 'circle', sampleImage: pickImg(imgs, 0) },
      ];
      decorations = [{ type: stickers[0] || 'music-note', x: 0.85, y: 0.11, rotation: 8, scale: 1 }];
      textPlaceholders = [
        { id: 't1', text: recipe.musicMeta?.songTitle || recipe.titleText, x: 0.5, y: 0.72, fontFamily: 'display', fontSize: 34, color: textColor, align: 'center' },
        { id: 't2', text: recipe.musicMeta?.artist || recipe.subtitleText || 'SOUNDTRACK CARD', x: 0.5, y: 0.785, fontFamily: 'ui', fontSize: 16, color: accentColor, align: 'center' },
      ];
      break;
    }

    case 'music-player': {
      innerSpacing = 10;
      overlayStyle = 'music-player';
      slots = [
        { id: 's1', label: 'Album Moment', x: 0.11, y: 0.08, width: 0.78, height: 0.58, shape: 'rounded', sampleImage: pickImg(imgs, 0) },
      ];
      decorations = [{ type: stickers[0] || 'starlight', x: 0.14, y: 0.11, rotation: 0, scale: 0.85 }];
      textPlaceholders = [
        { id: 't1', text: recipe.musicMeta?.songTitle || recipe.titleText, x: 0.5, y: 0.73, fontFamily: 'display', fontSize: 34, color: textColor, align: 'center' },
        { id: 't2', text: recipe.musicMeta?.artist || recipe.subtitleText || 'NOW PLAYING', x: 0.5, y: 0.79, fontFamily: 'ui', fontSize: 16, color: accentColor, align: 'center' },
      ];
      break;
    }

    case 'floral-wreath': {
      innerSpacing = 12;
      overlayStyle = 'floral-border';
      slots = [
        { id: 's1', label: 'Botanical Frame', x: 0.12, y: 0.11, width: 0.76, height: 0.68, shape: 'rounded', sampleImage: pickImg(imgs, 0) },
      ];
      decorations = [
        { type: 'flower', x: 0.11, y: 0.1, rotation: -12, scale: 1 },
        { type: stickers[0] || 'flower', x: 0.88, y: 0.78, rotation: 10, scale: 1 },
      ];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.87, fontFamily: 'decorative', fontSize: 38, color: textColor, align: 'center' },
        ...(recipe.subtitleText
          ? [{ id: 't2', text: recipe.subtitleText, x: 0.5, y: 0.93, fontFamily: 'ui' as const, fontSize: 14, color: accentColor, align: 'center' as const }]
          : []),
      ];
      break;
    }
  }

  return {
    id: recipe.id,
    name: recipe.name,
    previewImage: pickImg(imgs, 0),
    categories: [recipe.primaryCategory, ...(recipe.secondaryCategories || [])],
    subMood: recipe.subMood,
    feelingTheme: recipe.feelingTheme,
    featuredCaption: recipe.featuredCaption || recipe.titleText,
    tags: recipe.tags,
    layoutType: dims.layoutType,
    decorativeStyle: recipe.decorativeStyle,
    description: recipe.description,
    photoSlotsCount: slots.length,
    canvasDimensions: {
      width: dims.width,
      height: dims.height,
      aspectClass: dims.aspectClass,
    },
    slots,
    background: {
      color: bgColor,
      pattern,
      borderColor,
      borderWidth: 2,
      innerSpacing,
    },
    decorations,
    textPlaceholders,
    cameraEffect,
    overlayStyle,
    musicMeta: recipe.musicMeta,
    trending: Boolean(recipe.trending),
    recentlyAdded: Boolean(recipe.recentlyAdded ?? indexSeed % 7 === 0),
    popularity: recipe.popularity ?? 85 + (indexSeed % 14),
    savedCount: 380 + ((indexSeed * 79) % 1900),
    createdAt: '2026-12-02',
  };
}
