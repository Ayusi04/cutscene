import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Dice5,
  Disc3,
  Film,
  Loader2,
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
import { getSoftMusicTracks } from '../services/sceneApi';
import { getRandomFeelingCaption } from '../data/captionLibrary';
import {
  BackgroundTrack,
  CaptionFeelingTheme,
  DiscoverFrameTemplate,
  FrameCategoryId,
  FrameLayoutType,
  NavPage,
} from '../types/cutscene';
import { DiscoverFrameCard } from '../components/DiscoverFrameCard';
import { CategoryFramesSection } from '../components/CategoryFramesSection';
import { EditorialPhoto, StickerGraphic } from '../components/EditorialArtwork';
import {
  DraggableHorizontalScroll,
  MagneticButton,
  SLIDE_INDICATOR_SPRING,
  TACTILE_SPRING,
  TactileButton,
} from '../components/InteractiveMotion';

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

interface HeroCollageCard {
  id: string;
  src: string;
  alt: string;
  caption: string;
  subtitle: string;
  look: 'polaroid' | 'scrapbook' | 'arch' | 'film';
  aspect: string;
  rotate: number;
  offsetClass: string;
  delay: number;
  frameId: string;
}

const HERO_COLLAGE_FRAMES: HeroCollageCard[] = [
  {
    id: 'hero-polaroid',
    src: SCENE_IMAGES.heroParis,
    alt: 'Sunlit Parisian window editorial portrait in a Polaroid frame',
    caption: 'Atelier · Paris',
    subtitle: 'Polaroid',
    look: 'polaroid',
    aspect: 'aspect-[3/4]',
    rotate: -3.5,
    offsetClass: 'mt-2',
    delay: 0.08,
    frameId: 'df-soft-aesthetic-coquette-silk-arch',
  },
  {
    id: 'hero-scrapbook',
    src: SCENE_IMAGES.coquetteTea,
    alt: 'Afternoon linen table inside a washi-taped scrapbook frame',
    caption: 'Sunday Linen',
    subtitle: 'Scrapbook',
    look: 'scrapbook',
    aspect: 'aspect-square',
    rotate: 3,
    offsetClass: 'mt-8 sm:mt-10',
    delay: 0.16,
    frameId: 'df-scrapbook-journal-washi-pressed-diary',
  },
  {
    id: 'hero-arch',
    src: SCENE_IMAGES.ethnicSaree,
    alt: 'Golden afternoon saree portrait in an heirloom arch frame',
    caption: 'Marigold Light',
    subtitle: 'Heirloom Arch',
    look: 'arch',
    aspect: 'aspect-[4/5]',
    rotate: 2.2,
    offsetClass: '-mt-3 sm:-mt-5',
    delay: 0.24,
    frameId: 'df-ethnic-indian-aesthetic-marigold-saree-heirloom-plate',
  },
  {
    id: 'hero-film',
    src: SCENE_IMAGES.amalfiTravel,
    alt: 'Amalfi coast sunshine in a 35mm film strip frame',
    caption: '35mm Riviera',
    subtitle: 'Film Strip',
    look: 'film',
    aspect: 'aspect-[4/3]',
    rotate: -2.8,
    offsetClass: 'mt-2 sm:mt-4',
    delay: 0.32,
    frameId: 'df-travel-adventure-riviera-airmail-postcard',
  },
];

interface CategoryCardSpec {
  id: string;
  label: string;
  subtitle: string;
  category: FrameCategoryId | 'All';
  layoutFilter?: string;
  image: string;
  tintBg: string;
}

const HOMEPAGE_CATEGORY_CARDS: CategoryCardSpec[] = [
  {
    id: 'cat-birthday',
    label: 'Birthday',
    subtitle: 'Candlelit Polaroids & keepsakes',
    category: 'Birthday & Celebration',
    image: SCENE_IMAGES.birthdayCake,
    tintBg: '#F4ECEE',
  },
  {
    id: 'cat-ethnic',
    label: 'Ethnic',
    subtitle: 'Marigold borders & silk sarees',
    category: 'Ethnic & Indian Aesthetic',
    image: SCENE_IMAGES.ethnicSaree,
    tintBg: '#F4EDE0',
  },
  {
    id: 'cat-travel',
    label: 'Travel',
    subtitle: 'Postcards & boarding passes',
    category: 'Travel & Adventure',
    image: SCENE_IMAGES.amalfiTravel,
    tintBg: '#EBF0F3',
  },
  {
    id: 'cat-minimal',
    label: 'Minimal',
    subtitle: 'Gallery mats & clean geometry',
    category: 'All',
    layoutFilter: 'minimal',
    image: SCENE_IMAGES.minimalArch,
    tintBg: '#EFECE6',
  },
  {
    id: 'cat-soft',
    label: 'Soft',
    subtitle: 'Lavender mist & silk ribbons',
    category: 'Soft & Aesthetic',
    image: SCENE_IMAGES.mirrorCoquette,
    tintBg: '#EFEAF2',
  },
  {
    id: 'cat-vintage',
    label: 'Vintage',
    subtitle: '35mm strips & vinyl nostalgia',
    category: 'Vintage & Retro',
    image: SCENE_IMAGES.vinylTurntable,
    tintBg: '#EDE6DB',
  },
  {
    id: 'cat-couple',
    label: 'Couple',
    subtitle: 'Love letters & golden dusk',
    category: 'Love & Special Moments',
    image: SCENE_IMAGES.coupleGolden,
    tintBg: '#F2EAEB',
  },
  {
    id: 'cat-friends',
    label: 'Friends',
    subtitle: 'Photobooth strips & besties',
    category: 'Friendship & Memories',
    image: SCENE_IMAGES.friendsPolaroid,
    tintBg: '#F4ECE4',
  },
  {
    id: 'cat-aesthetic',
    label: 'Aesthetic',
    subtitle: 'Pressed flora & garden light',
    category: 'Flowers & Nature',
    image: SCENE_IMAGES.flowerGarden,
    tintBg: '#E7EFE8',
  },
  {
    id: 'cat-celebration',
    label: 'Celebration',
    subtitle: 'Journal collages & milestones',
    category: 'Scrapbook & Journal',
    image: SCENE_IMAGES.specialGraduation,
    tintBg: '#EAEFE9',
  },
];

interface EditorsPickSpec {
  id: string;
  frameId: string;
  kicker: string;
  title: string;
  description: string;
  caption: string;
  image: string;
  surfaceTint: string;
}

const EDITORS_PICKS: EditorsPickSpec[] = [
  {
    id: 'pick-saree',
    frameId: 'df-ethnic-indian-aesthetic-marigold-saree-heirloom-plate',
    kicker: 'Ethnic Heirloom · Gold Border',
    title: 'Marigold & Silk Keepsake',
    description:
      'Framed in warm heirloom cream with subtle marigold filigree, crafted for festive evenings and portraits you want to pass down.',
    caption: '“Held softly in golden light.”',
    image: SCENE_IMAGES.ethnicSaree,
    surfaceTint: '#F4EDE0',
  },
  {
    id: 'pick-riviera',
    frameId: 'df-travel-adventure-riviera-airmail-postcard',
    kicker: 'Travel Diary · Airmail Postcard',
    title: 'Riviera Sunlit Postcard',
    description:
      'Serrated airmail border with quiet postage ink stamps and generous sunlit margin for coastal trips and weekend escapes.',
    caption: '“Steps down to the sea, July.”',
    image: SCENE_IMAGES.amalfiTravel,
    surfaceTint: '#E9EEF2',
  },
  {
    id: 'pick-cafe',
    frameId: 'df-soft-aesthetic-korean-matcha-minimal',
    kicker: 'Minimal Study · Cotton Mat',
    title: 'Quiet Cafe Film Plate',
    description:
      'Balanced Korean cafe minimalism with soft warm whitespace that lets slow morning light and candid textures breathe.',
    caption: '“Soft mornings, quiet clarity.”',
    image: SCENE_IMAGES.koreanCafe,
    surfaceTint: '#EAEFE9',
  },
];

type InspirationDimension = 'aesthetic' | 'occasion' | 'mood';

interface InspirationChip {
  id: string;
  label: string;
  categories?: FrameCategoryId[];
  feelingThemes?: CaptionFeelingTheme[];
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
  {
    id: 'memory-wall',
    label: 'Collages & Walls',
    types: ['memory-wall', 'collage', 'grid', 'moodboard'],
  },
  {
    id: 'minimal',
    label: 'Minimal & Editorial',
    types: ['editorial', 'minimal', 'story'],
  },
  {
    id: 'news',
    label: 'Vintage Print & Mag',
    types: ['newspaper', 'magazine', 'film-poster'],
  },
  {
    id: 'retro-tech',
    label: 'Retro OS & CRT',
    types: ['retro-window', 'camera-viewfinder'],
  },
  { id: 'romance', label: 'Love Letter', types: ['love-letter'] },
  { id: 'travel', label: 'Postcard & Pass', types: ['postcard', 'boarding-pass'] },
  { id: 'music-card', label: 'Music Card', types: ['music-card'] },
];

const INITIAL_LIBRARY_BATCH = 8;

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
  const categoriesRef = useRef<HTMLElement>(null);
  const trendingRef = useRef<HTMLElement>(null);
  const fullLibraryRef = useRef<HTMLElement>(null);
  const expandTimerRef = useRef<number | null>(null);

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroGlowY = useTransform(heroScrollProgress, [0, 1], [0, 54]);
  const heroCollageY = useTransform(heroScrollProgress, [0, 1], [0, 26]);

  const [libraryExpanded, setLibraryExpanded] = useState(
    selectedCategory !== 'All'
  );
  const [dimension, setDimension] = useState<InspirationDimension>('aesthetic');
  const [selectedChipId, setSelectedChipId] = useState<string>('all');
  const [selectedSubMood, setSelectedSubMood] = useState<string | null>(null);
  const [selectedLayoutFilter, setSelectedLayoutFilter] = useState<string>('all');
  const [activeCategoryTitle, setActiveCategoryTitle] = useState<string | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredListExpanded, setFilteredListExpanded] = useState(false);
  const [isExpandingFiltered, setIsExpandingFiltered] = useState(false);

  // Quick Access states
  const [captionInput, setCaptionInput] = useState('');
  const [activeFeelingTheme, setActiveFeelingTheme] =
    useState<CaptionFeelingTheme>('Love & Romance');
  const [copiedCaption, setCopiedCaption] = useState<string | null>(null);
  const [activeSongId, setActiveSongId] = useState<string | null>(null);
  const softMusicList = useMemo(() => getSoftMusicTracks(), []);

  useEffect(() => {
    if (selectedCategory !== 'All') {
      setLibraryExpanded(true);
    }
  }, [selectedCategory]);

  const categoryShelves = useMemo(
    () =>
      FRAME_CATEGORY_LIST.map((meta) => ({
        meta,
        frames: DISCOVER_FRAME_TEMPLATES.filter((tpl) =>
          tpl.categories.includes(meta.id)
        ),
      })),
    []
  );

  // Curated limited Trending selection (8 diverse proportions & archetypes)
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
          (t) =>
            t.layoutType === layout &&
            t.trending &&
            !picked.some((p) => p.id === t.id)
        ) ||
        DISCOVER_FRAME_TEMPLATES.find(
          (t) => t.layoutType === layout && !picked.some((p) => p.id === t.id)
        );
      if (match) picked.push(match);
    }
    return picked.slice(0, 8);
  }, []);

  const dimensionChips = useMemo(() => {
    if (dimension === 'occasion') return OCCASION_CHIPS;
    if (dimension === 'mood') return MOOD_CHIPS;
    return AESTHETIC_CHIPS;
  }, [dimension]);

  const activeChip = useMemo(
    () =>
      dimensionChips.find((c) => c.id === selectedChipId) || dimensionChips[0],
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
  }, [
    selectedCategory,
    selectedSubMood,
    activeChip,
    activeLayoutOption,
    searchQuery,
  ]);

  const visibleFrames = filteredListExpanded
    ? filteredFrames
    : filteredFrames.slice(0, INITIAL_LIBRARY_BATCH);
  const hasMoreFrames = filteredFrames.length > INITIAL_LIBRARY_BATCH;

  const handleToggleFilteredExpand = () => {
    if (filteredListExpanded) {
      setFilteredListExpanded(false);
      setIsExpandingFiltered(false);
      fullLibraryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (prefersReduced) {
      setFilteredListExpanded(true);
      return;
    }
    setIsExpandingFiltered(true);
    if (expandTimerRef.current) window.clearTimeout(expandTimerRef.current);
    expandTimerRef.current = window.setTimeout(() => {
      setIsExpandingFiltered(false);
      setFilteredListExpanded(true);
    }, 150);
  };

  const handleCategoryCardClick = (cat: CategoryCardSpec) => {
    onSelectCategory(cat.category);
    setSelectedSubMood(null);
    setSelectedChipId('all');
    setSelectedLayoutFilter(cat.layoutFilter || 'all');
    setActiveCategoryTitle(cat.label);
    setFilteredListExpanded(false);
    setLibraryExpanded(true);
    setTimeout(() => {
      fullLibraryRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const handleViewAllFrames = () => {
    setFilteredListExpanded(false);
    setLibraryExpanded(true);
    setTimeout(() => {
      fullLibraryRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const handleDimensionChange = (nextDim: InspirationDimension) => {
    setDimension(nextDim);
    setSelectedChipId('all');
    onSelectCategory('All');
    setSelectedSubMood(null);
    setActiveCategoryTitle(null);
    setFilteredListExpanded(false);
  };

  const handleChipClick = (chip: InspirationChip) => {
    onSelectCategory('All');
    setSelectedSubMood(null);
    setActiveCategoryTitle(null);
    setSelectedChipId((prev) => (prev === chip.id ? 'all' : chip.id));
    setFilteredListExpanded(false);
  };

  const handleResetFilters = () => {
    onSelectCategory('All');
    setSelectedSubMood(null);
    setSelectedChipId('all');
    setSelectedLayoutFilter('all');
    setActiveCategoryTitle(null);
    setSearchQuery('');
    setFilteredListExpanded(false);
  };

  const handleSurpriseMe = () => {
    const pool =
      filteredFrames.length > 0 ? filteredFrames : DISCOVER_FRAME_TEMPLATES;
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

  const displayedSoftTracks = softMusicList.slice(0, 4);

  const hasActiveFilter =
    selectedCategory !== 'All' ||
    selectedSubMood !== null ||
    selectedChipId !== 'all' ||
    selectedLayoutFilter !== 'all' ||
    Boolean(searchQuery.trim());

  const handlePlayTrack = (track: BackgroundTrack) => {
    setActiveSongId(track.id);
    window.dispatchEvent(
      new CustomEvent('cutscene:select-track', {
        detail: { trackId: track.id, autoPlay: true },
      })
    );
  };

  return (
    <div className="relative z-10 pb-8">
      {/* 1. HERO SECTION — Clean Welcome + 4-Frame Curated Collage */}
      <section
        ref={heroRef}
        className="relative px-4 sm:px-8 pt-10 pb-16 sm:pt-14 sm:pb-20 overflow-hidden"
      >
        <motion.div
          aria-hidden="true"
          style={
            prefersReduced
              ? {
                  background:
                    'radial-gradient(circle, rgba(231,223,233,0.55) 0%, rgba(223,231,224,0.35) 50%, transparent 75%)',
                }
              : {
                  y: heroGlowY,
                  background:
                    'radial-gradient(circle, rgba(231,223,233,0.55) 0%, rgba(223,231,224,0.35) 50%, transparent 75%)',
                }
          }
          className="pointer-events-none absolute -top-24 right-0 w-[460px] h-[460px] rounded-full blur-3xl opacity-45"
        />

        <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
          {/* Left Column: Clean Editorial Introduction */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: -24, y: 8 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 text-center lg:text-left"
          >
            <p className="font-decorative italic text-lg sm:text-xl text-[#5D4F63] mb-3">
              Cutscene · Aesthetic Frame Discovery
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.55rem] leading-[1.08] tracking-tight text-[#302C2A] text-balance max-w-xl mx-auto lg:mx-0">
              Every picture deserves its own{' '}
              <span className="font-decorative italic font-normal text-[#4A5F5C]">
                little story.
              </span>
            </h1>

            <p className="font-body text-sm sm:text-base text-[#6C635E] mt-4 max-w-md mx-auto lg:mx-0 leading-relaxed">
              Explore curated photo frames across Polaroids, scrapbooks, and
              film prints—add your photograph and pair it with the right
              caption and soundtrack.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <MagneticButton
                type="button"
                rippleTone="light"
                hoverScale={1.03}
                tapScale={0.96}
                onClick={() =>
                  trendingRef.current?.scrollIntoView({ behavior: 'smooth' })
                }
                className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[#4A5F5C] hover:bg-[#3A4D4A] text-[#FAF8F4] font-ui text-sm font-semibold shadow-[0_10px_24px_rgba(74,95,92,0.2)] transition-colors cursor-pointer"
              >
                <span>Explore Frames</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </MagneticButton>

              <button
                type="button"
                onClick={() => onNavigate('cutscene')}
                className="inline-flex items-center gap-1.5 font-ui text-xs font-semibold text-[#6C635E] hover:text-[#4A5F5C] cursor-pointer transition-colors"
              >
                <Film className="w-3.5 h-3.5" />
                <span>Open 36-Frame Reel</span>
              </button>
            </div>

            <p className="mt-6 font-ui text-xs text-[#6C635E]">
              {DISCOVER_FRAME_TEMPLATES.length} editable frames · 12 aesthetics · captions &amp; songs included
            </p>
          </motion.div>

          {/* Right Column: Curated 4-Frame Collage */}
          <motion.div
            style={prefersReduced ? undefined : { y: heroCollageY }}
            className="lg:col-span-6 relative"
          >
            {/* Subtle Floating Decorative Accents */}
            <motion.div
              aria-hidden="true"
              animate={prefersReduced ? undefined : { y: [0, -6, 0], rotate: [0, 3, 0] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:block pointer-events-none absolute -top-4 left-6 z-20 opacity-75"
            >
              <StickerGraphic id="starlight" className="w-6 h-6" />
            </motion.div>
            <motion.div
              aria-hidden="true"
              animate={prefersReduced ? undefined : { y: [0, 5, 0], rotate: [0, -4, 0] }}
              transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:block pointer-events-none absolute -bottom-3 right-6 z-20 opacity-70"
            >
              <StickerGraphic id="flower" className="w-7 h-7" />
            </motion.div>
            <motion.div
              aria-hidden="true"
              animate={prefersReduced ? undefined : { y: [0, -4, 0], x: [0, 3, 0] }}
              transition={{ duration: 8.2, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden md:block pointer-events-none absolute top-1/2 -right-3 z-20 opacity-60"
            >
              <StickerGraphic id="butterfly" className="w-6 h-6" />
            </motion.div>

            <div className="grid grid-cols-2 gap-4 sm:gap-5 max-w-lg mx-auto">
              {HERO_COLLAGE_FRAMES.map((card, cardIdx) => {
                const tpl =
                  DISCOVER_FRAME_TEMPLATES.find((t) => t.id === card.frameId) ||
                  DISCOVER_FRAME_TEMPLATES[0];
                return (
                  <motion.div
                    key={card.id}
                    initial={
                      prefersReduced
                        ? false
                        : { opacity: 0, x: cardIdx % 2 === 0 ? 18 : 28, y: 20 }
                    }
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    transition={{
                      duration: 0.58,
                      delay: card.delay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={card.offsetClass}
                  >
                    <motion.button
                      type="button"
                      onClick={() => onPreviewFrame(tpl)}
                      style={{
                        rotate: prefersReduced ? 0 : card.rotate,
                      }}
                      whileHover={
                        prefersReduced ? undefined : { y: -5, rotate: 0, scale: 1.02 }
                      }
                      whileTap={
                        prefersReduced
                          ? undefined
                          : { scale: 0.96, transition: TACTILE_SPRING }
                      }
                      className={`w-full text-left cursor-pointer group transition-shadow duration-300 ${
                        card.look === 'film'
                          ? 'bg-[#232022] p-2.5 pb-3 rounded-xl border border-[#3C373B] shadow-[0_14px_32px_rgba(32,26,28,0.18)]'
                          : card.look === 'arch'
                          ? 'bg-[#FFFEFA] p-2 pb-3 rounded-t-full rounded-b-xl border border-[#DDD5C7] shadow-[0_14px_34px_rgba(48,44,42,0.08)]'
                          : 'bg-[#FFFEFA] p-2.5 pb-3.5 rounded-2xl border border-[#DDD5C7] shadow-[0_14px_34px_rgba(48,44,42,0.08)] relative'
                      }`}
                    >
                      {card.look === 'scrapbook' && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 w-14 h-3.5 -rotate-2 opacity-90 z-10 shadow-xs"
                          style={{
                            background:
                              'repeating-linear-gradient(45deg, rgba(168,185,171,0.82) 0 6px, rgba(231,223,233,0.82) 6px 12px)',
                          }}
                        />
                      )}
                      <div
                        className={`w-full overflow-hidden bg-[#F3EFE6] ${
                          card.look === 'arch'
                            ? 'rounded-t-full rounded-b-lg'
                            : 'rounded-xl'
                        } ${card.aspect}`}
                      >
                        <EditorialPhoto
                          src={card.src}
                          alt={card.alt}
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      </div>
                      <div className="mt-2 px-1 flex items-center justify-between gap-2">
                        <p
                          className={`font-decorative italic text-xs sm:text-sm truncate ${
                            card.look === 'film'
                              ? 'text-[#E8D7C9]'
                              : 'text-[#302C2A]'
                          }`}
                        >
                          {card.caption}
                        </p>
                        <span
                          className={`font-ui text-[10px] shrink-0 ${
                            card.look === 'film'
                              ? 'text-[#E2B87A]'
                              : 'text-[#6C635E]'
                          }`}
                        >
                          {card.subtitle}
                        </span>
                      </div>
                    </motion.button>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. EXPLORE CATEGORIES — Organized Visual Cards (Static Responsive Grid) */}
      <section
        id="discover-section"
        ref={categoriesRef}
        className="py-14 sm:py-16 border-t border-[#DDD5C7] bg-[#EFE9DC]/35 scroll-mt-16"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: -16, y: 10 }}
            whileInView={prefersReduced ? undefined : { opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8"
          >
            <div>
              <p className="font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[#4A5F5C]">
                Browse by Mood &amp; Occasion
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#302C2A] mt-1 text-balance">
                Explore Categories
              </h2>
            </div>

            <TactileButton
              type="button"
              tapScale={0.96}
              rippleTone="sage"
              onClick={() => onNavigate('categories')}
              className="self-start sm:self-auto font-ui text-xs font-semibold text-[#4A5F5C] hover:text-[#302C2A] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>Browse All {FRAME_CATEGORY_LIST.length} Master Collections</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </TactileButton>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {HOMEPAGE_CATEGORY_CARDS.map((cat, idx) => (
              <motion.div
                key={cat.id}
                initial={prefersReduced ? false : { opacity: 0, y: 20, x: -6 }}
                whileInView={prefersReduced ? undefined : { opacity: 1, y: 0, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.42,
                  delay: Math.min((idx % 5) * 0.05, 0.25),
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <TactileButton
                  type="button"
                  tapScale={0.96}
                  hoverScale={1.015}
                  rippleTone="sage"
                  onClick={() => handleCategoryCardClick(cat)}
                  className="w-full h-full rounded-2xl bg-[#FFFEFA] border border-[#DDD5C7] hover:border-[#A8B9AB] p-2.5 text-left shadow-[0_4px_16px_rgba(48,44,42,0.04)] hover:shadow-[0_12px_28px_rgba(74,95,92,0.11)] transition-all cursor-pointer group"
                >
                  <div
                    className="aspect-[4/3] rounded-xl overflow-hidden mb-2.5"
                    style={{ backgroundColor: cat.tintBg }}
                  >
                    <EditorialPhoto
                      src={cat.image}
                      alt={cat.label}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="px-1 pb-0.5">
                    <p className="font-display text-base text-[#302C2A] group-hover:text-[#4A5F5C] transition-colors truncate">
                      {cat.label}
                    </p>
                    <p className="font-body text-[11px] text-[#6C635E] truncate mt-0.5">
                      {cat.subtitle}
                    </p>
                  </div>
                </TactileButton>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. TRENDING FRAMES — Limited Pinterest-Style Masonry Grid + View All Frames */}
      <section
        id="trending-frames"
        ref={trendingRef}
        className="max-w-[1280px] mx-auto px-4 sm:px-8 py-14 sm:py-16 border-t border-[#DDD5C7] scroll-mt-16"
      >
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, x: -16, y: 10 }}
          whileInView={prefersReduced ? undefined : { opacity: 1, x: 0, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8"
        >
          <div>
            <p className="font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[#5D4F63]">
              Pinterest-Style Gallery
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-[#302C2A] mt-1 text-balance">
              Trending Frames
            </h2>
            <p className="font-body text-sm text-[#6C635E] mt-1.5 max-w-xl">
              A curated selection of Polaroids, scrapbooks, film strips, and
              minimal layouts ready for your photograph.
            </p>
          </div>

          <TactileButton
            type="button"
            tapScale={0.96}
            rippleTone="sage"
            onClick={handleViewAllFrames}
            className="self-start sm:self-auto px-5 py-2.5 rounded-xl bg-[#FFFEFA] border border-[#DDD5C7] hover:border-[#4A5F5C] font-ui text-xs font-semibold text-[#302C2A] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
          >
            <span>View All Frames ({DISCOVER_FRAME_TEMPLATES.length})</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#4A5F5C]" />
          </TactileButton>
        </motion.div>

        <div className="columns-2 lg:columns-4 gap-4 sm:gap-5">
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
                setActiveCategoryTitle(null);
                setLibraryExpanded(true);
                setTimeout(() => {
                  fullLibraryRef.current?.scrollIntoView({ behavior: 'smooth' });
                }, 80);
              }}
            />
          ))}
        </div>

        {!libraryExpanded && (
          <div className="mt-8 text-center">
            <MagneticButton
              type="button"
              rippleTone="light"
              hoverScale={1.02}
              tapScale={0.96}
              onClick={handleViewAllFrames}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-2xl bg-[#4A5F5C] hover:bg-[#3A4D4A] text-[#FAF8F4] font-ui text-xs sm:text-sm font-semibold shadow-sm cursor-pointer transition-colors"
            >
              <span>View All Frames</span>
              <ArrowRight className="w-4 h-4" />
            </MagneticButton>
          </div>
        )}
      </section>

      {/* EXPANDABLE FULL FRAME LIBRARY (Only revealed when clicking a category or View All Frames — no auto-scroll) */}
      <AnimatePresence>
        {libraryExpanded && (
          <motion.section
            id="explore-more-inspiration"
            ref={fullLibraryRef}
            initial={prefersReduced ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-[1280px] mx-auto px-4 sm:px-8 py-14 border-t border-[#DDD5C7] scroll-mt-20"
          >
            <div id="explore-gallery" className="scroll-mt-20" />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
            <div>
              <p className="font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[#4A5F5C]">
                Full Frame Library
              </p>
              <div className="flex flex-wrap items-baseline gap-3 mt-1">
                <h2 className="font-display text-3xl sm:text-4xl text-[#302C2A] text-balance">
                  {activeCategoryTitle
                    ? `${activeCategoryTitle} Frames`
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
                    setFilteredListExpanded(false);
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

              <TactileButton
                type="button"
                tapScale={0.95}
                rippleTone="sage"
                onClick={() => {
                  setLibraryExpanded(false);
                  trendingRef.current?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="h-10 px-3.5 rounded-xl bg-[#FFFEFA] hover:bg-[#EFE9DC]/60 text-[#6C635E] hover:text-[#302C2A] border border-[#DDD5C7] font-ui text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Collapse</span>
              </TactileButton>
            </div>
          </div>

          {/* Filter Strip */}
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
                    setFilteredListExpanded(false);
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
                        setFilteredListExpanded(false);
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
                      setFilteredListExpanded(false);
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

          {!hasActiveFilter ? (
            <div className="space-y-2">
              {categoryShelves.map((shelf) => (
                <CategoryFramesSection
                  key={shelf.meta.id}
                  categoryMeta={shelf.meta}
                  frames={shelf.frames}
                  initialCount={8}
                  favouriteIds={favouriteIds}
                  selectedFrameId={selectedFrameId}
                  onPreviewFrame={onPreviewFrame}
                  onUseFrame={onUseFrame}
                  onToggleFavourite={onToggleFavourite}
                  onFindSimilar={(t) => {
                    onSelectCategory(t.categories[0]);
                    setSelectedSubMood(null);
                    setActiveCategoryTitle(null);
                    setFilteredListExpanded(false);
                  }}
                  onSelectCategoryHeading={(catId) => {
                    onSelectCategory(catId);
                    setSelectedSubMood(null);
                    setActiveCategoryTitle(null);
                    setFilteredListExpanded(false);
                    fullLibraryRef.current?.scrollIntoView({ behavior: 'smooth' });
                  }}
                />
              ))}
            </div>
          ) : filteredFrames.length === 0 ? (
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
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 items-stretch">
                <AnimatePresence initial={false}>
                  {visibleFrames.map((tpl, idx) => {
                    const isExtraItem = idx >= INITIAL_LIBRARY_BATCH;
                    return (
                      <motion.div
                        key={tpl.id}
                        layout={!prefersReduced}
                        initial={
                          isExtraItem && !prefersReduced
                            ? { opacity: 0, y: 16, scale: 0.96 }
                            : false
                        }
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={
                          prefersReduced
                            ? { opacity: 0 }
                            : { opacity: 0, y: -10, scale: 0.96 }
                        }
                        transition={{
                          duration: 0.3,
                          delay: isExtraItem
                            ? Math.min((idx - INITIAL_LIBRARY_BATCH) * 0.03, 0.28)
                            : 0,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="h-full"
                      >
                        <DiscoverFrameCard
                          template={tpl}
                          index={idx}
                          uniformGrid={true}
                          isSaved={favouriteIds.includes(tpl.id)}
                          isSelected={selectedFrameId === tpl.id}
                          onPreview={onPreviewFrame}
                          onUseFrame={onUseFrame}
                          onToggleSave={onToggleFavourite}
                          onFindSimilar={(t) => {
                            onSelectCategory(t.categories[0]);
                            setSelectedSubMood(null);
                            setActiveCategoryTitle(null);
                            setFilteredListExpanded(false);
                          }}
                        />
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              <AnimatePresence>
                {isExpandingFiltered && !prefersReduced && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14 }}
                    className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 mt-4 sm:mt-5"
                  >
                    {Array.from({
                      length: Math.min(4, filteredFrames.length - INITIAL_LIBRARY_BATCH),
                    }).map((_, i) => (
                      <div
                        key={i}
                        aria-hidden="true"
                        className="aspect-[4/5] rounded-2xl border border-[#DDD5C7]/80 bg-gradient-to-br from-[#F3EFE6] via-[#FFFEFA] to-[#EFE9DC] animate-pulse"
                      />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {hasMoreFrames && (
                <div className="pt-8 pb-2 flex flex-col items-center gap-2.5">
                  <TactileButton
                    type="button"
                    tapScale={0.96}
                    hoverScale={1.02}
                    rippleTone="sage"
                    disabled={isExpandingFiltered}
                    onClick={handleToggleFilteredExpand}
                    aria-expanded={filteredListExpanded}
                    className="px-7 py-2.5 rounded-xl bg-[#FFFEFA] border border-[#DDD5C7] hover:border-[#4A5F5C] hover:bg-[#EFE9DC]/45 font-ui text-xs font-semibold text-[#4A5F5C] inline-flex items-center gap-2 cursor-pointer transition-colors shadow-xs disabled:opacity-70"
                  >
                    {isExpandingFiltered ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Loading Frames...</span>
                      </>
                    ) : filteredListExpanded ? (
                      <>
                        <ChevronUp className="w-3.5 h-3.5" />
                        <span>Show Less</span>
                      </>
                    ) : (
                      <>
                        <span>
                          View More ({filteredFrames.length - INITIAL_LIBRARY_BATCH} more)
                        </span>
                        <ChevronDown className="w-3.5 h-3.5" />
                      </>
                    )}
                  </TactileButton>
                  <p className="font-ui text-[11px] text-[#6C635E] tabular-nums">
                    Showing {visibleFrames.length} of {filteredFrames.length} frames
                  </p>
                </div>
              )}
            </>
          )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* 4. EDITOR'S PICKS — Large Handpicked Editorial Feature Cards */}
      <section
        id="editors-picks"
        className="py-14 sm:py-16 border-t border-[#DDD5C7] bg-[#EFE9DC]/30"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: -16, y: 10 }}
            whileInView={prefersReduced ? undefined : { opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl mb-8"
          >
            <p className="font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[#4A5F5C]">
              Handpicked Showcase
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-[#302C2A] mt-1 text-balance">
              Editor’s Picks
            </h2>
            <p className="font-body text-sm text-[#6C635E] mt-1.5">
              Three signature frames chosen for their warmth, tactile paper
              margins, and storytelling balance.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {EDITORS_PICKS.map((pick, idx) => {
              const tpl =
                DISCOVER_FRAME_TEMPLATES.find((t) => t.id === pick.frameId) ||
                DISCOVER_FRAME_TEMPLATES[0];
              return (
                <motion.article
                  key={pick.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 22, x: -8 }}
                  whileInView={prefersReduced ? undefined : { opacity: 1, y: 0, x: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{
                    duration: 0.5,
                    delay: idx * 0.09,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={prefersReduced ? undefined : { y: -4 }}
                  className="bg-[#FFFEFA] rounded-3xl border border-[#DDD5C7] overflow-hidden shadow-[0_6px_24px_rgba(48,44,42,0.045)] hover:shadow-[0_16px_36px_rgba(74,95,92,0.12)] transition-shadow flex flex-col justify-between group"
                >
                  <div>
                    <div
                      className="p-4 pb-0"
                      style={{ backgroundColor: pick.surfaceTint }}
                    >
                      <button
                        type="button"
                        onClick={() => onPreviewFrame(tpl)}
                        className="w-full block rounded-t-2xl overflow-hidden border border-b-0 border-[#DDD5C7] bg-[#FFFEFA] p-2 pb-0 cursor-pointer"
                      >
                        <div className="aspect-[4/4] rounded-t-xl overflow-hidden">
                          <EditorialPhoto
                            src={pick.image}
                            alt={pick.title}
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                        </div>
                      </button>
                    </div>

                    <div className="p-6">
                      <p className="font-ui text-xs text-[#5D4F63] font-medium">
                        {pick.kicker}
                      </p>
                      <h3 className="font-display text-2xl text-[#302C2A] mt-1">
                        {pick.title}
                      </h3>
                      <p className="font-decorative italic text-base text-[#4A5F5C] mt-1.5">
                        {pick.caption}
                      </p>
                      <p className="font-body text-sm text-[#6C635E] mt-2.5 leading-relaxed">
                        {pick.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2 flex items-center gap-2.5">
                    <TactileButton
                      type="button"
                      tapScale={0.96}
                      rippleTone="light"
                      onClick={() => onUseFrame(tpl)}
                      className="px-4 py-2 rounded-xl bg-[#4A5F5C] hover:bg-[#3A4D4A] text-[#FAF8F4] font-ui text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Use This Frame</span>
                    </TactileButton>
                    <TactileButton
                      type="button"
                      tapScale={0.96}
                      rippleTone="sage"
                      onClick={() => onPreviewFrame(tpl)}
                      className="px-4 py-2 rounded-xl bg-[#F8F6F0] hover:bg-[#EFE9DC] border border-[#DDD5C7] text-[#302C2A] font-ui text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Preview
                    </TactileButton>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5A. QUICK ACCESS — Separate Clean Section for Caption Suggestions */}
      <section
        id="quick-captions"
        className="py-14 sm:py-16 border-t border-[#DDD5C7] bg-[#F8F6F0]"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: -16, y: 10 }}
            whileInView={prefersReduced ? undefined : { opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8"
          >
            <div>
              <p className="font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[#5D4F63]">
                Quick Access · Words
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#302C2A] mt-1 text-balance">
                Caption Suggestions
              </h2>
              <p className="font-body text-sm text-[#6C635E] mt-1">
                Match a frame to your line, or copy a caption that suits the moment.
              </p>
            </div>

            <TactileButton
              type="button"
              tapScale={0.96}
              rippleTone="lavender"
              onClick={() =>
                onOpenCaptionMatcher(captionInput.trim() || undefined)
              }
              className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-[#E7DFE9]/80 hover:bg-[#E7DFE9] border border-[#DDD5C7] text-[#302C2A] font-ui text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Wand2 className="w-3.5 h-3.5 text-[#5D4F63]" />
              <span>Open Full Caption Matcher</span>
            </TactileButton>
          </motion.div>

          <div className="bg-[#FFFEFA] rounded-3xl border border-[#DDD5C7] p-5 sm:p-8 shadow-[0_4px_18px_rgba(48,44,42,0.03)] space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onOpenCaptionMatcher(
                    captionInput.trim() || 'Wish I could pause this moment'
                  );
                }}
                className="lg:col-span-6 flex gap-2"
              >
                <input
                  type="text"
                  value={captionInput}
                  onChange={(e) => setCaptionInput(e.target.value)}
                  placeholder="Type a caption or feeling to match frames..."
                  aria-label="Enter caption to match frames"
                  className="flex-1 h-11 px-4 rounded-xl bg-[#F8F6F0] border border-[#DDD5C7] font-body text-xs sm:text-sm text-[#302C2A] focus:outline-none focus:ring-2 focus:ring-[#4A5F5C]/25"
                />
                <TactileButton
                  type="submit"
                  rippleTone="light"
                  className="h-11 px-4 rounded-xl bg-[#4A5F5C] hover:bg-[#3A4D4A] text-[#FAF8F4] font-ui text-xs font-semibold cursor-pointer shrink-0"
                >
                  Match Frame
                </TactileButton>
                <TactileButton
                  type="button"
                  rippleTone="lavender"
                  onClick={() => {
                    const rnd = getRandomFeelingCaption(activeFeelingTheme);
                    setCaptionInput(rnd.text);
                  }}
                  aria-label="Random caption prompt"
                  className="h-11 w-11 rounded-xl bg-[#E7DFE9] text-[#5D4F63] flex items-center justify-center cursor-pointer shrink-0"
                >
                  <Dice5 className="w-4 h-4" />
                </TactileButton>
              </form>

              <DraggableHorizontalScroll className="lg:col-span-6 flex items-center gap-1.5">
                {FRAMES_WITH_FEELING.slice(0, 6).map((group) => {
                  const active = activeFeelingTheme === group.theme;
                  return (
                    <button
                      key={group.theme}
                      type="button"
                      onClick={() => setActiveFeelingTheme(group.theme)}
                      className={`relative px-3 py-1.5 rounded-xl font-ui text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        active
                          ? 'text-[#FAF8F4]'
                          : 'bg-[#F8F6F0] border border-[#DDD5C7] text-[#6C635E] hover:text-[#302C2A]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="quick-caption-feeling-pill"
                          transition={SLIDE_INDICATOR_SPRING}
                          className="absolute inset-0 rounded-xl bg-[#4A5F5C]"
                        />
                      )}
                      <span className="relative z-[1]">{group.theme}</span>
                    </button>
                  );
                })}
              </DraggableHorizontalScroll>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeFeelingTheme}
                initial={prefersReduced ? false : { opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -12 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                {activeFeelingGroup.sampleCaptions.slice(0, 4).map((line) => {
                  const isCopied = copiedCaption === line;
                  return (
                    <div
                      key={line}
                      className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#F8F6F0] border border-[#DDD5C7]/85"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenCaptionMatcher(line)}
                        className="text-left font-decorative italic text-lg text-[#302C2A] hover:text-[#4A5F5C] truncate cursor-pointer flex-1"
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
                        className="p-2 rounded-xl bg-[#FFFEFA] border border-[#DDD5C7] text-[#4A5F5C] hover:border-[#4A5F5C] cursor-pointer shrink-0"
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
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 5B. QUICK ACCESS — Separate Clean Section for Soft Ambient Music */}
      <section
        id="quick-songs"
        className="py-14 sm:py-16 border-t border-[#DDD5C7] bg-[#EFE9DC]/40"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: -16, y: 10 }}
            whileInView={prefersReduced ? undefined : { opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8"
          >
            <div>
              <p className="font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[#4A5F5C]">
                Quick Access · Ambience
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#302C2A] mt-1 text-balance">
                Soft Background Music
              </h2>
              <p className="font-body text-sm text-[#6C635E] mt-1">
                Tap a gentle instrumental piece below to play calm background
                music while you browse or edit.
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 font-ui text-xs text-[#6C635E]">
              <Music className="w-3.5 h-3.5 text-[#4A5F5C]" />
              <span>Plays softly on click</span>
            </span>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {displayedSoftTracks.map((track, idx) => {
              const active = activeSongId === track.id;
              return (
                <motion.div
                  key={track.id}
                  initial={prefersReduced ? false : { opacity: 0, x: -14, y: 12 }}
                  whileInView={prefersReduced ? undefined : { opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.42,
                    delay: idx * 0.07,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <TactileButton
                    type="button"
                    tapScale={0.97}
                    hoverScale={1.01}
                    rippleTone="sage"
                    onClick={() => handlePlayTrack(track)}
                    className={`w-full h-full p-4 rounded-2xl border text-left flex items-center gap-3.5 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#DFE7E0]/85 border-[#4A5F5C]'
                        : 'bg-[#FFFEFA] border-[#DDD5C7] hover:border-[#A8B9AB] shadow-[0_4px_14px_rgba(48,44,42,0.03)]'
                    }`}
                  >
                    <div
                      className="w-12 h-12 rounded-xl border border-[#DDD5C7] flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${track.accentHex}38` }}
                    >
                      <Disc3 className="w-5 h-5 text-[#4A5F5C]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-ui text-xs font-semibold text-[#302C2A] truncate">
                        {track.title}
                      </p>
                      <p className="font-body text-[11px] text-[#6C635E] truncate mt-0.5">
                        {track.artist}
                      </p>
                      <p className="font-decorative italic text-xs text-[#4A5F5C] truncate mt-0.5">
                        {track.vibe}
                      </p>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-[#F8F6F0] border border-[#DDD5C7] text-[#4A5F5C] flex items-center justify-center shrink-0">
                      <Play className="w-3.5 h-3.5 ml-0.5" />
                    </span>
                  </TactileButton>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
