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
  thickness: number; // px outer frame padding
  borderWidth: number; // inner hairline width
  borderColor: string;
  spacing: number; // inner mat spacing
  backgroundColor: string;
  imageScale: number;
  imagePositionX: number; // 0-100
  imagePositionY: number; // 0-100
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
