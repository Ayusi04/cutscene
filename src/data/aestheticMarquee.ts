import { SCENE_IMAGES } from './frameArchetypes';
import { FrameCategoryId } from '../types/cutscene';

export interface AestheticMarqueeItem {
  id: string;
  name: string;
  subtitle: string;
  image: string;
  category: FrameCategoryId;
  subMood?: string;
  searchHint?: string;
  editorialCode: string;
  accentHex: string;
}

export const MARQUEE_ROW_ONE: AestheticMarqueeItem[] = [
  {
    id: 'mq-soft-aesthetic',
    name: 'Soft & Aesthetic',
    subtitle: 'Blush silk, vanilla light & airy borders',
    image: SCENE_IMAGES.coquetteTea,
    category: 'Soft & Aesthetic',
    editorialCode: '01',
    accentHex: '#C58D98',
  },
  {
    id: 'mq-coquette',
    name: 'Coquette',
    subtitle: 'Satin bows, lace trims & dreamy arches',
    image: SCENE_IMAGES.mirrorCoquette,
    category: 'Soft & Aesthetic',
    subMood: 'Coquette aesthetic',
    editorialCode: '02',
    accentHex: '#D89AA6',
  },
  {
    id: 'mq-vintage',
    name: 'Vintage',
    subtitle: 'Aged parchment, 35mm grain & sepia',
    image: SCENE_IMAGES.vinylTurntable,
    category: 'Vintage & Retro',
    editorialCode: '03',
    accentHex: '#7A543E',
  },
  {
    id: 'mq-scrapbook',
    name: 'Scrapbook',
    subtitle: 'Washi tape, torn edges & diary spreads',
    image: SCENE_IMAGES.collageDesk,
    category: 'Scrapbook & Journal',
    editorialCode: '04',
    accentHex: '#8C624A',
  },
  {
    id: 'mq-photo-dump',
    name: 'Photo Dump',
    subtitle: 'Messy camera rolls & 6–12 photo walls',
    image: SCENE_IMAGES.y2kFlash,
    category: 'Photo Dump',
    editorialCode: '05',
    accentHex: '#4A5162',
  },
  {
    id: 'mq-friendship',
    name: 'Friendship',
    subtitle: 'Photo booth strips & bestie keepsakes',
    image: SCENE_IMAGES.friendsPolaroid,
    category: 'Friendship & Memories',
    editorialCode: '06',
    accentHex: '#B85D43',
  },
  {
    id: 'mq-birthday',
    name: 'Birthday',
    subtitle: 'Candlelit Polaroids & cover editions',
    image: SCENE_IMAGES.birthdayCake,
    category: 'Birthday & Celebration',
    editorialCode: '07',
    accentHex: '#8C3B51',
  },
];

export const MARQUEE_ROW_TWO: AestheticMarqueeItem[] = [
  {
    id: 'mq-love-romance',
    name: 'Love & Romance',
    subtitle: 'Wax-sealed letters & heart cutouts',
    image: SCENE_IMAGES.coupleGolden,
    category: 'Love & Special Moments',
    editorialCode: '08',
    accentHex: '#8B2635',
  },
  {
    id: 'mq-travel-diaries',
    name: 'Travel Diaries',
    subtitle: 'Airmail postcards & boarding passes',
    image: SCENE_IMAGES.amalfiTravel,
    category: 'Travel & Adventure',
    editorialCode: '09',
    accentHex: '#2C5270',
  },
  {
    id: 'mq-ethnic-desi',
    name: 'Ethnic & Desi',
    subtitle: 'Marigold heirlooms, saree & festive gold',
    image: SCENE_IMAGES.ethnicSaree,
    category: 'Ethnic & Indian Aesthetic',
    editorialCode: '10',
    accentHex: '#B86A28',
  },
  {
    id: 'mq-flowers-nature',
    name: 'Flowers & Nature',
    subtitle: 'Pressed botanicals, meadows & golden tides',
    image: SCENE_IMAGES.flowerGarden,
    category: 'Flowers & Nature',
    editorialCode: '11',
    accentHex: '#4F6D52',
  },
  {
    id: 'mq-digital-camera',
    name: 'Digital Camera',
    subtitle: 'Early-2000s flash & timestamped dumps',
    image: SCENE_IMAGES.y2kFlash,
    category: 'Photo Dump',
    subMood: 'Digital camera memories',
    editorialCode: '12',
    accentHex: '#505B6E',
  },
  {
    id: 'mq-film-memories',
    name: 'Film Memories',
    subtitle: 'Sprocket strips, contact sheets & grain',
    image: SCENE_IMAGES.beachSunset,
    category: 'Vintage & Retro',
    subMood: 'Vintage film strips',
    editorialCode: '13',
    accentHex: '#6E4B32',
  },
  {
    id: 'mq-magazine-editorial',
    name: 'Magazine Editorial',
    subtitle: 'Fashion cover mastheads & print typography',
    image: SCENE_IMAGES.heroParis,
    category: 'Editorial & Creative',
    editorialCode: '14',
    accentHex: '#3A2E30',
  },
];

export const MARQUEE_ROW_THREE: AestheticMarqueeItem[] = [
  {
    id: 'mq-dark-academia',
    name: 'Dark Academia',
    subtitle: 'Candlelit libraries, espresso & parchment',
    image: SCENE_IMAGES.darkAcademia,
    category: 'Dark & Experimental',
    subMood: 'Dark academia',
    editorialCode: '15',
    accentHex: '#3C2A24',
  },
  {
    id: 'mq-y2k',
    name: 'Y2K',
    subtitle: 'Retro OS windows, chrome & flash pop',
    image: SCENE_IMAGES.specialGraduation,
    category: 'Vintage & Retro',
    subMood: 'Y2K aesthetic',
    editorialCode: '16',
    accentHex: '#84597E',
  },
  {
    id: 'mq-minimal',
    name: 'Minimal',
    subtitle: 'Architectural shadows & gallery margins',
    image: SCENE_IMAGES.minimalArch,
    category: 'Soft & Aesthetic',
    subMood: 'Minimal aesthetic',
    editorialCode: '17',
    accentHex: '#6F6660',
  },
  {
    id: 'mq-nostalgic',
    name: 'Nostalgic',
    subtitle: 'Warm sunlit reels & 90s keepsakes',
    image: SCENE_IMAGES.travelMountain,
    category: 'Vintage & Retro',
    subMood: '90s nostalgia',
    editorialCode: '18',
    accentHex: '#7D5C43',
  },
  {
    id: 'mq-self-love',
    name: 'Self Love',
    subtitle: 'Quiet mornings, matcha & gentle portraits',
    image: SCENE_IMAGES.koreanCafe,
    category: 'Soft & Aesthetic',
    subMood: 'Clean girl',
    editorialCode: '19',
    accentHex: '#9C6B74',
  },
  {
    id: 'mq-random-memories',
    name: 'Random Memories',
    subtitle: 'Unfiltered moments & stacked Polaroids',
    image: SCENE_IMAGES.collageDesk,
    category: 'Photo Dump',
    subMood: 'Random memories',
    editorialCode: '20',
    accentHex: '#6A5B57',
  },
];
