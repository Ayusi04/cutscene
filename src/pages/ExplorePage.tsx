import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowRight,
  Check,
  Copy,
  Dice5,
  Disc3,
  Film,
  Music,
  Play,
  Search,
  Shuffle,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import {
  DISCOVER_FRAME_TEMPLATES,
  FRAMES_WITH_FEELING,
  FRAME_CATEGORY_LIST,
  SCENE_IMAGES,
} from '../data/discoverFrames';
import { getRandomFeelingCaption } from '../data/captionLibrary';
import { fetchBackgroundTracks } from '../services/sceneApi';
import {
  BackgroundTrack,
  CaptionFeelingTheme,
  DiscoverFrameTemplate,
  FrameCategoryId,
  FrameLayoutType,
  NavPage,
} from '../types/cutscene';
import { DiscoverFrameCard } from '../components/DiscoverFrameCard';
import { EditorialPhoto, StickerGraphic } from '../components/EditorialArtwork';
import {
  DraggableHorizontalScroll,
  MagneticButton,
  SLIDE_INDICATOR_SPRING,
  TACTILE_SPRING,
  TactileButton,
} from '../components/InteractiveMotion';
import { FinalCtaSection, HowItWorksSection } from '../components/LandingSections';

interface ExplorePageProps {
  selectedCategory: FrameCategoryId | 'All';
  onSelectCategory: (cat: FrameCategoryId | 'All') => void;
  favouriteIds: string[];
  selectedFrameId?: string | null;
  onToggleFavourite: (id: string) => void;
  onPreviewFrame: (template: DiscoverFrameTemplate) => void;
  onUseFrame: (template: DiscoverFrameTemplate) => void;
  onNavigate: (page: NavPage, sectionTarget?: 'top' | 'discover') => void;
  onOpenCaptionMatcher: (initialCaption?: string) => void;
}

type HeroFrameLook =
  | 'polaroid'
  | 'scrapbook-tape'
  | 'film-strip'
  | 'arch'
  | 'heirloom'
  | 'postcard';

interface FloatingHeroPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  categoryTag: string;
  look: HeroFrameLook;
  aspect: string;
  widthClass: string;
  posClass: string;
  rotate: number;
  depth: number;
  floatY: number;
  floatX: number;
  duration: number;
  delay: number;
  frameId: string;
}

const HERO_PHOTOS: FloatingHeroPhoto[] = [
  {
    id: 'h-paris',
    src: SCENE_IMAGES.heroParis,
    alt: 'Sunlit Parisian window editorial portrait inside a classic Polaroid frame',
    caption: 'Atelier · Paris',
    categoryTag: 'Polaroid',
    look: 'polaroid',
    aspect: 'aspect-[3/4]',
    widthClass: 'w-40 lg:w-48 xl:w-52',
    posClass: 'top-4 left-2 lg:left-6 xl:left-10',
    rotate: -6,
    depth: 1.05,
    floatY: 7,
    floatX: 3,
    duration: 18,
    delay: 0,
    frameId: 'df-soft-aesthetic-coquette-silk-arch',
  },
  {
    id: 'h-saree',
    src: SCENE_IMAGES.ethnicSaree,
    alt: 'Warm silk saree portrait in an heirloom gold mat frame',
    caption: 'Saree & Marigold',
    categoryTag: 'Ethnic Heirloom',
    look: 'heirloom',
    aspect: 'aspect-[4/5]',
    widthClass: 'w-36 lg:w-44 xl:w-48',
    posClass: 'top-6 right-2 lg:right-8 xl:right-12',
    rotate: 6,
    depth: -1.0,
    floatY: -6,
    floatX: -2,
    duration: 21,
    delay: 0.25,
    frameId: 'df-ethnic-indian-aesthetic-marigold-saree-heirloom-plate',
  },
  {
    id: 'h-tea',
    src: SCENE_IMAGES.coquetteTea,
    alt: 'Soft pastel tea table inside a washi-taped scrapbook frame',
    caption: 'Sunday Linen',
    categoryTag: 'Scrapbook',
    look: 'scrapbook-tape',
    aspect: 'aspect-square',
    widthClass: 'w-36 lg:w-44',
    posClass: 'bottom-6 left-4 lg:left-12 xl:left-16',
    rotate: 5,
    depth: 0.85,
    floatY: -5,
    floatX: 2,
    duration: 20,
    delay: 0.45,
    frameId: 'df-scrapbook-journal-washi-pressed-diary',
  },
  {
    id: 'h-amalfi',
    src: SCENE_IMAGES.amalfiTravel,
    alt: 'Amalfi coast sunshine in a 35mm film strip frame',
    caption: '35mm Riviera',
    categoryTag: 'Film Strip',
    look: 'film-strip',
    aspect: 'aspect-[3/4]',
    widthClass: 'w-36 lg:w-44',
    posClass: 'bottom-4 right-4 lg:right-10 xl:right-16',
    rotate: -5,
    depth: -0.9,
    floatY: 6,
    floatX: -2,
    duration: 23,
    delay: 0.35,
    frameId: 'df-travel-adventure-riviera-airmail-postcard',
  },
  {
    id: 'h-korean',
    src: SCENE_IMAGES.koreanCafe,
    alt: 'Quiet Korean cafe window in a minimal arch frame',
    caption: 'Matcha Light',
    categoryTag: 'Minimal Arch',
    look: 'arch',
    aspect: 'aspect-[4/5]',
    widthClass: 'hidden xl:block w-40',
    posClass: 'top-[42%] left-2',
    rotate: -4,
    depth: 0.6,
    floatY: 4,
    floatX: 2,
    duration: 24,
    delay: 0.65,
    frameId: 'df-soft-aesthetic-korean-matcha-minimal',
  },
  {
    id: 'h-couple',
    src: SCENE_IMAGES.coupleGolden,
    alt: 'Golden hour coastal silhouettes inside a vintage stamped postcard',
    caption: 'Golden Dusk',
    categoryTag: 'Postcard',
    look: 'postcard',
    aspect: 'aspect-[4/3]',
    widthClass: 'hidden xl:block w-44',
    posClass: 'top-[44%] right-2',
    rotate: 4,
    depth: -0.65,
    floatY: -5,
    floatX: -2,
    duration: 22,
    delay: 0.55,
    frameId: 'df-love-special-moments-couple-polaroid-duo-golden',
  },
];

interface CuratedAutoCategory {
  id: string;
  label: string;
  subtitle: string;
  category: FrameCategoryId | 'All';
  subMood?: string;
  layoutFilter?: string;
  image: string;
  tintBg: string;
  accentTone: string;
}

const EXPLORE_AUTO_CATEGORIES: CuratedAutoCategory[] = [
  {
    id: 'cat-pinterest',
    label: 'Pinterest Inspired',
    subtitle: 'Editorial covers, archival spreads & visual boards',
    category: 'Editorial & Creative',
    image: SCENE_IMAGES.heroParis,
    tintBg: '#EFEAE3',
    accentTone: '#4A5F5C',
  },
  {
    id: 'cat-birthday',
    label: 'Birthday Memories',
    subtitle: 'Candlelit Polaroids & keepsake celebration editions',
    category: 'Birthday & Celebration',
    image: SCENE_IMAGES.birthdayCake,
    tintBg: '#F3EAEE',
    accentTone: '#6D4C5D',
  },
  {
    id: 'cat-ethnic',
    label: 'Ethnic & Traditional',
    subtitle: 'Marigold borders & luminous silk saree frames',
    category: 'Ethnic & Indian Aesthetic',
    image: SCENE_IMAGES.ethnicSaree,
    tintBg: '#F4EDE0',
    accentTone: '#7D5C38',
  },
  {
    id: 'cat-travel',
    label: 'Travel Diaries',
    subtitle: 'Stamped airmail postcards & boarding passes',
    category: 'Travel & Adventure',
    image: SCENE_IMAGES.amalfiTravel,
    tintBg: '#E9EEF2',
    accentTone: '#4A5F5C',
  },
  {
    id: 'cat-soft-dreamy',
    label: 'Soft & Dreamy',
    subtitle: 'Lavender mist, silk ribbons & morning sunbeams',
    category: 'Soft & Aesthetic',
    image: SCENE_IMAGES.mirrorCoquette,
    tintBg: '#EFEAF2',
    accentTone: '#5D4F63',
  },
  {
    id: 'cat-vintage',
    label: 'Vintage Memories',
    subtitle: 'Vinyl nostalgia, retro OS windows & sepia grain',
    category: 'Vintage & Retro',
    image: SCENE_IMAGES.vinylTurntable,
    tintBg: '#ECE5D8',
    accentTone: '#6E5A48',
  },
  {
    id: 'cat-friends',
    label: 'Best Friends',
    subtitle: 'Photobooth strips & late-night candid collages',
    category: 'Friendship & Memories',
    image: SCENE_IMAGES.friendsPolaroid,
    tintBg: '#F3EBE3',
    accentTone: '#4A5F5C',
  },
  {
    id: 'cat-minimal',
    label: 'Minimal Aesthetic',
    subtitle: 'Crisp cotton mats, soft limestone & clean geometry',
    category: 'All',
    layoutFilter: 'minimal',
    image: SCENE_IMAGES.minimalArch,
    tintBg: '#EFECE6',
    accentTone: '#302C2A',
  },
  {
    id: 'cat-film',
    label: 'Film Photography',
    subtitle: '35mm sprocket strips & darkroom contact sheets',
    category: 'All',
    layoutFilter: 'film',
    image: SCENE_IMAGES.beachSunset,
    tintBg: '#EAE6DE',
    accentTone: '#4A5F5C',
  },
  {
    id: 'cat-couple',
    label: 'Couple Memories',
    subtitle: 'Keepsake lockets, love letters & golden dusk',
    category: 'Love & Special Moments',
    image: SCENE_IMAGES.coupleGolden,
    tintBg: '#EFE8EC',
    accentTone: '#6D4C5D',
  },
  {
    id: 'cat-graduation',
    label: 'Graduation',
    subtitle: 'Milestone broadsheets & celebratory keepsakes',
    category: 'Birthday & Celebration',
    image: SCENE_IMAGES.specialGraduation,
    tintBg: '#EAEFE9',
    accentTone: '#4A5F5C',
  },
  {
    id: 'cat-scrapbook',
    label: 'Scrapbook Style',
    subtitle: 'Washi tape, torn paper & pressed botanicals',
    category: 'Scrapbook & Journal',
    image: SCENE_IMAGES.collageDesk,
    tintBg: '#EFEAE0',
    accentTone: '#5D4F63',
  },
];

type InspirationDimension = 'aesthetic' | 'occasion' | 'mood';

interface InspirationChip {
  id: string;
  label: string;
  categories?: FrameCategoryId[];
  feelingThemes?: CaptionFeelingTheme[];
  layouts?: FrameLayoutType[];
}

const AESTHETIC_CHIPS: InspirationChip[] = [
  { id: 'all', label: 'All Aesthetics' },
  { id: 'soft', label: 'Soft & Aesthetic', categories: ['Soft & Aesthetic'] },
  { id: 'vintage', label: 'Vintage & Retro', categories: ['Vintage & Retro'] },
  { id: 'scrapbook', label: 'Scrapbook & Journal', categories: ['Scrapbook & Journal'] },
  { id: 'editorial', label: 'Minimal & Editorial', categories: ['Editorial & Creative'] },
  { id: 'floral', label: 'Flowers & Nature', categories: ['Flowers & Nature'] },
  { id: 'dark', label: 'Dark & Monochrome', categories: ['Dark & Experimental'] },
];

const OCCASION_CHIPS: InspirationChip[] = [
  { id: 'all', label: 'All Occasions' },
  { id: 'birthday', label: 'Birthday', categories: ['Birthday & Celebration'] },
  { id: 'ethnic', label: 'Ethnic & Festive', categories: ['Ethnic & Indian Aesthetic'] },
  { id: 'travel', label: 'Travel Diaries', categories: ['Travel & Adventure'] },
  { id: 'couple', label: 'Couple & Romance', categories: ['Love & Special Moments'] },
  { id: 'friends', label: 'Friendship & Nights Out', categories: ['Friendship & Memories'] },
  { id: 'photodump', label: 'Photo Dump Walls', categories: ['Photo Dump'] },
];

const MOOD_CHIPS: InspirationChip[] = [
  { id: 'all', label: 'All Moods' },
  {
    id: 'dreamy',
    label: 'Dreamy & Romantic',
    feelingThemes: ['Love & Romance', 'Self-Love & Personal'],
  },
  {
    id: 'nostalgic',
    label: 'Nostalgic & Film',
    feelingThemes: ['Nostalgic & Deep'],
  },
  {
    id: 'playful',
    label: 'Playful & Candid',
    feelingThemes: ['Friendship', 'Photo Dump & Random'],
  },
  {
    id: 'celebration',
    label: 'Warm & Celebratory',
    feelingThemes: ['Birthday', 'Travel'],
  },
  {
    id: 'confident',
    label: 'Bold & Editorial',
    feelingThemes: ['Attitude & Confidence'],
  },
];

interface LayoutFilterOption {
  id: string;
  label: string;
  types: FrameLayoutType[];
}

const LAYOUT_STYLE_FILTERS: LayoutFilterOption[] = [
  { id: 'all', label: 'All Layouts', types: [] },
  { id: 'polaroid', label: 'Polaroid', types: ['polaroid'] },
  { id: 'torn-scrap', label: 'Scrapbook & Torn', types: ['torn-paper', 'scrapbook'] },
  { id: 'film', label: 'Film Strips', types: ['film-strip'] },
  { id: 'memory-wall', label: 'Collages & Walls', types: ['memory-wall', 'collage', 'grid', 'moodboard'] },
  { id: 'minimal', label: 'Minimal & Editorial', types: ['editorial', 'minimal', 'story'] },
  { id: 'news', label: 'Vintage Print & Mag', types: ['newspaper', 'magazine', 'film-poster'] },
  { id: 'retro-tech', label: 'Retro OS & CRT', types: ['retro-window', 'camera-viewfinder'] },
  { id: 'romance', label: 'Love Letter', types: ['love-letter'] },
  { id: 'travel', label: 'Postcard & Pass', types: ['postcard', 'boarding-pass'] },
  { id: 'music-card', label: 'Music Card', types: ['music-card'] },
];

const CREATIVE_INSPIRATION_PAIRINGS = [
  {
    id: 'pair-saree',
    title: 'Golden Hour Saree',
    frameId: 'df-ethnic-indian-aesthetic-marigold-saree-heirloom-plate',
    caption: 'Held softly in golden light',
    songHint: 'Heeriye · Soft Indian Indie',
    image: SCENE_IMAGES.ethnicSaree,
  },
  {
    id: 'pair-riviera',
    title: 'Riviera Postcard',
    frameId: 'df-travel-adventure-riviera-airmail-postcard',
    caption: 'Wish you were here',
    songHint: 'Every Summertime · Nostalgic Pop',
    image: SCENE_IMAGES.amalfiTravel,
  },
  {
    id: 'pair-film',
    title: 'Quiet Cafe Film Roll',
    frameId: 'df-soft-aesthetic-korean-matcha-minimal',
    caption: 'Soft mornings, quiet clarity',
    songHint: 'Glue Song · Bedroom Pop',
    image: SCENE_IMAGES.koreanCafe,
  },
];

const FALLBACK_SUGGESTED_TRACKS: BackgroundTrack[] = [
  {
    id: 'fallback-1',
    title: 'Glue Song (Acoustic Vibe)',
    artist: 'beabadoobee',
    previewUrl: '',
    artworkUrl: '',
    appleMusicUrl: '',
    vibe: 'Dreamy Bedroom Pop',
    moodStation: 'Bedroom Pop',
  },
  {
    id: 'fallback-2',
    title: 'Sofia',
    artist: 'Clairo',
    previewUrl: '',
    artworkUrl: '',
    appleMusicUrl: '',
    vibe: 'Nostalgic Indie',
    moodStation: 'Ethereal & Nostalgic',
  },
  {
    id: 'fallback-3',
    title: 'Every Summertime',
    artist: 'NIKI',
    previewUrl: '',
    artworkUrl: '',
    appleMusicUrl: '',
    vibe: 'Golden Romance',
    moodStation: 'Vintage & Romantic',
  },
  {
    id: 'fallback-4',
    title: 'Heeriye',
    artist: 'Jasleen Royal',
    previewUrl: '',
    artworkUrl: '',
    appleMusicUrl: '',
    vibe: 'Warm Indian Indie',
    moodStation: 'Cozy Indian Indie',
  },
];

const BATCH_SIZE = 20;

export const ExplorePage: React.FC<ExplorePageProps> = ({
  selectedCategory,
  onSelectCategory,
  favouriteIds,
  selectedFrameId = null,
  onToggleFavourite,
  onPreviewFrame,
  onUseFrame,
  onNavigate,
  onOpenCaptionMatcher,
}) => {
  const prefersReduced = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const discoverRef = useRef<HTMLElement>(null);
  const inspirationRef = useRef<HTMLElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const [dimension, setDimension] = useState<InspirationDimension>('aesthetic');
  const [selectedChipId, setSelectedChipId] = useState<string>('all');
  const [selectedSubMood, setSelectedSubMood] = useState<string | null>(null);
  const [selectedLayoutFilter, setSelectedLayoutFilter] = useState<string>('all');
  const [activeDiscoverLabel, setActiveDiscoverLabel] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Creative Corner local state
  const [captionInput, setCaptionInput] = useState('');
  const [activeFeelingTheme, setActiveFeelingTheme] =
    useState<CaptionFeelingTheme>('Love & Romance');
  const [copiedCaption, setCopiedCaption] = useState<string | null>(null);
  const [suggestedTracks, setSuggestedTracks] = useState<BackgroundTrack[]>([]);
  const [activeSongId, setActiveSongId] = useState<string | null>(null);

  // Parallax mouse & scroll values for hero collage
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 90, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 90, damping: 24 });

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroScrollLift = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const heroScrollFade = useTransform(scrollYProgress, [0, 0.9], [1, 0.65]);

  useEffect(() => {
    let mounted = true;
    fetchBackgroundTracks()
      .then((list) => {
        if (mounted && list.length > 0) {
          setSuggestedTracks(list.slice(0, 5));
        }
      })
      .catch(() => {
        // Fallback suggestions already provided silently
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(((e.clientX - rect.left) / rect.width - 0.5) * 10);
    mouseY.set(((e.clientY - rect.top) / rect.height - 0.5) * 7);
  };

  const resetHeroPointer = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Curated diverse Trending Showcase (8 distinct frame styles: polaroid, scrapbook, film, collage, minimal, vintage)
  const trendingFrames = useMemo(() => {
    const desiredOrder: FrameLayoutType[] = [
      'polaroid',
      'scrapbook',
      'film-strip',
      'collage',
      'minimal',
      'newspaper',
      'torn-paper',
      'postcard',
    ];
    const picked: DiscoverFrameTemplate[] = [];
    for (const layout of desiredOrder) {
      const match =
        DISCOVER_FRAME_TEMPLATES.find(
          (t) => t.layoutType === layout && t.trending && !picked.some((p) => p.id === t.id)
        ) ||
        DISCOVER_FRAME_TEMPLATES.find(
          (t) => t.layoutType === layout && !picked.some((p) => p.id === t.id)
        );
      if (match) picked.push(match);
    }
    return picked.slice(0, 8);
  }, []);

  const starterCreateTemplate = useMemo(
    () =>
      DISCOVER_FRAME_TEMPLATES.find(
        (t) => t.id === 'df-soft-aesthetic-coquette-silk-arch'
      ) ||
      trendingFrames[0] ||
      DISCOVER_FRAME_TEMPLATES[0],
    [trendingFrames]
  );

  const dimensionChips = useMemo(() => {
    if (dimension === 'occasion') return OCCASION_CHIPS;
    if (dimension === 'mood') return MOOD_CHIPS;
    return AESTHETIC_CHIPS;
  }, [dimension]);

  const activeChip = useMemo(
    () => dimensionChips.find((c) => c.id === selectedChipId) || dimensionChips[0],
    [dimensionChips, selectedChipId]
  );

  const activeCategoryMeta = useMemo(
    () => FRAME_CATEGORY_LIST.find((c) => c.id === selectedCategory) || null,
    [selectedCategory]
  );

  const activeLayoutOption = useMemo(
    () =>
      LAYOUT_STYLE_FILTERS.find((l) => l.id === selectedLayoutFilter) ||
      LAYOUT_STYLE_FILTERS[0],
    [selectedLayoutFilter]
  );

  const filteredFrames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DISCOVER_FRAME_TEMPLATES.filter((tpl) => {
      if (selectedCategory !== 'All' && !tpl.categories.includes(selectedCategory)) {
        return false;
      }
      if (selectedSubMood && tpl.subMood !== selectedSubMood) {
        return false;
      }
      if (activeChip && activeChip.id !== 'all') {
        if (
          activeChip.categories &&
          !tpl.categories.some((c) => activeChip.categories?.includes(c))
        ) {
          return false;
        }
        if (
          activeChip.feelingThemes &&
          (!tpl.feelingTheme || !activeChip.feelingThemes.includes(tpl.feelingTheme))
        ) {
          return false;
        }
      }
      if (
        activeLayoutOption.types.length > 0 &&
        !activeLayoutOption.types.includes(tpl.layoutType)
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        tpl.name,
        tpl.subMood,
        tpl.featuredCaption || '',
        tpl.feelingTheme || '',
        tpl.description,
        tpl.decorativeStyle,
        tpl.layoutType,
        ...tpl.categories,
        ...tpl.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [selectedCategory, selectedSubMood, activeChip, activeLayoutOption, searchQuery]);

  const visibleFrames = filteredFrames.slice(0, visibleCount);
  const hasMoreFrames = visibleCount < filteredFrames.length;

  const loadMoreFrames = () => {
    if (isLoadingMore || !hasMoreFrames) return;
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, filteredFrames.length));
      setIsLoadingMore(false);
    }, 180);
  };

  useEffect(() => {
    if (!hasMoreFrames || !sentinelRef.current) return;
    const el = sentinelRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMoreFrames();
        }
      },
      { rootMargin: '280px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  });

  const handleAutoCategorySelect = (cat: CuratedAutoCategory) => {
    onSelectCategory(cat.category);
    setSelectedSubMood(cat.subMood || null);
    setSelectedChipId('all');
    setSelectedLayoutFilter(cat.layoutFilter || 'all');
    setActiveDiscoverLabel(cat.label);
    setVisibleCount(BATCH_SIZE);
    inspirationRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDimensionChange = (nextDim: InspirationDimension) => {
    setDimension(nextDim);
    setSelectedChipId('all');
    onSelectCategory('All');
    setSelectedSubMood(null);
    setActiveDiscoverLabel(null);
    setVisibleCount(BATCH_SIZE);
  };

  const handleChipClick = (chip: InspirationChip) => {
    onSelectCategory('All');
    setSelectedSubMood(null);
    setActiveDiscoverLabel(null);
    setSelectedChipId((prev) => (prev === chip.id ? 'all' : chip.id));
    setVisibleCount(BATCH_SIZE);
  };

  const handleResetFilters = () => {
    onSelectCategory('All');
    setSelectedSubMood(null);
    setSelectedChipId('all');
    setSelectedLayoutFilter('all');
    setActiveDiscoverLabel(null);
    setSearchQuery('');
    setVisibleCount(BATCH_SIZE);
  };

  const handleSurpriseMe = () => {
    const pool = filteredFrames.length > 0 ? filteredFrames : DISCOVER_FRAME_TEMPLATES;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) {
      onPreviewFrame(picked);
    }
  };

  const activeFeelingGroup = useMemo(
    () =>
      FRAMES_WITH_FEELING.find((f) => f.theme === activeFeelingTheme) ||
      FRAMES_WITH_FEELING[0],
    [activeFeelingTheme]
  );

  const displayedSongs =
    suggestedTracks.length > 0 ? suggestedTracks : FALLBACK_SUGGESTED_TRACKS;

  const hasActiveFilter =
    selectedCategory !== 'All' ||
    selectedSubMood !== null ||
    selectedChipId !== 'all' ||
    selectedLayoutFilter !== 'all' ||
    Boolean(searchQuery.trim());

  const handlePlayTrackFromCorner = (track: BackgroundTrack) => {
    setActiveSongId(track.id);
    window.dispatchEvent(
      new CustomEvent('cutscene:select-track', {
        detail: { trackId: track.id, autoPlay: Boolean(track.previewUrl) },
      })
    );
  };

  const headlineWords = ['Every', 'Picture', 'Has', 'a', 'Story.'];

  return (
    <div className="relative z-10 pb-8">
      {/* 1. ANIMATED HERO SECTION */}
      <section
        ref={heroRef}
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={resetHeroPointer}
        className="relative min-h-[calc(100vh-5.5rem)] flex flex-col justify-center overflow-hidden px-4 sm:px-8 py-12 lg:py-16"
      >
        {/* Subtle Neutral Warm Beige, Lavender & Sage Atmospheric Wash */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none flex items-center justify-center"
        >
          <div
            className="ambient-wash w-[680px] h-[680px] rounded-full blur-3xl opacity-50"
            style={{
              background:
                'radial-gradient(circle, rgba(231,223,233,0.48) 0%, rgba(223,231,224,0.34) 44%, rgba(248,246,240,0) 76%)',
            }}
          />
        </div>

        {/* Soft Floating Decorative Botanical / Tape Motifs */}
        <motion.div
          aria-hidden="true"
          animate={prefersReduced ? undefined : { y: [0, -8, 0], rotate: [-8, -2, -8] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden lg:block pointer-events-none absolute top-14 left-[26%] opacity-55"
        >
          <StickerGraphic id="starlight" className="w-7 h-7" />
        </motion.div>
        <motion.div
          aria-hidden="true"
          animate={prefersReduced ? undefined : { y: [0, 7, 0], rotate: [10, 4, 10] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden lg:block pointer-events-none absolute bottom-16 right-[26%] opacity-50"
        >
          <StickerGraphic id="flower" className="w-8 h-8" />
        </motion.div>

        <div className="relative max-w-[1280px] mx-auto w-full min-h-[480px] lg:min-h-[580px] flex items-center justify-center">
          {/* Floating Collage of Distinct Frame Categories */}
          <motion.div
            style={
              prefersReduced
                ? undefined
                : { y: heroScrollLift, opacity: heroScrollFade }
            }
            className="hidden md:block absolute inset-0 pointer-events-none"
          >
            {HERO_PHOTOS.map((photo) => {
              const tpl =
                DISCOVER_FRAME_TEMPLATES.find((t) => t.id === photo.frameId) ||
                DISCOVER_FRAME_TEMPLATES[0];
              return (
                <HeroParallaxCard
                  key={photo.id}
                  photo={photo}
                  smoothX={smoothX}
                  smoothY={smoothY}
                  prefersReduced={Boolean(prefersReduced)}
                  onClick={() => onPreviewFrame(tpl)}
                />
              );
            })}
          </motion.div>

          {/* Center Editorial Introduction */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 max-w-xl mx-auto text-center px-6 sm:px-10 py-10 sm:py-11 rounded-[2rem] bg-[#FFFEFA]/86 backdrop-blur-md border border-[#DDD5C7]/85 shadow-[0_18px_52px_rgba(48,44,42,0.06)]"
          >
            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="font-decorative italic text-lg sm:text-xl text-[#5D4F63] mb-3"
            >
              Cutscene · Scrapbook &amp; Moodboard Atelier
            </motion.p>

            {/* Staggered Animated Headline Reveal */}
            <h1 className="font-display text-4xl sm:text-6xl lg:text-[3.9rem] leading-[1.06] tracking-tight text-[#302C2A] text-balance">
              {headlineWords.map((word, idx) => {
                const isEmphasis = word === 'Story.';
                return (
                  <motion.span
                    key={word}
                    initial={prefersReduced ? false : { opacity: 0, y: 14, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{
                      duration: 0.55,
                      delay: 0.14 + idx * 0.07,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`inline-block mr-[0.26em] last:mr-0 ${
                      isEmphasis
                        ? 'font-decorative italic font-normal text-[#4A5F5C]'
                        : ''
                    }`}
                  >
                    {word}
                  </motion.span>
                );
              })}
            </h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="font-body text-sm sm:text-base text-[#6C635E] mt-4 max-w-md mx-auto leading-relaxed"
            >
              Discover beautiful frames, find your aesthetic, and turn your
              favourite moments into something unforgettable.
            </motion.p>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.56, ease: [0.16, 1, 0.3, 1] }}
              className="mt-7 flex flex-wrap items-center justify-center gap-3"
            >
              <MagneticButton
                type="button"
                rippleTone="light"
                hoverScale={1.03}
                tapScale={0.96}
                onClick={() =>
                  discoverRef.current?.scrollIntoView({ behavior: 'smooth' })
                }
                className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[#4A5F5C] hover:bg-[#3A4D4A] text-[#FAF8F4] font-ui text-sm font-semibold shadow-[0_10px_26px_rgba(74,95,92,0.22)] transition-colors cursor-pointer"
              >
                <span>Explore Frames</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </MagneticButton>

              <MagneticButton
                type="button"
                rippleTone="lavender"
                hoverScale={1.02}
                tapScale={0.96}
                onClick={() => onUseFrame(starterCreateTemplate)}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#EFE9DC]/80 hover:bg-[#E7DFE9]/75 text-[#302C2A] border border-[#DDD5C7] font-ui text-sm font-semibold transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#5D4F63]" />
                <span>Create Your Own</span>
              </MagneticButton>
            </motion.div>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="mt-5 font-ui text-xs text-[#6C635E]"
            >
              {DISCOVER_FRAME_TEMPLATES.length} curated frames · 12 aesthetics ·{' '}
              <button
                type="button"
                onClick={() => onNavigate('cutscene')}
                className="text-[#4A5F5C] font-semibold hover:underline cursor-pointer"
              >
                Watch 36-Frame Cutscene
              </button>
            </motion.p>
          </motion.div>
        </div>

        {/* Mobile Staggered Scrapbook Strip */}
        <div className="md:hidden mt-6 grid grid-cols-3 gap-2.5 max-w-md mx-auto w-full">
          {HERO_PHOTOS.slice(0, 3).map((photo, i) => {
            const tpl =
              DISCOVER_FRAME_TEMPLATES.find((t) => t.id === photo.frameId) ||
              DISCOVER_FRAME_TEMPLATES[0];
            return (
              <motion.div
                key={photo.id}
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.2 + i * 0.08 }}
              >
                <TactileButton
                  type="button"
                  tapScale={0.94}
                  rippleTone="lavender"
                  onClick={() => onPreviewFrame(tpl)}
                  style={{
                    transform: `rotate(${i === 0 ? -3 : i === 2 ? 3 : 0}deg)`,
                  }}
                  className="w-full bg-[#FFFEFA] p-1.5 pb-2.5 rounded-xl border border-[#DDD5C7] shadow-sm text-left cursor-pointer"
                >
                  <div className="aspect-[3/4] rounded-lg overflow-hidden">
                    <EditorialPhoto
                      src={photo.src}
                      alt={photo.alt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="font-decorative italic text-[11px] text-[#302C2A] truncate mt-1.5 text-center">
                    {photo.caption}
                  </p>
                </TactileButton>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 2. DISCOVER SECTION — "Find Your Aesthetic." Horizontally Auto-Scrolling Gallery */}
      <section
        id="discover-section"
        ref={discoverRef}
        className="py-14 sm:py-16 border-t border-[#DDD5C7] bg-[#EFE9DC]/38 scroll-mt-16"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <p className="font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[#4A5F5C]">
              12 Curated Moods
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-[#302C2A] mt-1 text-balance">
              Find Your Aesthetic.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <p className="hidden md:block font-body text-xs text-[#6C635E]">
              Hover or drag to pause · tap a category to explore its frames
            </p>
            <TactileButton
              type="button"
              tapScale={0.96}
              rippleTone="sage"
              onClick={() => onNavigate('categories')}
              className="font-ui text-xs font-semibold text-[#4A5F5C] hover:text-[#302C2A] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>All Categories</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </TactileButton>
          </div>
        </div>

        <AutoScrollingCategoryTrack
          items={EXPLORE_AUTO_CATEGORIES}
          prefersReduced={Boolean(prefersReduced)}
          onSelect={handleAutoCategorySelect}
        />
      </section>

      {/* 3. INTERACTIVE FRAME GALLERY — Pinterest-Style Masonry Inspirations */}
      <section
        id="trending-frames"
        className="max-w-[1280px] mx-auto px-4 sm:px-8 py-14 sm:py-16 border-t border-[#DDD5C7]"
      >
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8"
        >
          <div>
            <p className="font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[#5D4F63]">
              Interactive Frame Gallery
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-[#302C2A] mt-1 text-balance">
              Handpicked Frame Inspirations
            </h2>
            <p className="font-body text-sm text-[#6C635E] mt-1.5 max-w-xl">
              Polaroids, washi-taped scrapbooks, 35mm film strips, multi-photo
              collages, minimal gallery mats, and vintage prints in varied proportions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <TactileButton
              type="button"
              tapScale={0.96}
              rippleTone="lavender"
              onClick={() => onNavigate('cutscene')}
              className="px-4 py-2 rounded-xl bg-[#E7DFE9]/65 hover:bg-[#E7DFE9] border border-[#DDD5C7] font-ui text-xs font-semibold text-[#5D4F63] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Film className="w-3.5 h-3.5" />
              <span>36-Frame Cutscene</span>
            </TactileButton>

            <TactileButton
              type="button"
              tapScale={0.96}
              rippleTone="sage"
              onClick={() =>
                inspirationRef.current?.scrollIntoView({ behavior: 'smooth' })
              }
              className="px-4 py-2 rounded-xl bg-[#FFFEFA] border border-[#DDD5C7] hover:border-[#A8B9AB] font-ui text-xs font-semibold text-[#302C2A] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>Browse Full Library ({DISCOVER_FRAME_TEMPLATES.length})</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#4A5F5C]" />
            </TactileButton>
          </div>
        </motion.div>

        <div className="columns-2 md:columns-3 lg:columns-4 gap-4 sm:gap-5">
          {trendingFrames.map((tpl, idx) => (
            <DiscoverFrameCard
              key={tpl.id}
              template={tpl}
              index={idx}
              isSaved={favouriteIds.includes(tpl.id)}
              isSelected={selectedFrameId === tpl.id}
              onPreview={onPreviewFrame}
              onUseFrame={onUseFrame}
              onToggleSave={onToggleFavourite}
              onFindSimilar={(t) => {
                onSelectCategory(t.categories[0]);
                setSelectedSubMood(null);
                setActiveDiscoverLabel(null);
                inspirationRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
            />
          ))}
        </div>
      </section>

      {/* 4. FULL FILTERABLE PINBOARD GALLERY */}
      <section
        id="explore-more-inspiration"
        ref={inspirationRef}
        className="max-w-[1280px] mx-auto px-4 sm:px-8 py-14 border-t border-[#DDD5C7]"
      >
        <div id="explore-gallery" className="scroll-mt-20" />

        {/* Header + Search + Surprise Me */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <p className="font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[#4A5F5C]">
              Explore Full Moodboard
            </p>
            <div className="flex flex-wrap items-baseline gap-3 mt-1">
              <h2 className="font-display text-3xl sm:text-4xl text-[#302C2A] text-balance">
                {activeDiscoverLabel
                  ? activeDiscoverLabel
                  : activeCategoryMeta
                  ? activeCategoryMeta.title
                  : activeChip.id !== 'all'
                  ? activeChip.label
                  : 'All Frame Inspirations'}
              </h2>
              <span className="font-ui text-xs text-[#6C635E] tabular-nums">
                {filteredFrames.length}{' '}
                {filteredFrames.length === 1 ? 'frame' : 'frames'}
              </span>
            </div>
            <p className="font-body text-sm text-[#6C635E] mt-1">
              {activeCategoryMeta
                ? activeCategoryMeta.subtitle
                : 'Filter by aesthetic, occasion, mood, or layout architecture.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-[#4A5F5C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(BATCH_SIZE);
                }}
                placeholder="Search frames, vibes, songs..."
                aria-label="Search inspiration frames"
                className="h-10 pl-9 pr-3.5 rounded-xl bg-[#FFFEFA] border border-[#DDD5C7] text-xs font-body text-[#302C2A] placeholder:text-[#6C635E]/65 focus:outline-none focus:ring-2 focus:ring-[#4A5F5C]/25 w-full sm:w-56"
              />
            </div>

            <TactileButton
              type="button"
              rippleTone="lavender"
              onClick={handleSurpriseMe}
              className="h-10 px-4 rounded-xl bg-[#E7DFE9]/80 hover:bg-[#E7DFE9] text-[#302C2A] border border-[#DDD5C7] font-ui text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Shuffle className="w-3.5 h-3.5 text-[#5D4F63]" />
              <span>Surprise Me</span>
            </TactileButton>
          </div>
        </div>

        {/* Clean Segmented Filter Strip */}
        <div className="bg-[#FFFEFA] rounded-3xl border border-[#DDD5C7] p-4 sm:p-5 mb-7 space-y-3.5 shadow-[0_4px_18px_rgba(48,44,42,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Organize inspiration by"
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F3EFE6] border border-[#DDD5C7]"
            >
              {[
                { id: 'aesthetic' as const, label: 'By Aesthetic' },
                { id: 'occasion' as const, label: 'By Occasion' },
                { id: 'mood' as const, label: 'By Mood' },
              ].map((tab) => {
                const active = dimension === tab.id;
                return (
                  <TactileButton
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    tapScale={0.95}
                    rippleTone={active ? 'light' : 'sage'}
                    onClick={() => handleDimensionChange(tab.id)}
                    className={`relative px-3.5 py-1.5 rounded-lg font-ui text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? 'text-[#FAF8F4]'
                        : 'text-[#6C635E] hover:text-[#302C2A]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="inspiration-dimension-pill"
                        transition={SLIDE_INDICATOR_SPRING}
                        className="absolute inset-0 rounded-lg bg-[#4A5F5C]"
                      />
                    )}
                    <span className="relative z-[1]">{tab.label}</span>
                  </TactileButton>
                );
              })}
            </div>

            {hasActiveFilter && (
              <TactileButton
                type="button"
                tapScale={0.94}
                rippleTone="lavender"
                onClick={handleResetFilters}
                className="px-3 py-1.5 rounded-xl bg-[#E7DFE9]/80 hover:bg-[#E7DFE9] text-[#5D4F63] font-ui text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </TactileButton>
            )}
          </div>

          {/* Primary Dimension Chips */}
          <DraggableHorizontalScroll className="flex items-center gap-2 py-0.5">
            {dimensionChips.map((chip) => {
              const active =
                selectedCategory === 'All' && selectedChipId === chip.id;
              return (
                <TactileButton
                  key={chip.id}
                  type="button"
                  tapScale={0.95}
                  rippleTone={active ? 'light' : 'sage'}
                  onClick={() => handleChipClick(chip)}
                  className={`relative px-3.5 py-2 rounded-xl font-ui text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'text-[#302C2A]'
                      : 'bg-[#F8F6F0] border border-[#DDD5C7] text-[#6C635E] hover:text-[#302C2A] hover:border-[#A8B9AB]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="inspiration-chip-highlight"
                      transition={SLIDE_INDICATOR_SPRING}
                      className="absolute inset-0 rounded-xl bg-[#DFE7E0] border border-[#A8B9AB]"
                    />
                  )}
                  <span className="relative z-[1]">{chip.label}</span>
                </TactileButton>
              );
            })}
          </DraggableHorizontalScroll>

          {/* Sub-mood row when a master category is active */}
          {activeCategoryMeta && (
            <DraggableHorizontalScroll className="flex items-center gap-1.5 pt-1 border-t border-[#DDD5C7]/60">
              <span className="font-ui text-[10px] font-semibold uppercase tracking-wider text-[#4A5F5C] whitespace-nowrap mr-1">
                {activeCategoryMeta.title}:
              </span>
              <TactileButton
                type="button"
                tapScale={0.95}
                onClick={() => {
                  setSelectedSubMood(null);
                  setVisibleCount(BATCH_SIZE);
                }}
                className={`px-2.5 py-1 rounded-lg font-ui text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  !selectedSubMood
                    ? 'bg-[#4A5F5C] text-[#FAF8F4]'
                    : 'bg-[#F8F6F0] border border-[#DDD5C7] text-[#6C635E]'
                }`}
              >
                All
              </TactileButton>
              {activeCategoryMeta.subMoods.slice(0, 10).map((sm) => {
                const active = selectedSubMood === sm;
                return (
                  <TactileButton
                    key={sm}
                    type="button"
                    tapScale={0.95}
                    onClick={() => {
                      setSelectedSubMood(active ? null : sm);
                      setVisibleCount(BATCH_SIZE);
                    }}
                    className={`px-2.5 py-1 rounded-lg font-ui text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#E7DFE9] text-[#5D4F63] font-semibold border border-[#C6B8CD]'
                        : 'bg-[#F8F6F0] border border-[#DDD5C7] text-[#6C635E] hover:text-[#302C2A]'
                    }`}
                  >
                    {sm}
                  </TactileButton>
                );
              })}
            </DraggableHorizontalScroll>
          )}

          {/* Layout Style Strip */}
          <DraggableHorizontalScroll className="flex items-center gap-1.5 pt-2 border-t border-[#DDD5C7]/60">
            <span className="font-ui text-[10px] font-semibold uppercase tracking-wider text-[#6C635E] whitespace-nowrap mr-1">
              Layout:
            </span>
            {LAYOUT_STYLE_FILTERS.map((opt) => {
              const active = selectedLayoutFilter === opt.id;
              return (
                <TactileButton
                  key={opt.id}
                  type="button"
                  tapScale={0.95}
                  rippleTone="lavender"
                  onClick={() => {
                    setSelectedLayoutFilter(opt.id);
                    setVisibleCount(BATCH_SIZE);
                  }}
                  className={`relative px-2.5 py-1.5 rounded-lg font-ui text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'text-[#5D4F63] font-semibold'
                      : 'text-[#6C635E] hover:bg-[#F3EFE6] hover:text-[#302C2A]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="explore-layout-highlight"
                      transition={SLIDE_INDICATOR_SPRING}
                      className="absolute inset-0 rounded-lg bg-[#E7DFE9]"
                    />
                  )}
                  <span className="relative z-[1]">{opt.label}</span>
                </TactileButton>
              );
            })}
          </DraggableHorizontalScroll>
        </div>

        {/* Masonry Gallery */}
        {filteredFrames.length === 0 ? (
          <div className="bg-[#FFFEFA] rounded-3xl border border-[#DDD5C7] p-12 text-center">
            <p className="font-display text-2xl text-[#302C2A] mb-2">
              No frames matched your current filter
            </p>
            <p className="font-body text-sm text-[#6C635E] mb-5">
              Clear your filter or try a different aesthetic, occasion, or mood.
            </p>
            <TactileButton
              type="button"
              rippleTone="light"
              onClick={handleResetFilters}
              className="px-5 py-2.5 rounded-xl bg-[#4A5F5C] text-[#FAF8F4] font-ui text-xs font-semibold cursor-pointer"
            >
              Show All {DISCOVER_FRAME_TEMPLATES.length} Frames
            </TactileButton>
          </div>
        ) : (
          <>
            <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 sm:gap-5">
              {visibleFrames.map((tpl, idx) => (
                <DiscoverFrameCard
                  key={tpl.id}
                  template={tpl}
                  index={idx}
                  isSaved={favouriteIds.includes(tpl.id)}
                  isSelected={selectedFrameId === tpl.id}
                  onPreview={onPreviewFrame}
                  onUseFrame={onUseFrame}
                  onToggleSave={onToggleFavourite}
                  onFindSimilar={(t) => {
                    onSelectCategory(t.categories[0]);
                    setSelectedSubMood(null);
                    setActiveDiscoverLabel(null);
                  }}
                />
              ))}
            </div>

            {hasMoreFrames ? (
              <div
                ref={sentinelRef}
                className="pt-8 pb-4 flex flex-col items-center gap-3"
              >
                {isLoadingMore && (
                  <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-48 rounded-2xl bg-[#EFE9DC] animate-pulse"
                      />
                    ))}
                  </div>
                )}
                <TactileButton
                  type="button"
                  rippleTone="sage"
                  onClick={loadMoreFrames}
                  className="px-7 py-2.5 rounded-xl bg-[#FFFEFA] border border-[#DDD5C7] hover:border-[#4A5F5C] font-ui text-xs font-semibold text-[#4A5F5C] cursor-pointer transition-colors shadow-xs"
                >
                  {isLoadingMore
                    ? 'Loading more frames...'
                    : `Load More Inspiration (${
                        filteredFrames.length - visibleFrames.length
                      } remaining)`}
                </TactileButton>
                <p className="font-ui text-[11px] text-[#6C635E] tabular-nums">
                  Showing {visibleFrames.length} of {filteredFrames.length} frames
                </p>
              </div>
            ) : (
              <div className="pt-8 text-center">
                <p className="font-decorative italic text-base text-[#4A5F5C]">
                  You’ve explored all {filteredFrames.length} matching frames
                </p>
              </div>
            )}
          </>
        )}
      </section>

      {/* 5. HOW IT WORKS — Animated 3-Step Section */}
      <HowItWorksSection
        onExploreFrames={() =>
          inspirationRef.current?.scrollIntoView({ behavior: 'smooth' })
        }
        onBrowseMoods={() =>
          discoverRef.current?.scrollIntoView({ behavior: 'smooth' })
        }
        onStartCreating={() => onUseFrame(starterCreateTemplate)}
      />

      {/* 6. CREATIVE CORNER — Captions, Songs & Creative Pairings */}
      <section
        id="creative-corner"
        className="border-t border-[#DDD5C7] bg-[#EFE9DC]/45 py-14 sm:py-16"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <p className="font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[#5D4F63]">
                Words, Soundtrack &amp; Prompts
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#302C2A] mt-1 text-balance">
                Pair the Right Words &amp; Song
              </h2>
              <p className="font-body text-sm text-[#6C635E] mt-1">
                Match a caption to the right frame or cue Cutscene’s vinyl
                soundtrack while you design.
              </p>
            </div>

            <TactileButton
              type="button"
              tapScale={0.95}
              rippleTone="light"
              onClick={() =>
                onOpenCaptionMatcher(captionInput.trim() || undefined)
              }
              className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-[#4A5F5C] hover:bg-[#3A4D4A] text-[#FAF8F4] font-ui text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Open Full Caption Matcher</span>
            </TactileButton>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Column 1: Matching Captions (5 cols) */}
            <div className="lg:col-span-5 bg-[#FFFEFA] rounded-3xl border border-[#DDD5C7] p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-[0_4px_18px_rgba(48,44,42,0.035)]">
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-[#E7DFE9] text-[#5D4F63] flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl text-[#302C2A]">
                      Matching Captions
                    </h3>
                    <p className="font-body text-xs text-[#6C635E]">
                      Find frames from a line, or copy a feeling.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onOpenCaptionMatcher(
                      captionInput.trim() || 'Wish I could pause this moment'
                    );
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={captionInput}
                    onChange={(e) => setCaptionInput(e.target.value)}
                    placeholder="Type a caption or vibe..."
                    aria-label="Enter caption to match frames"
                    className="flex-1 h-10 px-3.5 rounded-xl bg-[#F8F6F0] border border-[#DDD5C7] font-body text-xs text-[#302C2A] focus:outline-none focus:ring-2 focus:ring-[#4A5F5C]/25"
                  />
                  <TactileButton
                    type="submit"
                    rippleTone="light"
                    className="h-10 px-3.5 rounded-xl bg-[#4A5F5C] text-[#FAF8F4] font-ui text-xs font-semibold cursor-pointer shrink-0"
                  >
                    Match
                  </TactileButton>
                  <TactileButton
                    type="button"
                    rippleTone="lavender"
                    onClick={() => {
                      const rnd = getRandomFeelingCaption(activeFeelingTheme);
                      setCaptionInput(rnd.text);
                    }}
                    aria-label="Random caption prompt"
                    className="h-10 w-10 rounded-xl bg-[#E7DFE9] text-[#5D4F63] flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Dice5 className="w-4 h-4" />
                  </TactileButton>
                </form>

                <DraggableHorizontalScroll className="flex items-center gap-1.5">
                  {FRAMES_WITH_FEELING.slice(0, 6).map((group) => {
                    const active = activeFeelingTheme === group.theme;
                    return (
                      <button
                        key={group.theme}
                        type="button"
                        onClick={() => setActiveFeelingTheme(group.theme)}
                        className={`px-2.5 py-1 rounded-lg font-ui text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#4A5F5C] text-[#FAF8F4]'
                            : 'bg-[#F8F6F0] border border-[#DDD5C7] text-[#6C635E] hover:text-[#302C2A]'
                        }`}
                      >
                        {group.theme}
                      </button>
                    );
                  })}
                </DraggableHorizontalScroll>

                <div className="space-y-2">
                  {activeFeelingGroup.sampleCaptions.slice(0, 4).map((line) => {
                    const isCopied = copiedCaption === line;
                    return (
                      <div
                        key={line}
                        className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#F8F6F0] border border-[#DDD5C7]/85"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenCaptionMatcher(line)}
                          className="text-left font-decorative italic text-base text-[#302C2A] hover:text-[#4A5F5C] truncate cursor-pointer flex-1"
                        >
                          “{line}”
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(line);
                            setCopiedCaption(line);
                            setTimeout(() => setCopiedCaption(null), 1500);
                          }}
                          aria-label={`Copy caption ${line}`}
                          className="p-1.5 rounded-lg bg-[#FFFEFA] border border-[#DDD5C7] text-[#4A5F5C] hover:border-[#4A5F5C] cursor-pointer shrink-0"
                        >
                          {isCopied ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Column 2: Song Suggestions (4 cols) */}
            <div className="lg:col-span-4 bg-[#FFFEFA] rounded-3xl border border-[#DDD5C7] p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-[0_4px_18px_rgba(48,44,42,0.035)]">
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-[#DFE7E0] text-[#4A5F5C] flex items-center justify-center shrink-0">
                    <Music className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl text-[#302C2A]">
                      Song Suggestions
                    </h3>
                    <p className="font-body text-xs text-[#6C635E]">
                      Tap a track to cue Cutscene Vinyl Radio.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  {displayedSongs.slice(0, 4).map((track) => {
                    const active = activeSongId === track.id;
                    return (
                      <TactileButton
                        key={track.id}
                        type="button"
                        tapScale={0.97}
                        rippleTone="sage"
                        onClick={() => handlePlayTrackFromCorner(track)}
                        className={`w-full p-2.5 rounded-xl border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#DFE7E0]/75 border-[#4A5F5C]'
                            : 'bg-[#F8F6F0] border-[#DDD5C7]/85 hover:border-[#A8B9AB]'
                        }`}
                      >
                        <div className="w-9 h-9 rounded-lg overflow-hidden bg-[#E7DFE9] border border-[#DDD5C7] flex items-center justify-center shrink-0">
                          {track.artworkUrl ? (
                            <img
                              src={track.artworkUrl}
                              alt={track.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Disc3 className="w-4 h-4 text-[#5D4F63]" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-ui text-xs font-semibold text-[#302C2A] truncate">
                            {track.title}
                          </p>
                          <p className="font-body text-[11px] text-[#6C635E] truncate">
                            {track.artist} · {track.vibe}
                          </p>
                        </div>
                        <span className="w-7 h-7 rounded-full bg-[#FFFEFA] border border-[#DDD5C7] text-[#4A5F5C] flex items-center justify-center shrink-0">
                          <Play className="w-3 h-3 ml-0.5" />
                        </span>
                      </TactileButton>
                    );
                  })}
                </div>
              </div>

              <p className="font-ui text-[11px] text-[#6C635E]">
                Every frame inside the studio also suggests 5 tailored Indian &amp;
                international tracks.
              </p>
            </div>

            {/* Column 3: Creative Inspiration Pairings (3 cols) */}
            <div className="lg:col-span-3 bg-[#FFFEFA] rounded-3xl border border-[#DDD5C7] p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-[0_4px_18px_rgba(48,44,42,0.035)]">
              <div className="space-y-3.5">
                <div>
                  <h3 className="font-display text-xl text-[#302C2A]">
                    Moodboard Recipes
                  </h3>
                  <p className="font-body text-xs text-[#6C635E]">
                    Ready-to-try frame + caption + song recipes.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {CREATIVE_INSPIRATION_PAIRINGS.map((pair) => {
                    const tpl =
                      DISCOVER_FRAME_TEMPLATES.find((t) => t.id === pair.frameId) ||
                      DISCOVER_FRAME_TEMPLATES[0];
                    return (
                      <TactileButton
                        key={pair.id}
                        type="button"
                        tapScale={0.97}
                        rippleTone="lavender"
                        onClick={() => onPreviewFrame(tpl)}
                        className="w-full p-2.5 rounded-2xl bg-[#F8F6F0] border border-[#DDD5C7]/85 hover:border-[#A8B9AB] flex items-center gap-3 text-left cursor-pointer transition-colors group"
                      >
                        <div className="w-12 h-14 rounded-xl overflow-hidden border border-[#DDD5C7] shrink-0">
                          <EditorialPhoto
                            src={pair.image}
                            alt={pair.title}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-sm text-[#302C2A] truncate">
                            {pair.title}
                          </p>
                          <p className="font-decorative italic text-xs text-[#5D4F63] truncate">
                            “{pair.caption}”
                          </p>
                          <p className="font-ui text-[10px] text-[#6C635E] truncate mt-0.5">
                            {pair.songHint}
                          </p>
                        </div>
                      </TactileButton>
                    );
                  })}
                </div>
              </div>

              <TactileButton
                type="button"
                tapScale={0.96}
                rippleTone="sage"
                onClick={handleSurpriseMe}
                className="w-full py-2.5 rounded-xl bg-[#DFE7E0]/75 hover:bg-[#DFE7E0] text-[#302C2A] font-ui text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5 text-[#4A5F5C]" />
                <span>Pick a Random Frame</span>
              </TactileButton>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FINAL CALL TO ACTION */}
      <FinalCtaSection
        onStartCreating={() => onUseFrame(starterCreateTemplate)}
        onExploreCutscene={() => onNavigate('cutscene')}
        onOpenCaptionMatcher={() => onOpenCaptionMatcher()}
      />
    </div>
  );
};

/* ---------------- Auto-Scrolling Category Gallery ---------------- */

interface AutoScrollingCategoryTrackProps {
  items: CuratedAutoCategory[];
  prefersReduced: boolean;
  onSelect: (cat: CuratedAutoCategory) => void;
}

const AutoScrollingCategoryTrack: React.FC<AutoScrollingCategoryTrackProps> = ({
  items,
  prefersReduced,
  onSelect,
}) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const isPausedRef = useRef(false);
  const isVisibleRef = useRef(true);
  const dragStartXRef = useRef<number | null>(null);
  const dragStartOffsetRef = useRef(0);
  const movedDistanceRef = useRef(0);
  const halfWidthRef = useRef(0);

  useEffect(() => {
    const track = trackRef.current;
    const viewport = viewportRef.current;
    if (!track || !viewport || prefersReduced) return;

    const measure = () => {
      halfWidthRef.current = track.scrollWidth / 2;
    };
    measure();
    window.addEventListener('resize', measure);

    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(viewport);

    let rafId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      const dt = Math.min(48, now - lastTs);
      lastTs = now;

      if (
        !isPausedRef.current &&
        isVisibleRef.current &&
        halfWidthRef.current > 0
      ) {
        offsetRef.current += dt * 0.044;
        if (offsetRef.current >= halfWidthRef.current) {
          offsetRef.current -= halfWidthRef.current;
        }
        track.style.transform = `translate3d(${-offsetRef.current}px, 0, 0)`;
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [prefersReduced]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    isPausedRef.current = true;
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = offsetRef.current;
    movedDistanceRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      prefersReduced ||
      dragStartXRef.current === null ||
      !trackRef.current
    )
      return;
    const dx = e.clientX - dragStartXRef.current;
    movedDistanceRef.current = Math.max(
      movedDistanceRef.current,
      Math.abs(dx)
    );
    let next = dragStartOffsetRef.current - dx;
    const half = halfWidthRef.current || trackRef.current.scrollWidth / 2;
    if (half > 0) {
      while (next < 0) next += half;
      while (next >= half) next -= half;
    }
    offsetRef.current = next;
    trackRef.current.style.transform = `translate3d(${-next}px, 0, 0)`;
  };

  const handlePointerUp = () => {
    dragStartXRef.current = null;
    isPausedRef.current = false;
  };

  if (prefersReduced) {
    return (
      <DraggableHorizontalScroll className="flex gap-4 px-4 sm:px-8 pb-2">
        {items.map((item) => (
          <CategoryMarqueeCard
            key={item.id}
            item={item}
            onClick={() => onSelect(item)}
          />
        ))}
      </DraggableHorizontalScroll>
    );
  }

  return (
    <div
      ref={viewportRef}
      onMouseEnter={() => {
        isPausedRef.current = true;
      }}
      onMouseLeave={() => {
        dragStartXRef.current = null;
        isPausedRef.current = false;
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative overflow-hidden select-none touch-pan-y cursor-grab active:cursor-grabbing"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 z-10 bg-gradient-to-r from-[#F8F6F0] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 z-10 bg-gradient-to-l from-[#F8F6F0] to-transparent"
      />

      <div
        ref={trackRef}
        style={{ willChange: 'transform' }}
        className="flex w-max gap-4 px-4 py-1"
      >
        {[...items, ...items].map((item, idx) => (
          <CategoryMarqueeCard
            key={`${item.id}-${idx}`}
            item={item}
            onClick={() => {
              if (movedDistanceRef.current < 8) {
                onSelect(item);
              }
            }}
          />
        ))}
      </div>
    </div>
  );
};

const CategoryMarqueeCard: React.FC<{
  item: CuratedAutoCategory;
  onClick: () => void;
}> = ({ item, onClick }) => (
  <motion.button
    type="button"
    whileHover={{ y: -4 }}
    whileTap={{ scale: 0.96, transition: TACTILE_SPRING }}
    onClick={onClick}
    className="w-[205px] sm:w-[235px] shrink-0 rounded-2xl bg-[#FFFEFA] border border-[#DDD5C7] hover:border-[#A8B9AB] p-2.5 text-left shadow-[0_4px_16px_rgba(48,44,42,0.045)] hover:shadow-[0_14px_30px_rgba(74,95,92,0.12)] transition-shadow cursor-pointer group"
  >
    <div
      className="relative aspect-[4/3] rounded-xl overflow-hidden mb-2.5"
      style={{ backgroundColor: item.tintBg }}
    >
      <EditorialPhoto
        src={item.image}
        alt={item.label}
        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-107"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#302C2A]/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />
    </div>
    <div className="px-1 pb-0.5">
      <p
        className="font-display text-base text-[#302C2A] group-hover:text-[#4A5F5C] transition-colors truncate"
      >
        {item.label}
      </p>
      <p className="font-body text-[11px] text-[#6C635E] truncate mt-0.5">
        {item.subtitle}
      </p>
    </div>
  </motion.button>
);

/* ---------------- Hero Floating Collage Frames ---------------- */

interface HeroParallaxCardProps {
  photo: FloatingHeroPhoto;
  smoothX: ReturnType<typeof useSpring>;
  smoothY: ReturnType<typeof useSpring>;
  prefersReduced: boolean;
  onClick: () => void;
}

const HeroParallaxCard: React.FC<HeroParallaxCardProps> = ({
  photo,
  smoothX,
  smoothY,
  prefersReduced,
  onClick,
}) => {
  const x = useTransform(smoothX, (val) => val * photo.depth);
  const y = useTransform(smoothY, (val) => val * photo.depth);

  const renderLookFrame = () => {
    switch (photo.look) {
      case 'scrapbook-tape':
        return (
          <div className="relative bg-[#FAF7EE] p-2.5 pb-4 rounded-xl border border-[#DDD5C7] shadow-[0_16px_36px_rgba(48,44,42,0.12)]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 w-14 h-3.5 -rotate-3 opacity-90 z-10 shadow-xs"
              style={{
                background:
                  'repeating-linear-gradient(45deg, rgba(168,185,171,0.85) 0 6px, rgba(231,223,233,0.85) 6px 12px)',
              }}
            />
            <div className={`w-full overflow-hidden rounded-lg bg-[#F3EFE6] ${photo.aspect}`}>
              <EditorialPhoto
                src={photo.src}
                alt={photo.alt}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <p className="font-decorative italic text-xs text-[#302C2A]/85 text-center mt-2 truncate">
              {photo.caption}
            </p>
          </div>
        );

      case 'film-strip':
        return (
          <div className="relative bg-[#222022] px-4 py-2.5 rounded-lg border border-[#3B373B] shadow-[0_18px_40px_rgba(30,26,28,0.22)]">
            <div className={`w-full overflow-hidden rounded-sm ${photo.aspect}`}>
              <EditorialPhoto
                src={photo.src}
                alt={photo.alt}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <p className="font-mono text-[10px] tracking-widest text-[#E2B87A] text-center mt-2 truncate">
              {photo.caption}
            </p>
          </div>
        );

      case 'arch':
        return (
          <div className="bg-[#FFFEFA] p-2 pb-3 rounded-t-full rounded-b-xl border border-[#DDD5C7] shadow-[0_16px_38px_rgba(48,44,42,0.11)]">
            <div
              className={`w-full overflow-hidden rounded-t-full rounded-b-md bg-[#F3EFE6] ${photo.aspect}`}
            >
              <EditorialPhoto
                src={photo.src}
                alt={photo.alt}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <p className="font-decorative italic text-xs text-[#302C2A]/85 text-center mt-2 truncate">
              {photo.caption}
            </p>
          </div>
        );

      case 'heirloom':
        return (
          <div className="bg-[#F4EDE0] p-2.5 pb-3 rounded-2xl border-2 border-[#CBB27D] shadow-[0_16px_38px_rgba(78,58,28,0.14)]">
            <div className={`w-full overflow-hidden rounded-xl bg-[#EFE9DC] ${photo.aspect}`}>
              <EditorialPhoto
                src={photo.src}
                alt={photo.alt}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <p className="font-decorative italic text-xs text-[#4A3B28] text-center mt-2 truncate">
              {photo.caption}
            </p>
          </div>
        );

      case 'postcard':
        return (
          <div className="bg-[#FAF6EC] p-2 pb-3 rounded-lg border border-dashed border-[#B7A994] shadow-[0_16px_36px_rgba(48,44,42,0.11)]">
            <div className={`w-full overflow-hidden rounded ${photo.aspect}`}>
              <EditorialPhoto
                src={photo.src}
                alt={photo.alt}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <p className="font-mono text-[10px] tracking-wider text-[#5A4B3C] text-center mt-2 truncate">
              {photo.caption}
            </p>
          </div>
        );

      case 'polaroid':
      default:
        return (
          <div className="bg-[#FFFEFA] p-2 pb-4 rounded-xl border border-[#DDD5C7] shadow-[0_18px_42px_rgba(48,44,42,0.12)]">
            <div className={`w-full overflow-hidden rounded-lg bg-[#F3EFE6] ${photo.aspect}`}>
              <EditorialPhoto
                src={photo.src}
                alt={photo.alt}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <p className="font-decorative italic text-xs text-[#302C2A]/85 text-center mt-2 truncate">
              {photo.caption}
            </p>
          </div>
        );
    }
  };

  return (
    <motion.div
      style={prefersReduced ? undefined : { x, y }}
      initial={
        prefersReduced
          ? false
          : { opacity: 0, scale: 0.94, y: 18, rotate: photo.rotate - 2 }
      }
      animate={{ opacity: 1, scale: 1, y: 0, rotate: photo.rotate }}
      transition={{
        duration: 0.85,
        delay: 0.14 + photo.delay * 0.25,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={`absolute ${photo.posClass} ${photo.widthClass} pointer-events-auto z-10`}
    >
      <motion.button
        type="button"
        onClick={onClick}
        aria-label={`Preview ${photo.caption} frame`}
        animate={
          prefersReduced
            ? undefined
            : {
                y: [0, photo.floatY, 0],
                x: [0, photo.floatX, 0],
                rotate: [0, photo.depth > 0 ? 0.65 : -0.65, 0],
              }
        }
        transition={{
          duration: photo.duration,
          delay: photo.delay,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        whileHover={prefersReduced ? undefined : { scale: 1.05, rotate: 0 }}
        whileTap={
          prefersReduced ? undefined : { scale: 0.95, transition: TACTILE_SPRING }
        }
        className="w-full text-left cursor-pointer touch-manipulation group"
      >
        {renderLookFrame()}
      </motion.button>
    </motion.div>
  );
};
