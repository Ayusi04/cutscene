import { DiscoveryPreferences, Moodboard, StudioCreation, UserProfile } from '../types/cutscene';

const STORAGE_KEYS = {
  SAVED_INSPIRATIONS: 'cutscene_saved_inspirations_v1',
  FAVOURITE_FRAMES: 'cutscene_favourite_frames_v1',
  CREATIONS: 'cutscene_creations_v1',
  MOODBOARDS: 'cutscene_moodboards_v1',
  RECENT_IDS: 'cutscene_recent_ids_v1',
  PROFILE: 'cutscene_profile_v1',
  DISCOVERY_PREFS: 'cutscene_discovery_prefs_v1',
};

const DEFAULT_MOODBOARDS: Moodboard[] = [
  {
    id: 'mb-paris-spring',
    name: 'Parisian Morning Light',
    description: 'Warm linen, porcelain teacups, and soft 35mm window halation.',
    aesthetic: 'Coquette',
    inspirationIds: ['insp-1', 'insp-2'],
    createdAt: '2026-11-18',
  },
  {
    id: 'mb-summer-coast',
    name: 'Mediterranean Roll 07',
    description: 'Sun-warmed limestone, olive shadows, and afternoon coastal stairs.',
    aesthetic: 'Travel Diaries',
    inspirationIds: ['insp-3', 'insp-6'],
    createdAt: '2026-11-24',
  },
];

const DEFAULT_PROFILE: UserProfile = {
  name: 'Elena Vance',
  handle: '@elena.cutscene',
  bio: 'Collecting quiet light, 35mm contact sheets, and handwritten margins.',
  location: 'Paris & Kyoto',
  signatureAesthetic: 'Film Photography',
};

const DEFAULT_DISCOVERY_PREFS: DiscoveryPreferences = {
  occasionCounts: { birthday: 2, travel: 1 },
  aestheticCounts: { Coquette: 2, 'Film Photography': 1 },
  recentTemplateIds: ['df-bday-coquette-scrapbook', 'df-travel-35mm-frame'],
  savedDiscoverFrameIds: ['df-bday-coquette-scrapbook', 'df-ethnic-vintage-saree'],
};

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
  getSavedInspirationIds(): string[] {
    return safeRead<string[]>(STORAGE_KEYS.SAVED_INSPIRATIONS, ['insp-1', 'insp-2', 'insp-4']);
  },
  setSavedInspirationIds(ids: string[]): void {
    safeWrite(STORAGE_KEYS.SAVED_INSPIRATIONS, ids);
  },

  getFavouriteFrameIds(): string[] {
    return safeRead<string[]>(STORAGE_KEYS.FAVOURITE_FRAMES, [
      'frame-polaroid-classic',
      'frame-scrapbook-ribbon',
    ]);
  },
  setFavouriteFrameIds(ids: string[]): void {
    safeWrite(STORAGE_KEYS.FAVOURITE_FRAMES, ids);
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

  getMoodboards(): Moodboard[] {
    return safeRead<Moodboard[]>(STORAGE_KEYS.MOODBOARDS, DEFAULT_MOODBOARDS);
  },
  setMoodboards(moodboards: Moodboard[]): void {
    safeWrite(STORAGE_KEYS.MOODBOARDS, moodboards);
  },

  getRecentlyEditedIds(): string[] {
    return safeRead<string[]>(STORAGE_KEYS.RECENT_IDS, ['insp-1', 'insp-3']);
  },
  pushRecentlyEditedId(id: string): string[] {
    const current = storageService.getRecentlyEditedIds();
    const updated = [id, ...current.filter((item) => item !== id)].slice(0, 8);
    safeWrite(STORAGE_KEYS.RECENT_IDS, updated);
    return updated;
  },

  getProfile(): UserProfile {
    return safeRead<UserProfile>(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE);
  },
  saveProfile(profile: UserProfile): void {
    safeWrite(STORAGE_KEYS.PROFILE, profile);
  },

  getDiscoveryPreferences(): DiscoveryPreferences {
    return safeRead<DiscoveryPreferences>(
      STORAGE_KEYS.DISCOVERY_PREFS,
      DEFAULT_DISCOVERY_PREFS
    );
  },
  recordOccasionSelection(occasionKey: string): DiscoveryPreferences {
    const prefs = storageService.getDiscoveryPreferences();
    const next: DiscoveryPreferences = {
      ...prefs,
      occasionCounts: {
        ...prefs.occasionCounts,
        [occasionKey]: (prefs.occasionCounts[occasionKey] || 0) + 1,
      },
    };
    safeWrite(STORAGE_KEYS.DISCOVERY_PREFS, next);
    return next;
  },
  recordAestheticSelection(aesthetic: string): DiscoveryPreferences {
    const prefs = storageService.getDiscoveryPreferences();
    const next: DiscoveryPreferences = {
      ...prefs,
      aestheticCounts: {
        ...prefs.aestheticCounts,
        [aesthetic]: (prefs.aestheticCounts[aesthetic] || 0) + 1,
      },
    };
    safeWrite(STORAGE_KEYS.DISCOVERY_PREFS, next);
    return next;
  },
  recordTemplateUsed(templateId: string): DiscoveryPreferences {
    const prefs = storageService.getDiscoveryPreferences();
    const next: DiscoveryPreferences = {
      ...prefs,
      recentTemplateIds: [
        templateId,
        ...prefs.recentTemplateIds.filter((id) => id !== templateId),
      ].slice(0, 10),
    };
    safeWrite(STORAGE_KEYS.DISCOVERY_PREFS, next);
    return next;
  },
  toggleSavedDiscoverFrame(templateId: string): DiscoveryPreferences {
    const prefs = storageService.getDiscoveryPreferences();
    const exists = prefs.savedDiscoverFrameIds.includes(templateId);
    const next: DiscoveryPreferences = {
      ...prefs,
      savedDiscoverFrameIds: exists
        ? prefs.savedDiscoverFrameIds.filter((id) => id !== templateId)
        : [templateId, ...prefs.savedDiscoverFrameIds],
    };
    safeWrite(STORAGE_KEYS.DISCOVERY_PREFS, next);
    return next;
  },
};
