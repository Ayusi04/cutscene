export type NavPage = 'cutscene' | 'explore' | 'categories' | 'favourites' | 'creations' | 'profile';

export type FrameCategoryId =
  | 'Soft & Aesthetic'
  | 'Scrapbook & Journal'
  | 'Photo Dump'
  | 'Vintage & Retro'
  | 'Flowers & Nature'
  | 'Friendship & Memories'
  | 'Birthday & Celebration'
  | 'Love & Special Moments'
  | 'Travel & Adventure'
  | 'Ethnic & Indian Aesthetic'
  | 'Editorial & Creative'
  | 'Dark & Experimental';

export interface FrameCategoryMeta {
  id: FrameCategoryId;
  title: string;
  subtitle: string;
  coverImage: string;
  accentHex: string;
  surfaceHex: string;
  subMoods: string[];
}

export type FrameLayoutType =
  | 'polaroid'
  | 'torn-paper'
  | 'film-strip'
  | 'scrapbook'
  | 'magazine'
  | 'newspaper'
  | 'collage'
  | 'memory-wall'
  | 'postcard'
  | 'boarding-pass'
  | 'minimal'
  | 'editorial'
  | 'grid'
  | 'story'
  | 'music-card'
  | 'camera-viewfinder'
  | 'retro-window'
  | 'love-letter'
  | 'film-poster'
  | 'moodboard';

export type FrameBackgroundPattern =
  | 'solid'
  | 'gingham-rose'
  | 'gingham-sage'
  | 'gingham-lavender'
  | 'gingham-butter'
  | 'paper-grain'
  | 'film-dark'
  | 'kraft'
  | 'floral-wash'
  | 'checker-y2k'
  | 'linen-warm'
  | 'grid-notebook'
  | 'lined-diary'
  | 'newsprint'
  | 'sunset-gradient'
  | 'marigold-festive'
  | 'monochrome-grain';

export type FrameSlotShape =
  | 'rect'
  | 'torn'
  | 'arch'
  | 'rounded'
  | 'circle'
  | 'heart'
  | 'oval';

export type FrameCameraEffect =
  | 'none'
  | 'viewfinder'
  | 'camcorder'
  | 'film-leak'
  | 'quartz-stamp'
  | 'crt-scanlines';

export type FrameOverlayStyle =
  | 'none'
  | 'frosted-caption'
  | 'music-player'
  | 'editorial-stripe'
  | 'floral-border'
  | 'newspaper'
  | 'retro-window'
  | 'vintage-tv'
  | 'boarding-pass'
  | 'love-letter'
  | 'film-poster'
  | 'full-bleed';

export type StickerId =
  | 'bow'
  | 'flower'
  | 'stamp'
  | 'film-date'
  | 'wax-seal'
  | 'starlight'
  | 'tape-pink'
  | 'music-note'
  | 'shell'
  | 'coffee-cup'
  | 'heart-doodle'
  | 'butterfly';

export type CaptionFeelingTheme =
  | 'Love & Romance'
  | 'Friendship'
  | 'Self-Love & Personal'
  | 'Photo Dump & Random'
  | 'Birthday'
  | 'Travel'
  | 'Nostalgic & Deep'
  | 'Attitude & Confidence';

export interface FrameSlotSpec {
  id: string;
  label: string;
  /** Normalized 0..1 coordinates relative to canvas dimensions */
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  shape?: FrameSlotShape;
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
  rotation?: number;
}

export interface DiscoverFrameTemplate {
  id: string;
  name: string;
  previewImage: string;
  categories: FrameCategoryId[];
  subMood: string;
  feelingTheme?: CaptionFeelingTheme;
  featuredCaption?: string;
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
  cameraEffect?: FrameCameraEffect;
  overlayStyle?: FrameOverlayStyle;
  musicMeta?: {
    songTitle: string;
    artist: string;
    timestamp?: string;
  };
  trending: boolean;
  recentlyAdded?: boolean;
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

export interface PersonalCollection {
  id: string;
  name: string;
  frameIds: string[];
  createdAt: string;
}

export interface SavedCaptionItem {
  id: string;
  text: string;
  theme?: CaptionFeelingTheme | string;
  savedAt: string;
}

export interface EditorSlotDraftState {
  imageUrl: string;
  offsetX: number;
  offsetY: number;
  zoom: number;
  angle: number;
  flipX?: boolean;
  filter?: 'natural' | 'warm-film' | 'soft-pastel' | 'bw-editorial' | 'vintage-sepia';
  isEmpty?: boolean;
}

export interface EditorTextDraftItem {
  id: string;
  text: string;
  x: number;
  y: number;
  fontFamily: string;
  fontSize: number;
  color: string;
  align?: 'left' | 'center' | 'right';
}

export interface EditorStickerDraftItem {
  id: string;
  stickerId: StickerId;
  x: number;
  y: number;
  scale: number;
  angle: number;
}

export interface FrameDraft {
  id: string;
  templateId: string;
  templateName: string;
  category: FrameCategoryId;
  previewThumb: string;
  updatedAt: string;
  snapshot: {
    slots: Record<string, EditorSlotDraftState>;
    texts: EditorTextDraftItem[];
    stickers: EditorStickerDraftItem[];
    bgColor?: string;
    bgPattern?: FrameBackgroundPattern;
  };
}

export type MusicMoodStation =
  | 'All'
  | 'Bedroom Pop'
  | 'Ethereal & Nostalgic'
  | 'Vintage & Romantic'
  | 'Cozy Indian Indie';

export interface BackgroundTrack {
  id: string;
  title: string;
  artist: string;
  vibe: string;
  moodStation?: Exclude<MusicMoodStation, 'All'>;
  previewUrl: string;
  artworkUrl: string;
  appleMusicUrl: string;
}

export interface MusicPreferences {
  selectedTrackId: string;
  volume: number;
  isMuted: boolean;
  selectedMood?: MusicMoodStation;
  isShuffled?: boolean;
  isRepeating?: boolean;
  isMinimized?: boolean;
}

