export type NavPage = 'explore' | 'categories' | 'favourites' | 'creations';

export type FrameCategoryId =
  | 'Birthday'
  | 'Ethnic'
  | 'Pinterest Aesthetic'
  | 'Soft & Romantic'
  | 'Travel'
  | 'Vintage'
  | 'Film Camera'
  | 'Photo Dump'
  | 'Best Friends'
  | 'Minimal'
  | 'Cute & Playful'
  | 'Festive';

export interface FrameCategoryMeta {
  id: FrameCategoryId;
  title: string;
  subtitle: string;
  coverImage: string;
  accentHex: string;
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

export type StickerId =
  | 'bow'
  | 'flower'
  | 'stamp'
  | 'film-date'
  | 'wax-seal'
  | 'starlight';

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
  x: number;
  y: number;
  rotation?: number;
  scale?: number;
}

export interface FrameTextPlaceholder {
  id: string;
  text: string;
  x: number;
  y: number;
  fontFamily: 'display' | 'decorative' | 'body' | 'ui';
  fontSize: number;
  color: string;
  align?: 'left' | 'center' | 'right';
}

export interface DiscoverFrameTemplate {
  id: string;
  name: string;
  previewImage: string;
  categories: FrameCategoryId[];
  tags: string[];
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
  trending: boolean;
  popularity: number;
  savedCount: number;
  createdAt: string;
}

export type CaptionStyle =
  | 'Aesthetic'
  | 'Cute'
  | 'Classy'
  | 'Nonchalant'
  | 'Funny'
  | 'Poetic'
  | 'Short and minimal';

export interface SongRecommendation {
  title: string;
  artist: string;
  mood: string;
  origin: 'Indian' | 'International';
  spotifyUrl: string;
  youtubeMusicUrl: string;
}

export interface CaptionSuggestion {
  style: CaptionStyle;
  text: string;
}

export interface StoryAssistResult {
  songs: SongRecommendation[];
  captions: CaptionSuggestion[];
}

export interface StudioCreation {
  id: string;
  title: string;
  frameId: string;
  frameName: string;
  category: FrameCategoryId;
  dataUrl: string;
  createdAt: string;
  selectedCaption?: string;
  selectedSong?: string;
}

export interface BackgroundTrack {
  id: string;
  title: string;
  artist: string;
  vibe: string;
  previewUrl: string;
  artworkUrl: string;
  appleMusicUrl: string;
}

export interface MusicPreferences {
  selectedTrackId: string;
  volume: number;
  isMuted: boolean;
}

