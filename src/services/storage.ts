import {
  FrameDraft,
  MusicPreferences,
  PersonalCollection,
  SavedCaptionItem,
  StudioCreation,
} from '../types/cutscene';

const STORAGE_KEYS = {
  FAVOURITE_FRAMES: 'cutscene_favourite_frames_v3',
  CREATIONS: 'cutscene_creations_v2',
  RECENT_FRAMES: 'cutscene_recent_frames_v2',
  MUSIC_PREFS: 'cutscene_music_prefs_v1',
  COLLECTIONS: 'cutscene_personal_collections_v1',
  DRAFTS: 'cutscene_frame_drafts_v1',
  SAVED_CAPTIONS: 'cutscene_saved_captions_v1',
};

const DEFAULT_MUSIC_PREFS: MusicPreferences = {
  selectedTrackId: 'soft-afternoon-sunbeam',
  volume: 0.42,
  isMuted: false,
  selectedMood: 'All',
  isShuffled: false,
  isRepeating: false,
  isMinimized: false,
};

const DEFAULT_FAVOURITES = [
  'df-soft-aesthetic-coquette-silk-arch',
  'df-ethnic-indian-aesthetic-marigold-saree-heirloom-plate',
  'df-photo-dump-ig-photo-dump-12-wall',
  'df-vintage-retro-retro-computer-win98',
];

const DEFAULT_COLLECTIONS: PersonalCollection[] = [
  {
    id: 'col-dreamy-edits',
    name: 'Dreamy Portraits',
    frameIds: [
      'df-soft-aesthetic-coquette-silk-arch',
      'df-ethnic-indian-aesthetic-marigold-saree-heirloom-plate',
    ],
    createdAt: '2026-12-02',
  },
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

  getCollections(): PersonalCollection[] {
    return safeRead<PersonalCollection[]>(
      STORAGE_KEYS.COLLECTIONS,
      DEFAULT_COLLECTIONS
    );
  },

  createCollection(name: string, initialFrameId?: string): PersonalCollection[] {
    const trimmed = name.trim();
    if (!trimmed) return storageService.getCollections();
    const current = storageService.getCollections();
    const newCol: PersonalCollection = {
      id: `col-${Date.now()}`,
      name: trimmed,
      frameIds: initialFrameId ? [initialFrameId] : [],
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
    };
    const updated = [newCol, ...current];
    safeWrite(STORAGE_KEYS.COLLECTIONS, updated);
    return updated;
  },

  toggleFrameInCollection(
    collectionId: string,
    frameId: string
  ): PersonalCollection[] {
    const current = storageService.getCollections();
    const updated = current.map((col) => {
      if (col.id !== collectionId) return col;
      const exists = col.frameIds.includes(frameId);
      return {
        ...col,
        frameIds: exists
          ? col.frameIds.filter((id) => id !== frameId)
          : [frameId, ...col.frameIds],
      };
    });
    safeWrite(STORAGE_KEYS.COLLECTIONS, updated);
    return updated;
  },

  deleteCollection(collectionId: string): PersonalCollection[] {
    const current = storageService.getCollections();
    const updated = current.filter((col) => col.id !== collectionId);
    safeWrite(STORAGE_KEYS.COLLECTIONS, updated);
    return updated;
  },

  getDrafts(): FrameDraft[] {
    return safeRead<FrameDraft[]>(STORAGE_KEYS.DRAFTS, []);
  },

  saveDraft(draft: FrameDraft): FrameDraft[] {
    const current = storageService.getDrafts();
    const updated = [draft, ...current.filter((d) => d.id !== draft.id)].slice(
      0,
      16
    );
    safeWrite(STORAGE_KEYS.DRAFTS, updated);
    return updated;
  },

  deleteDraft(draftId: string): FrameDraft[] {
    const current = storageService.getDrafts();
    const updated = current.filter((d) => d.id !== draftId);
    safeWrite(STORAGE_KEYS.DRAFTS, updated);
    return updated;
  },

  getSavedCaptions(): SavedCaptionItem[] {
    return safeRead<SavedCaptionItem[]>(STORAGE_KEYS.SAVED_CAPTIONS, []);
  },

  toggleSaveCaption(text: string, theme?: string): SavedCaptionItem[] {
    const trimmed = text.trim();
    if (!trimmed) return storageService.getSavedCaptions();
    const current = storageService.getSavedCaptions();
    const exists = current.some(
      (c) => c.text.toLowerCase() === trimmed.toLowerCase()
    );
    const updated = exists
      ? current.filter((c) => c.text.toLowerCase() !== trimmed.toLowerCase())
      : [
          {
            id: `cap-${Date.now()}`,
            text: trimmed,
            theme,
            savedAt: new Date().toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            }),
          },
          ...current,
        ];
    safeWrite(STORAGE_KEYS.SAVED_CAPTIONS, updated);
    return updated;
  },

  deleteSavedCaption(id: string): SavedCaptionItem[] {
    const current = storageService.getSavedCaptions();
    const updated = current.filter((c) => c.id !== id);
    safeWrite(STORAGE_KEYS.SAVED_CAPTIONS, updated);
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
    const stored = safeRead<Partial<MusicPreferences>>(
      STORAGE_KEYS.MUSIC_PREFS,
      DEFAULT_MUSIC_PREFS
    );
    const validMoods = new Set([
      'All',
      'Felt Piano',
      'Dreamy Rhodes',
      'Ambient & Rain',
      'Music Box',
    ]);
    const selectedTrackId =
      stored.selectedTrackId && stored.selectedTrackId.startsWith('soft-')
        ? stored.selectedTrackId
        : DEFAULT_MUSIC_PREFS.selectedTrackId;
    const selectedMood =
      stored.selectedMood && validMoods.has(stored.selectedMood)
        ? stored.selectedMood
        : DEFAULT_MUSIC_PREFS.selectedMood;

    return {
      ...DEFAULT_MUSIC_PREFS,
      ...stored,
      selectedTrackId,
      selectedMood,
    };
  },

  saveMusicPreferences(prefs: MusicPreferences): void {
    safeWrite(STORAGE_KEYS.MUSIC_PREFS, prefs);
  },
};
