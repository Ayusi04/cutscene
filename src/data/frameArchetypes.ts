import {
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
  { id: 'tape-pink', label: 'Blush Washi' },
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
  { hex: '#EBC9CD', label: 'Blush Pink' },
  { hex: '#E8D7C9', label: 'Champagne' },
  { hex: '#C58D98', label: 'Dusty Rose' },
  { hex: '#261B1D', label: 'Espresso' },
];

export const FRAME_CATEGORY_LIST: FrameCategoryMeta[] = [
  {
    id: 'Birthday & Celebration',
    title: 'Birthday & Celebration',
    subtitle: 'Candlelit cakes, ribbon Polaroids & party photo dumps.',
    coverImage: SCENE_IMAGES.birthdayCake,
    accentHex: '#EBC9CD',
    group: 'Celebrations & Style',
  },
  {
    id: 'Korean Aesthetic',
    title: 'Korean Aesthetic',
    subtitle: 'Seoul cafe minimalism, matcha tones & clean diary cards.',
    coverImage: SCENE_IMAGES.koreanCafe,
    accentHex: '#C9D5C2',
    group: 'Aesthetics & Moods',
  },
  {
    id: 'Vintage & Retro',
    title: 'Vintage & Retro',
    subtitle: 'Archival paper grain, brass tones & 70s editorial mats.',
    coverImage: SCENE_IMAGES.collageDesk,
    accentHex: '#E8D7C9',
    group: 'Aesthetics & Moods',
  },
  {
    id: 'Pinterest Girl',
    title: 'Pinterest Girl',
    subtitle: 'Curated moodboards, clean morning light & effortless chic.',
    coverImage: SCENE_IMAGES.heroParis,
    accentHex: '#EBC9CD',
    group: 'Aesthetics & Moods',
  },
  {
    id: 'Ethnic & Traditional',
    title: 'Ethnic & Traditional',
    subtitle: 'Diwali diyas, Puja pandals, mehendi & heirloom mats.',
    coverImage: SCENE_IMAGES.ethnicSaree,
    accentHex: '#C58D98',
    group: 'Celebrations & Style',
  },
  {
    id: 'Saree & Ethnic Looks',
    title: 'Saree & Ethnic Looks',
    subtitle: 'Draped silk, jhumkas, bangles & festive portrait plates.',
    coverImage: SCENE_IMAGES.ethnicSaree,
    accentHex: '#572632',
    group: 'Celebrations & Style',
  },
  {
    id: 'Travel Diaries',
    title: 'Travel Diaries',
    subtitle: 'Airmail postcards, train windows & stamped keepsakes.',
    coverImage: SCENE_IMAGES.amalfiTravel,
    accentHex: '#E8D7C9',
    group: 'Celebrations & Style',
  },
  {
    id: 'Beach & Summer',
    title: 'Beach & Summer',
    subtitle: 'Seashell corners, salt air waves & sunlit coastal film.',
    coverImage: SCENE_IMAGES.beachSunset,
    accentHex: '#F2E6B9',
    group: 'Celebrations & Style',
  },
  {
    id: 'Cafe & Coffee Dates',
    title: 'Cafe & Coffee Dates',
    subtitle: 'Latte mornings, ceramic cups & quiet bakery tables.',
    coverImage: SCENE_IMAGES.koreanCafe,
    accentHex: '#E8D7C9',
    group: 'Aesthetics & Moods',
  },
  {
    id: 'Soft Girl Aesthetic',
    title: 'Soft Girl Aesthetic',
    subtitle: 'Pastel gingham, blush clouds & gentle handwritten notes.',
    coverImage: SCENE_IMAGES.coquetteTea,
    accentHex: '#EBC9CD',
    group: 'Aesthetics & Moods',
  },
  {
    id: 'Dark Academia',
    title: 'Dark Academia',
    subtitle: 'Library parchment, fountain ink & espresso folio rules.',
    coverImage: SCENE_IMAGES.darkAcademia,
    accentHex: '#572632',
    group: 'Aesthetics & Moods',
  },
  {
    id: 'Coquette & Bows',
    title: 'Coquette & Bows',
    subtitle: 'Satin ribbons, pearl vanity trays & porcelain borders.',
    coverImage: SCENE_IMAGES.mirrorCoquette,
    accentHex: '#EBC9CD',
    group: 'Aesthetics & Moods',
  },
  {
    id: 'Film Photography',
    title: 'Film Photography',
    subtitle: '35mm sprockets, Kodak margins & warm light-leak strips.',
    coverImage: SCENE_IMAGES.travelMountain,
    accentHex: '#261B1D',
    group: 'Formats & Storytelling',
  },
  {
    id: 'Polaroid Collection',
    title: 'Polaroid Collection',
    subtitle: 'Classic wide-chin instant prints, tilted duos & tape pins.',
    coverImage: SCENE_IMAGES.friendsPolaroid,
    accentHex: '#FAF4F0',
    group: 'Formats & Storytelling',
  },
  {
    id: 'Scrapbook Frames',
    title: 'Scrapbook Frames',
    subtitle: 'Torn edges, kraft tape, pressed flora & layered memories.',
    coverImage: SCENE_IMAGES.collageDesk,
    accentHex: '#E8D7C9',
    group: 'Formats & Storytelling',
  },
  {
    id: 'Magazine Covers',
    title: 'Magazine Covers',
    subtitle: 'Editorial mastheads, coverlines & collector issue plates.',
    coverImage: SCENE_IMAGES.heroParis,
    accentHex: '#572632',
    group: 'Formats & Storytelling',
  },
  {
    id: 'Minimal & Clean',
    title: 'Minimal & Clean',
    subtitle: 'Wide museum mats, whisper-thin rules & serene whitespace.',
    coverImage: SCENE_IMAGES.minimalArch,
    accentHex: '#E8D7C9',
    group: 'Aesthetics & Moods',
  },
  {
    id: 'Y2K Aesthetic',
    title: 'Y2K Aesthetic',
    subtitle: '2004 digicam flash, checker borders & camcorder stamps.',
    coverImage: SCENE_IMAGES.y2kFlash,
    accentHex: '#EBC9CD',
    group: 'Aesthetics & Moods',
  },
  {
    id: 'Dreamy & Romantic',
    title: 'Dreamy & Romantic',
    subtitle: 'Wax seals, soft floral washes & timeless love letters.',
    coverImage: SCENE_IMAGES.flowerGarden,
    accentHex: '#C58D98',
    group: 'Aesthetics & Moods',
  },
  {
    id: 'Best Friends',
    title: 'Best Friends',
    subtitle: 'Picnic blankets, midnight flash & shared photo dumps.',
    coverImage: SCENE_IMAGES.friendsPolaroid,
    accentHex: '#EBC9CD',
    group: 'Celebrations & Style',
  },
  {
    id: 'Couple Memories',
    title: 'Couple Memories',
    subtitle: 'Date nights, golden walks & keepsake anniversary diptychs.',
    coverImage: SCENE_IMAGES.coupleGolden,
    accentHex: '#C58D98',
    group: 'Celebrations & Style',
  },
  {
    id: 'Mirror Selfies',
    title: 'Mirror Selfies',
    subtitle: 'Arched vanity mirrors, fit-check mats & soft sticker frames.',
    coverImage: SCENE_IMAGES.mirrorCoquette,
    accentHex: '#EBC9CD',
    group: 'Celebrations & Style',
  },
  {
    id: 'College Diaries',
    title: 'College Diaries',
    subtitle: 'Campus quads, library notebooks & semester contact rolls.',
    coverImage: SCENE_IMAGES.specialGraduation,
    accentHex: '#572632',
    group: 'Celebrations & Style',
  },
  {
    id: 'Sunset & Golden Hour',
    title: 'Sunset & Golden Hour',
    subtitle: 'Amber glow margins, warm horizon cards & dusk poetry.',
    coverImage: SCENE_IMAGES.beachSunset,
    accentHex: '#F2E6B9',
    group: 'Aesthetics & Moods',
  },
  {
    id: 'Flower & Nature',
    title: 'Flower & Nature',
    subtitle: 'Pressed wildflower borders, garden light & botanical prints.',
    coverImage: SCENE_IMAGES.flowerGarden,
    accentHex: '#C9D5C2',
    group: 'Aesthetics & Moods',
  },
  {
    id: 'Instagram Story Frames',
    title: 'Instagram Story Frames',
    subtitle: '9:16 vertical stories, frosted overlays & multi-shot strips.',
    coverImage: SCENE_IMAGES.amalfiTravel,
    accentHex: '#EBC9CD',
    group: 'Formats & Storytelling',
  },
  {
    id: 'Moodboard Frames',
    title: 'Moodboard Frames',
    subtitle: 'Bento grids, 5-photo inspirations & aesthetic palette boards.',
    coverImage: SCENE_IMAGES.coquetteTea,
    accentHex: '#E8D7C9',
    group: 'Formats & Storytelling',
  },
  {
    id: 'Collage Layouts',
    title: 'Collage Layouts',
    subtitle: 'Multi-slot grids, overlapping cutouts & weekend photo dumps.',
    coverImage: SCENE_IMAGES.collageDesk,
    accentHex: '#C58D98',
    group: 'Formats & Storytelling',
  },
  {
    id: 'Music-inspired Frames',
    title: 'Music-inspired Frames',
    subtitle: 'Vinyl turntables, frosted lyric players & trackbar keepsakes.',
    coverImage: SCENE_IMAGES.vinylTurntable,
    accentHex: '#572632',
    group: 'Formats & Storytelling',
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
    id: 'coquette-silk',
    label: 'Coquette & Silk Ribbons',
    description: 'Bows, mirror selfies & soft pastel journals',
    categories: ['Coquette & Bows', 'Mirror Selfies', 'Soft Girl Aesthetic'],
    coverImage: SCENE_IMAGES.mirrorCoquette,
  },
  {
    id: 'seoul-cafe',
    label: 'Seoul Cafe & Matcha',
    description: 'Clean Korean diary layouts & coffee date cards',
    categories: ['Korean Aesthetic', 'Cafe & Coffee Dates', 'Minimal & Clean'],
    coverImage: SCENE_IMAGES.koreanCafe,
  },
  {
    id: 'analog-film',
    label: '35mm Film & Digicam',
    description: 'Sprocket strips, quartz stamps & Y2K flash',
    categories: ['Film Photography', 'Y2K Aesthetic', 'Polaroid Collection'],
    coverImage: SCENE_IMAGES.travelMountain,
  },
  {
    id: 'desi-festive',
    label: 'Saree & Desi Festive',
    description: 'Heirloom saree frames, jhumkas & celebration spreads',
    categories: ['Saree & Ethnic Looks', 'Ethnic & Traditional', 'Birthday & Celebration'],
    coverImage: SCENE_IMAGES.ethnicSaree,
  },
  {
    id: 'golden-coastal',
    label: 'Golden Hour & Postcards',
    description: 'Beach sunsets, pressed wildflowers & airmail memories',
    categories: ['Beach & Summer', 'Sunset & Golden Hour', 'Travel Diaries'],
    coverImage: SCENE_IMAGES.beachSunset,
  },
  {
    id: 'vinyl-stories',
    label: 'Vinyl & Story Moodboards',
    description: 'Song-card frames, 9:16 IG stories & collage grids',
    categories: ['Music-inspired Frames', 'Instagram Story Frames', 'Moodboard Frames'],
    coverImage: SCENE_IMAGES.vinylTurntable,
  },
];

export type ArchetypeKey =
  | 'polaroid-classic'
  | 'polaroid-duo'
  | 'polaroid-triple'
  | 'torn-portrait'
  | 'torn-duo'
  | 'film-strip-3'
  | 'film-contact-4'
  | 'film-leica-2'
  | 'camcorder-rec'
  | 'digicam-quartz'
  | 'magazine-cover'
  | 'editorial-arch'
  | 'minimal-mat'
  | 'minimal-square'
  | 'scrapbook-overlap'
  | 'moodboard-bento-5'
  | 'moodboard-triptych'
  | 'grid-square-4'
  | 'story-frosted'
  | 'music-vinyl'
  | 'music-player'
  | 'postcard-airmail'
  | 'floral-wreath';

export interface FrameBlueprintRecipe {
  id: string;
  name: string;
  archetype: ArchetypeKey;
  primaryCategory: FrameCategoryId;
  secondaryCategories?: FrameCategoryId[];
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
  'film-contact-4': { width: 900, height: 1200, aspectClass: 'aspect-[3/4]', layoutType: 'film-strip' },
  'film-leica-2': { width: 1000, height: 750, aspectClass: 'aspect-[4/3]', layoutType: 'film-strip' },
  'camcorder-rec': { width: 1000, height: 750, aspectClass: 'aspect-[4/3]', layoutType: 'camera-viewfinder' },
  'digicam-quartz': { width: 900, height: 1125, aspectClass: 'aspect-[4/5]', layoutType: 'camera-viewfinder' },
  'magazine-cover': { width: 900, height: 1200, aspectClass: 'aspect-[3/4]', layoutType: 'magazine' },
  'editorial-arch': { width: 840, height: 1260, aspectClass: 'aspect-[2/3]', layoutType: 'editorial' },
  'minimal-mat': { width: 1000, height: 800, aspectClass: 'aspect-[5/4]', layoutType: 'minimal' },
  'minimal-square': { width: 1000, height: 1000, aspectClass: 'aspect-square', layoutType: 'minimal' },
  'scrapbook-overlap': { width: 900, height: 1200, aspectClass: 'aspect-[3/4]', layoutType: 'scrapbook' },
  'moodboard-bento-5': { width: 900, height: 1200, aspectClass: 'aspect-[3/4]', layoutType: 'moodboard' },
  'moodboard-triptych': { width: 900, height: 1125, aspectClass: 'aspect-[4/5]', layoutType: 'moodboard' },
  'grid-square-4': { width: 1000, height: 1000, aspectClass: 'aspect-square', layoutType: 'grid' },
  'story-frosted': { width: 720, height: 1280, aspectClass: 'aspect-[9/16]', layoutType: 'story' },
  'music-vinyl': { width: 900, height: 1125, aspectClass: 'aspect-[4/5]', layoutType: 'music-card' },
  'music-player': { width: 900, height: 1200, aspectClass: 'aspect-[3/4]', layoutType: 'music-card' },
  'postcard-airmail': { width: 1000, height: 750, aspectClass: 'aspect-[4/3]', layoutType: 'postcard' },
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
    recipe.archetype === 'camcorder-rec';

  const bgColor = recipe.bgColor || (isDarkDefault ? '#261B1D' : '#FAF4F0');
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
  let innerSpacing = 12;

  switch (recipe.archetype) {
    case 'polaroid-classic': {
      innerSpacing = 10;
      slots = [
        {
          id: 's1',
          label: 'Polaroid Shot',
          x: 0.1,
          y: 0.08,
          width: 0.8,
          height: 0.68,
          shape: 'rect',
          sampleImage: pickImg(imgs, 0),
        },
      ];
      if (stickers[0]) decorations.push({ type: stickers[0], x: 0.85, y: 0.08, rotation: 10, scale: 1 });
      if (stickers[1]) decorations.push({ type: stickers[1], x: 0.14, y: 0.84, rotation: -8, scale: 0.9 });
      textPlaceholders = [
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.84, fontFamily: 'decorative', fontSize: 42, color: textColor, align: 'center' },
        ...(recipe.subtitleText
          ? [{ id: 't2', text: recipe.subtitleText, x: 0.5, y: 0.91, fontFamily: 'ui' as const, fontSize: 15, color: accentColor, align: 'center' as const }]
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
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.87, fontFamily: 'decorative', fontSize: 40, color: textColor, align: 'center' },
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
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.91, fontFamily: 'decorative', fontSize: 38, color: textColor, align: 'center' },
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

    case 'magazine-cover': {
      innerSpacing = 6;
      overlayStyle = 'editorial-stripe';
      slots = [
        { id: 's1', label: 'Cover Portrait', x: 0.08, y: 0.17, width: 0.84, height: 0.68, shape: 'rect', sampleImage: pickImg(imgs, 0) },
      ];
      decorations = stickers[0] ? [{ type: stickers[0], x: 0.86, y: 0.21, rotation: 8, scale: 0.85 }] : [];
      textPlaceholders = [
        { id: 't1', text: recipe.titleText.toUpperCase(), x: 0.5, y: 0.09, fontFamily: 'display', fontSize: 48, color: accentColor, align: 'center' },
        { id: 't2', text: recipe.subtitleText || 'THE ARCHIVE ISSUE · VOL. 09', x: 0.5, y: 0.915, fontFamily: 'decorative', fontSize: 28, color: textColor, align: 'center' },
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
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.87, fontFamily: 'decorative', fontSize: 38, color: textColor, align: 'center' },
        ...(recipe.subtitleText
          ? [{ id: 't2', text: recipe.subtitleText, x: 0.5, y: 0.93, fontFamily: 'ui' as const, fontSize: 14, color: accentColor, align: 'center' as const }]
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
        { id: 't1', text: recipe.titleText, x: 0.5, y: 0.91, fontFamily: 'decorative', fontSize: 38, color: textColor, align: 'center' },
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
        { id: 't1', text: recipe.titleText, x: 0.45, y: 0.925, fontFamily: 'display', fontSize: 30, color: textColor, align: 'center' },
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
        { id: 't2', text: recipe.musicMeta?.artist || recipe.subtitleText || 'INDIE VINYL MIX', x: 0.5, y: 0.785, fontFamily: 'ui', fontSize: 16, color: accentColor, align: 'center' },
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
      borderWidth: isDarkDefault ? 2 : 2,
      innerSpacing,
    },
    decorations,
    textPlaceholders,
    cameraEffect,
    overlayStyle,
    musicMeta: recipe.musicMeta,
    trending: Boolean(recipe.trending),
    popularity: recipe.popularity ?? 85 + (indexSeed % 14),
    savedCount: 420 + ((indexSeed * 73) % 1400),
    createdAt: '2026-12-01',
  };
}
