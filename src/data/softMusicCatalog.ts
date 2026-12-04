import { BackgroundTrack } from '../types/cutscene';

export type SoftInstrumentStyle = 'felt-piano' | 'rhodes' | 'music-box' | 'ambient-pad';

export interface SoftMusicComposition extends BackgroundTrack {
  instrument: SoftInstrumentStyle;
  /** Gentle warm background texture */
  ambience: 'none' | 'soft-rain' | 'vinyl-warmth';
  /** Chord voicings in MIDI note numbers, played softly across beats */
  chords: number[][];
  /** Delicate upper-register melody MIDI notes (null = rest) */
  melody: Array<number | null>;
  /** Beats per chord */
  beatsPerChord: number;
  /** Duration of one full movement in seconds before gentle loop/advance */
  cycleSeconds: number;
}

export const SOFT_MUSIC_TRACKS: SoftMusicComposition[] = [
  {
    id: 'soft-afternoon-sunbeam',
    title: 'Afternoon Sunbeam',
    artist: 'Soft Felt Piano',
    vibe: 'Warm & Gentle',
    moodStation: 'Felt Piano',
    tempoBpm: 66,
    accentHex: '#A8B9AB',
    instrument: 'felt-piano',
    ambience: 'vinyl-warmth',
    beatsPerChord: 4,
    cycleSeconds: 36,
    // Cmaj9 -> Am9 -> Fmaj9 -> G6sus4
    chords: [
      [48, 55, 62, 64],
      [45, 52, 59, 60],
      [41, 48, 55, 57],
      [43, 50, 55, 60],
    ],
    melody: [
      76, null, 74, null, 72, null, 74, null,
      79, null, 76, null, 72, null, null, null,
      77, null, 76, null, 72, null, 69, null,
      74, null, 72, null, 71, null, null, null,
    ],
  },
  {
    id: 'soft-lavender-dusk',
    title: 'Lavender Dusk',
    artist: 'Dreamy Rhodes',
    vibe: 'Mellow & Soothing',
    moodStation: 'Dreamy Rhodes',
    tempoBpm: 62,
    accentHex: '#C6B8CD',
    instrument: 'rhodes',
    ambience: 'vinyl-warmth',
    beatsPerChord: 4,
    cycleSeconds: 38,
    // Ebmaj7 -> Cm9 -> Abmaj7 -> Bb6
    chords: [
      [51, 58, 62, 67],
      [48, 55, 58, 62],
      [44, 51, 55, 60],
      [46, 53, 58, 62],
    ],
    melody: [
      74, null, null, 75, 79, null, 74, null,
      72, null, 74, null, 75, null, null, null,
      79, null, 77, null, 75, null, 72, null,
      74, null, 70, null, 67, null, null, null,
    ],
  },
  {
    id: 'soft-studio-rain',
    title: 'Rain on Studio Glass',
    artist: 'Soft Keys & Rain',
    vibe: 'Cozy Rainy Calm',
    moodStation: 'Ambient & Rain',
    tempoBpm: 58,
    accentHex: '#93A8B5',
    instrument: 'felt-piano',
    ambience: 'soft-rain',
    beatsPerChord: 4,
    cycleSeconds: 40,
    // Dmaj9 -> Bm7 -> Gmaj9 -> Asus4
    chords: [
      [50, 57, 61, 64],
      [47, 54, 57, 61],
      [43, 50, 54, 57],
      [45, 52, 57, 59],
    ],
    melody: [
      78, null, 76, null, 73, null, null, null,
      74, null, 73, null, 69, null, null, null,
      76, null, 74, null, 71, null, 74, null,
      73, null, null, 69, null, null, null, null,
    ],
  },
  {
    id: 'soft-dried-petals',
    title: 'Pressed Petals',
    artist: 'Celesta & Warm Strings',
    vibe: 'Delicate Music Box',
    moodStation: 'Music Box',
    tempoBpm: 68,
    accentHex: '#D8B5B8',
    instrument: 'music-box',
    ambience: 'none',
    beatsPerChord: 4,
    cycleSeconds: 36,
    // Fmaj7 -> Dm9 -> Bbmaj7 -> C6
    chords: [
      [53, 60, 64, 69],
      [50, 57, 60, 64],
      [46, 53, 57, 62],
      [48, 55, 60, 64],
    ],
    melody: [
      81, null, 79, 77, 76, null, 77, null,
      81, null, null, 79, 74, null, null, null,
      77, null, 76, null, 74, null, 72, null,
      76, null, 74, null, 72, null, null, null,
    ],
  },
  {
    id: 'soft-quiet-library',
    title: 'Quiet Library Morning',
    artist: 'Mellow Electric Keys',
    vibe: 'Soft Study Ambience',
    moodStation: 'Dreamy Rhodes',
    tempoBpm: 60,
    accentHex: '#C7B299',
    instrument: 'rhodes',
    ambience: 'vinyl-warmth',
    beatsPerChord: 4,
    cycleSeconds: 40,
    // Gmaj9 -> Em9 -> Cmaj9 -> D6
    chords: [
      [43, 50, 54, 57],
      [40, 47, 50, 54],
      [48, 55, 59, 62],
      [50, 57, 62, 66],
    ],
    melody: [
      74, null, 76, null, 78, null, 74, null,
      71, null, 74, null, 76, null, null, null,
      79, null, 78, null, 76, null, 74, null,
      74, null, 71, null, 69, null, null, null,
    ],
  },
  {
    id: 'soft-starlight-drift',
    title: 'Starlight Sketches',
    artist: 'Warm Ambient Pad',
    vibe: 'Slow Ethereal Drift',
    moodStation: 'Ambient & Rain',
    tempoBpm: 52,
    accentHex: '#B7C0CE',
    instrument: 'ambient-pad',
    ambience: 'none',
    beatsPerChord: 4,
    cycleSeconds: 44,
    // Fmaj9 -> Gm7/F -> Am7 -> Bbmaj7
    chords: [
      [41, 48, 55, 60],
      [41, 50, 55, 58],
      [45, 52, 59, 64],
      [46, 53, 57, 62],
    ],
    melody: [
      77, null, null, null, 76, null, null, null,
      74, null, null, null, 72, null, null, null,
      76, null, null, null, 79, null, null, null,
      77, null, null, null, 74, null, null, null,
    ],
  },
];
