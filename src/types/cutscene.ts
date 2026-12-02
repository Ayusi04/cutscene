export type NavPage =
  | 'home'
  | 'discover'
  | 'create'
  | 'frame-lab'
  | 'scene-assistant'
  | 'my-studio'
  | 'profile';

export type AestheticCategory =
  | 'All'
  | 'Coquette'
  | 'Vintage'
  | 'Y2K'
  | 'Dark Academia'
  | 'Dreamy'
  | 'Film Photography'
  | 'Soft Girl'
  | 'Minimal'
  | 'Travel Diaries'
  | 'Editorial';

export type DiscoverAesthetic =
  | 'Coquette'
  | 'Soft Girl'
  | 'Vintage'
  | 'Y2K'
  | 'Dark Academia'
  | 'Dreamy'
  | 'Minimal'
  | 'Editorial'
  | 'Scrapbook'
  | 'Film Photography'
  | 'Grunge'
  | 'Floral'
  | 'Retro'
  | 'Pinterest Core';

export type OccasionGroupId =
  | 'birthday'
  | 'ethnic'
  | 'travel'
  | 'friends'
  | 'love'
  | 'special';

export interface OccasionGroup {
  id: OccasionGroupId;
  label: string;
  shortLabel: string;
  subtitle: string;
  coverImage: string;
  subOccasions: string[];
}

export type FrameLayoutType =
  | 'polaroid'
  | 'film-strip'
  | 'scrapbook'
  | 'magazine'
  | 'collage'
  | 'postcard'
  | 'minimal'
  | 'editorial'
  | 'grid';

export type FrameBackgroundPattern =
  | 'solid'
  | 'gingham-rose'
  | 'gingham-sage'
  | 'paper-grain'
  | 'film-dark'
  | 'kraft'
  | 'floral-wash'
  | 'checker-y2k';

export interface FrameSlotSpec {
  id: string;
  label: string;
  /** Normalized 0..1 coordinates relative to canvas dimensions */
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  sampleImage?: string;
}

export interface FrameDecorationSpec {
  type: StickerId | 'tape' | 'floral-corner' | 'sparkles';
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  rotation?: number;
  scale?: number;
}

export interface FrameTextPlaceholder {
  id: string;
  text: string;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  fontFamily: 'display' | 'decorative' | 'body' | 'ui';
  fontSize: number; // px relative to canvas width
  color: string;
  align?: 'left' | 'center' | 'right';
}

export type EditorialCollectionId =
  | 'Pinterest Dreams'
  | 'Birthday Diaries'
  | 'Ethnic Elegance'
  | 'Travel Stories'
  | 'Soft Romance'
  | 'Vintage Memories'
  | 'Best Friends Forever'
  | 'Film Aesthetic'
  | 'Minimal Moments'
  | 'Dreamy Days';

export interface EditorialCollectionMeta {
  id: EditorialCollectionId;
  title: string;
  description: string;
  coverImage: string;
  accentHex: string;
}

export interface DiscoverFrameTemplate {
  id: string;
  name: string;
  previewImage: string;
  collectionCategories: EditorialCollectionId[];
  occasionGroup: OccasionGroupId;
  occasionTags: string[];
  aestheticTags: DiscoverAesthetic[];
  layoutType: FrameLayoutType;
  decorativeStyle: string;
  description: string;
  photoSlotsCount: number;
  canvasDimensions: {
    width: number;
    height: number;
    aspectClass: string;
  };
  slots: FrameSlotSpec[];
  background: {
    color: string;
    pattern: FrameBackgroundPattern;
    borderColor: string;
    borderWidth: number;
    innerSpacing: number;
  };
  decorations: FrameDecorationSpec[];
  textPlaceholders: FrameTextPlaceholder[];
  popularity: number;
  savedCount: number;
  createdAt: string;
}

export type FrameSortOption = 'popular' | 'recent' | 'most-saved';

export interface DiscoveryPreferences {
  occasionCounts: Record<string, number>;
  aestheticCounts: Record<string, number>;
  recentTemplateIds: string[];
  savedDiscoverFrameIds: string[];
}

export interface StoryAssistResult {
  songs: {
    title: string;
    artist: string;
    mood: string;
  }[];
  captions: {
    tone: string;
    text: string;
  }[];
}

export type FrameCategory =
  | 'All'
  | 'Polaroid'
  | 'Vintage Film'
  | 'Scrapbook'
  | 'Magazine Covers'
  | 'Photo Dumps'
  | 'Travel Postcards'
  | 'Minimal'
  | 'Editorial'
  | 'Multi-photo Grids';

export type DiscoverSectionId =
  | 'all'
  | 'trending'
  | 'story'
  | 'photo-dump'
  | 'poses'
  | 'palettes'
  | 'scrapbook'
  | 'travel'
  | 'outfit';

export type AspectShape = 'portrait' | 'tall' | 'landscape' | 'square' | 'wide';

export interface InspirationItem {
  id: string;
  title: string;
  aesthetic: Exclude<AestheticCategory, 'All'>;
  secondaryTag: string;
  imageUrl: string;
  imageFilterClass?: string;
  cropPosition?: string;
  aspect: AspectShape;
  creatorName: string;
  creatorHandle: string;
  location?: string;
  palette: string[];
  recommendedFrameId: string;
  recommendedFilterId: string;
  songPairing: {
    title: string;
    artist: string;
  };
  captionPrompt: string;
  discoverSection: Exclude<DiscoverSectionId, 'all' | 'palettes'>;
  kind?: 'photo' | 'story-spread' | 'scrapbook-plate';
}

export interface PaletteCollection {
  id: string;
  title: string;
  aesthetic: Exclude<AestheticCategory, 'All'>;
  moodNote: string;
  colors: { hex: string; name: string }[];
}

export interface FrameTemplate {
  id: string;
  name: string;
  category: Exclude<FrameCategory, 'All'>;
  description: string;
  aspectRatio: '3:4' | '1:1' | '4:5' | '9:16' | '4:3';
  defaultConfig: FrameConfig;
  previewStyle: 'polaroid' | 'film' | 'scrapbook' | 'magazine' | 'dump' | 'postcard' | 'minimal' | 'editorial' | 'grid';
  slots?: number;
}

export type StickerId = 'bow' | 'flower' | 'stamp' | 'film-date' | 'wax-seal' | 'starlight';

export interface FrameConfig {
  thickness: number;
  borderWidth: number;
  borderColor: string;
  spacing: number;
  backgroundColor: string;
  imageScale: number;
  imagePositionX: number;
  imagePositionY: number;
  stickers: StickerId[];
  caption: string;
  subCaption: string;
  fontFamily: 'display' | 'decorative' | 'body' | 'ui';
  textColor: string;
  showDateStamp: boolean;
}

export interface PhotoFilterPreset {
  id: string;
  name: string;
  aesthetic: Exclude<AestheticCategory, 'All'>;
  description: string;
  brightness: number;
  contrast: number;
  saturate: number;
  sepia: number;
  hueRotate: number;
  warmth: number;
  fade: number;
  grain: number;
}

export interface StudioCreation {
  id: string;
  title: string;
  type: 'photo-edit' | 'collage' | 'story' | 'frame';
  aesthetic: string;
  dataUrl: string;
  createdAt: string;
  isDraft?: boolean;
  notes?: string;
}

export interface Moodboard {
  id: string;
  name: string;
  description: string;
  aesthetic: Exclude<AestheticCategory, 'All'>;
  inspirationIds: string[];
  createdAt: string;
}

export interface UserProfile {
  name: string;
  handle: string;
  bio: string;
  location: string;
  signatureAesthetic: Exclude<AestheticCategory, 'All'>;
}

export interface SceneAnalysisResult {
  matchingAesthetic: {
    name: string;
    tagline: string;
    description: string;
  };
  suitableFilters: {
    name: string;
    recipe: string;
    presetId: string;
  }[];
  recommendedFrames: {
    name: string;
    reason: string;
    frameId: string;
  }[];
  colourPalette: {
    hex: string;
    name: string;
  }[];
  songs: {
    title: string;
    artist: string;
    mood: string;
  }[];
  captions: {
    tone: string;
    text: string;
  }[];
  stickers: {
    name: string;
    placement: string;
  }[];
}

export interface CreateWorkspaceSeed {
  mode?: 'edit' | 'collage' | 'story';
  imageUrl?: string;
  filterId?: string;
  caption?: string;
  palette?: string[];
  frameId?: string;
}
