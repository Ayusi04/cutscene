import { MusicPreferences, StudioCreation } from '../types/cutscene';

const STORAGE_KEYS = {
  FAVOURITE_FRAMES: 'cutscene_favourite_frames_v2',
  CREATIONS: 'cutscene_creations_v2',
  RECENT_FRAMES: 'cutscene_recent_frames_v2',
  MUSIC_PREFS: 'cutscene_music_prefs_v1',
};

const DEFAULT_MUSIC_PREFS: MusicPreferences = {
  selectedTrackId: 'track-glue-song',
  volume: 0.55,
  isMuted: false,
};

const DEFAULT_FAVOURITES = [
  'df-birthday-celebration-blush-gingham-cake',
  'df-saree-ethnic-looks-saree-heirloom-plate',
  'df-pinterest-girl-paris-sunlit-monograph',
  'df-korean-aesthetic-seoul-matcha-minimal',
];

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Handle storage quota gracefully
  }
}

export const storageService = {
  getFavouriteFrameIds(): string[] {
    return safeRead<string[]>(STORAGE_KEYS.FAVOURITE_FRAMES, DEFAULT_FAVOURITES);
  },

  toggleFavouriteFrame(id: string): string[] {
    const current = storageService.getFavouriteFrameIds();
    const updated = current.includes(id)
      ? current.filter((item) => item !== id)
      : [id, ...current];
    safeWrite(STORAGE_KEYS.FAVOURITE_FRAMES, updated);
    return updated;
  },

  getCreations(): StudioCreation[] {
    return safeRead<StudioCreation[]>(STORAGE_KEYS.CREATIONS, []);
  },

  saveCreation(creation: StudioCreation): StudioCreation[] {
    const current = storageService.getCreations();
    const updated = [creation, ...current.filter((item) => item.id !== creation.id)];
    safeWrite(STORAGE_KEYS.CREATIONS, updated);
    return updated;
  },

  deleteCreation(id: string): StudioCreation[] {
    const current = storageService.getCreations();
    const updated = current.filter((item) => item.id !== id);
    safeWrite(STORAGE_KEYS.CREATIONS, updated);
    return updated;
  },

  getRecentFrameIds(): string[] {
    return safeRead<string[]>(STORAGE_KEYS.RECENT_FRAMES, []);
  },

  recordRecentFrame(id: string): string[] {
    const current = storageService.getRecentFrameIds();
    const updated = [id, ...current.filter((item) => item !== id)].slice(0, 12);
    safeWrite(STORAGE_KEYS.RECENT_FRAMES, updated);
    return updated;
  },

  getMusicPreferences(): MusicPreferences {
    return safeRead<MusicPreferences>(STORAGE_KEYS.MUSIC_PREFS, DEFAULT_MUSIC_PREFS);
  },

  saveMusicPreferences(prefs: MusicPreferences): void {
    safeWrite(STORAGE_KEYS.MUSIC_PREFS, prefs);
  },
};

