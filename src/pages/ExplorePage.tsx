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
  ChevronDown,
  ChevronUp,
  Dice5,
  Flame,
  Grid,
  Heart,
  Layers,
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
  TRENDING_COLLECTIONS,
} from '../data/discoverFrames';
import {
  TRENDING_CAPTIONS,
  getRandomFeelingCaption,
} from '../data/captionLibrary';
import {
  CaptionFeelingTheme,
  DiscoverFrameTemplate,
  FrameCategoryId,
  FrameLayoutType,
  NavPage,
} from '../types/cutscene';
import { DiscoverFrameCard } from '../components/DiscoverFrameCard';
import { FrameTemplateBlueprint } from '../components/FrameTemplateBlueprint';
import { EditorialPhoto } from '../components/EditorialArtwork';
import {
  DraggableHorizontalScroll,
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
  onNavigate: (page: NavPage) => void;
  onOpenCaptionMatcher: (initialCaption?: string) => void;
}

interface FloatingHeroPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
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
    alt: 'Sunlit Parisian window editorial portrait',
    caption: 'Atelier · Cover',
    aspect: 'aspect-[3/4]',
    widthClass: 'w-40 lg:w-48 xl:w-52',
    posClass: 'top-6 left-2 lg:left-6 xl:left-10',
    rotate: -7,
    depth: 1.1,
    floatY: 5,
    floatX: 2,
    duration: 22,
    delay: 0,
    frameId: 'df-soft-aesthetic-coquette-silk-arch',
  },
  {
    id: 'h-saree',
    src: SCENE_IMAGES.ethnicSaree,
    alt: 'Warm silk saree portrait with golden light',
    caption: 'Saree & Marigold',
    aspect: 'aspect-[4/5]',
    widthClass: 'w-36 lg:w-44 xl:w-48',
    posClass: 'top-8 right-2 lg:right-8 xl:right-12',
    rotate: 6,
    depth: -1.05,
    floatY: -5,
    floatX: -2,
    duration: 25,
    delay: 0.4,
    frameId: 'df-ethnic-indian-aesthetic-marigold-saree-heirloom-plate',
  },
  {
    id: 'h-birthday',
    src: SCENE_IMAGES.birthdayCake,
    alt: 'Vintage birthday cake with glowing candles',
    caption: 'Birthday Magic',
    aspect: 'aspect-square',
    widthClass: 'w-36 lg:w-44',
    posClass: 'bottom-10 left-4 lg:left-12 xl:left-16',
    rotate: 5,
    depth: 0.85,
    floatY: -4,
    floatX: 2,
    duration: 23,
    delay: 0.8,
    frameId: 'df-birthday-celebration-cake-candles-gingham-polaroid',
  },
  {
    id: 'h-amalfi',
    src: SCENE_IMAGES.amalfiTravel,
    alt: 'Mediterranean coast stairs in afternoon sunlight',
    caption: 'Riviera Postcard',
    aspect: 'aspect-[3/4]',
    widthClass: 'w-40 lg:w-48',
    posClass: 'bottom-6 right-4 lg:right-10 xl:right-16',
    rotate: -5,
    depth: -0.9,
    floatY: 5,
    floatX: -2,
    duration: 27,
    delay: 0.3,
    frameId: 'df-travel-adventure-riviera-airmail-postcard',
  },
  {
    id: 'h-korean',
    src: SCENE_IMAGES.koreanCafe,
    alt: 'Korean cafe matcha table with afternoon light',
    caption: 'Seoul · Matcha',
    aspect: 'aspect-[4/3]',
    widthClass: 'hidden xl:block w-44',
    posClass: 'top-[42%] left-2',
    rotate: -4,
    depth: 0.6,
    floatY: 4,
    floatX: 2,
    duration: 30,
    delay: 1.1,
    frameId: 'df-soft-aesthetic-korean-matcha-minimal',
  },
  {
    id: 'h-couple',
    src: SCENE_IMAGES.coupleGolden,
    alt: 'Golden hour couple silhouette by coastal dusk',
    caption: 'Golden Dusk',
    aspect: 'aspect-[4/3]',
    widthClass: 'hidden xl:block w-44',
    posClass: 'top-[44%] right-2',
    rotate: 4,
    depth: -0.65,
    floatY: -4,
    floatX: -2,
    duration: 24,
    delay: 0.6,
    frameId: 'df-love-special-moments-couple-polaroid-duo-golden',
  },
];

type FeedSortTab =
  | 'all'
  | 'trending'
  | 'most-saved'
  | 'recently-added'
  | 'multi-walls'
  | 'single';

const FEED_TABS: { id: FeedSortTab; label: string }[] = [
  { id: 'all', label: 'For You' },
  { id: 'trending', label: 'Trending' },
  { id: 'most-saved', label: 'Most Saved' },
  { id: 'recently-added', label: 'Recently Added' },
  { id: 'multi-walls', label: 'Multi-Photo Walls' },
  { id: 'single', label: 'Single Frames' },
];

interface LayoutFilterOption {
  id: string;
  label: string;
  types: FrameLayoutType[];
}

const LAYOUT_STYLE_FILTERS: LayoutFilterOption[] = [
  { id: 'all', label: 'All Layouts', types: [] },
  { id: 'polaroid', label: 'Polaroid', types: ['polaroid'] },
  { id: 'news', label: 'Newspaper & Mag', types: ['newspaper', 'magazine', 'film-poster'] },
  { id: 'retro-tech', label: 'Retro OS & CRT', types: ['retro-window', 'camera-viewfinder'] },
  { id: 'memory-wall', label: 'Memory Walls (6–12)', types: ['memory-wall', 'collage', 'grid', 'moodboard'] },
  { id: 'torn-scrap', label: 'Torn & Scrapbook', types: ['torn-paper', 'scrapbook'] },
  { id: 'film', label: 'Film Strips', types: ['film-strip'] },
  { id: 'romance', label: 'Love Letter & Heart', types: ['love-letter'] },
  { id: 'travel', label: 'Postcard & Boarding Pass', types: ['postcard', 'boarding-pass'] },
  { id: 'story', label: 'Story 9:16', types: ['story'] },
  { id: 'music-card', label: 'Music Card', types: ['music-card'] },
  { id: 'minimal', label: 'Editorial & Minimal', types: ['editorial', 'minimal'] },
];

const BATCH_SIZE = 24;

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
  const galleryRef = useRef<HTMLElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [captionQuickInput, setCaptionQuickInput] = useState('');
  const [activeFeelingTheme, setActiveFeelingTheme] =
    useState<CaptionFeelingTheme>('Love & Romance');
  const [feedTab, setFeedTab] = useState<FeedSortTab>('all');
  const [selectedSubMood, setSelectedSubMood] = useState<string | null>(null);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(
    null
  );
  const [selectedLayoutFilter, setSelectedLayoutFilter] = useState<string>('all');
  const [showAllCategoriesDrawer, setShowAllCategoriesDrawer] = useState(false);
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 90, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 90, damping: 24 });

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroScrollLift = useTransform(scrollYProgress, [0, 1], [0, -20]);
  const heroScrollFade = useTransform(scrollYProgress, [0, 0.85], [1, 0.72]);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(((e.clientX - rect.left) / rect.width - 0.5) * 8);
    mouseY.set(((e.clientY - rect.top) / rect.height - 0.5) * 5);
  };

  const resetHeroPointer = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const activeCategoryMeta = useMemo(
    () => FRAME_CATEGORY_LIST.find((c) => c.id === selectedCategory) || null,
    [selectedCategory]
  );

  const activeCollection = useMemo(
    () => TRENDING_COLLECTIONS.find((c) => c.id === selectedCollectionId) || null,
    [selectedCollectionId]
  );

  const activeLayoutOption = useMemo(
    () =>
      LAYOUT_STYLE_FILTERS.find((l) => l.id === selectedLayoutFilter) ||
      LAYOUT_STYLE_FILTERS[0],
    [selectedLayoutFilter]
  );

  const activeFeelingGroup = useMemo(
    () =>
      FRAMES_WITH_FEELING.find((f) => f.theme === activeFeelingTheme) ||
      FRAMES_WITH_FEELING[0],
    [activeFeelingTheme]
  );

  const filteredFrames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = DISCOVER_FRAME_TEMPLATES.filter((tpl) => {
      if (feedTab === 'trending' && !tpl.trending) return false;
      if (feedTab === 'recently-added' && !tpl.recentlyAdded) return false;
      if (feedTab === 'multi-walls' && tpl.photoSlotsCount < 4) return false;
      if (feedTab === 'single' && tpl.photoSlotsCount !== 1) return false;

      if (selectedCategory !== 'All' && !tpl.categories.includes(selectedCategory)) {
        return false;
      }
      if (selectedSubMood && tpl.subMood !== selectedSubMood) {
        return false;
      }
      if (
        activeCollection &&
        !tpl.categories.some((cat) => activeCollection.categories.includes(cat))
      ) {
        return false;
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
        tpl.musicMeta?.songTitle || '',
        tpl.musicMeta?.artist || '',
        ...tpl.categories,
        ...tpl.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    if (feedTab === 'most-saved') {
      return [...list].sort((a, b) => b.savedCount - a.savedCount);
    }
    return list;
  }, [
    selectedCategory,
    selectedSubMood,
    activeCollection,
    activeLayoutOption,
    feedTab,
    searchQuery,
  ]);

  const visibleFrames = filteredFrames.slice(0, visibleCount);
  const hasMoreFrames = visibleCount < filteredFrames.length;

  const loadMoreFrames = () => {
    if (isLoadingMore || !hasMoreFrames) return;
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, filteredFrames.length));
      setIsLoadingMore(false);
    }, 220);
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
      { rootMargin: '320px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  });

  const handleSurpriseMe = () => {
    const pool = filteredFrames.length > 0 ? filteredFrames : DISCOVER_FRAME_TEMPLATES;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) {
      onPreviewFrame(picked);
    }
  };

  const handleCategoryPick = (cat: FrameCategoryId | 'All') => {
    setSelectedCollectionId(null);
    setSelectedSubMood(null);
    onSelectCategory(cat === selectedCategory ? 'All' : cat);
    setVisibleCount(BATCH_SIZE);
  };

  const handleCollectionPick = (colId: string) => {
    onSelectCategory('All');
    setSelectedSubMood(null);
    setSelectedCollectionId((prev) => (prev === colId ? null : colId));
    setVisibleCount(BATCH_SIZE);
  };

  const handleResetAllFilters = () => {
    onSelectCategory('All');
    setSelectedSubMood(null);
    setSelectedCollectionId(null);
    setSelectedLayoutFilter('all');
    setFeedTab('all');
    setSearchQuery('');
    setVisibleCount(BATCH_SIZE);
  };

  const hasActiveFilter =
    selectedCategory !== 'All' ||
    selectedSubMood !== null ||
    selectedCollectionId !== null ||
    selectedLayoutFilter !== 'all' ||
    feedTab !== 'all' ||
    Boolean(searchQuery.trim());

  return (
    <div className="relative z-10 pb-24 md:pb-16">
      {/* HERO: Dreamy Pinterest Moodboard */}
      <section
        ref={heroRef}
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={resetHeroPointer}
        className="relative min-h-[calc(100vh-5rem)] flex flex-col justify-center overflow-hidden px-4 sm:px-8 py-10 lg:py-14"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none flex items-center justify-center"
        >
          <div
            className="ambient-wash w-[580px] h-[580px] rounded-full blur-3xl opacity-45"
            style={{
              background:
                'radial-gradient(circle, rgba(168,185,171,0.36) 0%, rgba(170,187,197,0.25) 45%, rgba(248,246,240,0) 75%)',
            }}
          />
        </div>

        <div className="relative max-w-[1360px] mx-auto w-full min-h-[480px] lg:min-h-[580px] flex items-center justify-center">
          {/* Desktop Floating Photographs */}
          <motion.div
            style={prefersReduced ? undefined : { y: heroScrollLift, opacity: heroScrollFade }}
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

          {/* Center Editorial Headline & CTAs */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 max-w-xl mx-auto text-center px-3 sm:px-6 py-8 rounded-3xl bg-[#FAF4F0]/68 backdrop-blur-[3px]"
          >
            <p className="font-decorative italic text-lg sm:text-xl text-[#572632] mb-3">
              Cutscene · {DISCOVER_FRAME_TEMPLATES.length} Original Frames · 12 Mood Worlds
            </p>

            <motion.h1
              initial={prefersReduced ? false : { opacity: 0, y: 8, filter: 'blur(5px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 1.05, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-4xl sm:text-6xl lg:text-[4rem] leading-[1.06] tracking-tight text-[#261B1D] [text-wrap:balance]">
              A little space for{' '}
              <span className="font-decorative italic font-normal text-[#572632]">
                pretty pictures.
              </span>
            </motion.h1>

            <p className="font-body text-sm sm:text-base text-[#261B1D]/75 mt-5 max-w-md mx-auto leading-relaxed">
              Discover newspapers, retro OS windows, 12-photo walls, marigold keepsakes & coquette frames. Add your photos, caption, and song.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <TactileButton
                type="button"
                rippleTone="light"
                hoverScale={1.03}
                tapScale={0.96}
                onClick={() =>
                  galleryRef.current?.scrollIntoView({ behavior: 'smooth' })
                }
                className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[#572632] hover:bg-[#572632]/92 text-[#FAF4F0] font-ui text-sm font-semibold shadow-[0_12px_30px_rgba(87,38,50,0.24)] transition-colors cursor-pointer"
              >
                <span>Explore {DISCOVER_FRAME_TEMPLATES.length} frames</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </TactileButton>

              <TactileButton
                type="button"
                rippleTone="rose"
                hoverScale={1.02}
                tapScale={0.96}
                onClick={() => onOpenCaptionMatcher()}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-[#FFFFFF]/92 hover:bg-[#EBC9CD]/35 text-[#261B1D] border border-[#E8D7C9] font-ui text-sm font-semibold transition-colors cursor-pointer"
              >
                <Wand2 className="w-4 h-4 text-[#572632]" />
                <span>Match by Caption</span>
              </TactileButton>
            </div>
          </motion.div>
        </div>

        {/* Mobile Scrapbook Strip */}
        <div className="md:hidden mt-2 grid grid-cols-3 gap-2.5 max-w-md mx-auto w-full">
          {HERO_PHOTOS.slice(0, 3).map((photo, i) => {
            const tpl =
              DISCOVER_FRAME_TEMPLATES.find((t) => t.id === photo.frameId) ||
              DISCOVER_FRAME_TEMPLATES[0];
            return (
              <TactileButton
                key={photo.id}
                type="button"
                tapScale={0.94}
                rippleTone="rose"
                onClick={() => onPreviewFrame(tpl)}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.08 }}
                style={{ transform: `rotate(${i === 0 ? -3 : i === 2 ? 3 : 0}deg)` }}
                className="bg-[#FFFFFF] p-1.5 rounded-xl border border-[#E8D7C9] shadow-md text-left cursor-pointer"
              >
                <div className="aspect-[3/4] rounded-lg overflow-hidden">
                  <EditorialPhoto
                    src={photo.src}
                    alt={photo.alt}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="font-decorative italic text-[11px] text-[#261B1D] truncate mt-1 text-center">
                  {photo.caption}
                </p>
              </TactileButton>
            );
          })}
        </div>
      </section>

      {/* FIND A FRAME FOR MY CAPTION STUDIO BAR */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-8 pt-6 pb-8 border-t border-[#E8D7C9]">
        <div className="rounded-3xl bg-[#FFFFFF] border border-[#E8D7C9] p-5 sm:p-7 shadow-[0_8px_28px_rgba(38,27,29,0.04)] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-lg">
            <p className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[#572632]">
              Caption-to-Frame Matcher
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#261B1D] mt-1">
              Have a caption in mind? Find its frame.
            </h2>
            <p className="font-body text-xs sm:text-sm text-[#261B1D]/70 mt-1.5">
              Type any sentence, quote, or vibe—we’ll recommend editable frames and matching lines.
            </p>
          </div>

          <div className="flex-1 max-w-2xl space-y-2.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onOpenCaptionMatcher(
                  captionQuickInput.trim() || 'Wish I could pause this moment'
                );
              }}
              className="flex flex-col sm:flex-row gap-2"
            >
              <div className="relative flex-1">
                <Wand2 className="w-4 h-4 text-[#572632] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={captionQuickInput}
                  onChange={(e) => setCaptionQuickInput(e.target.value)}
                  placeholder="Type your caption (e.g. 'Somewhere in another universe')..."
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#FAF4F0] border border-[#E8D7C9] font-body text-sm text-[#261B1D] focus:outline-none focus:ring-2 focus:ring-[#572632]/25"
                />
              </div>
              <TactileButton
                type="submit"
                rippleTone="light"
                className="h-11 px-5 rounded-xl bg-[#572632] hover:bg-[#572632]/90 text-[#FAF4F0] font-ui text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Find Frames</span>
              </TactileButton>
              <TactileButton
                type="button"
                rippleTone="dark"
                onClick={() => {
                  const random = getRandomFeelingCaption();
                  setCaptionQuickInput(random.text);
                  onOpenCaptionMatcher(random.text);
                }}
                className="h-11 px-4 rounded-xl bg-[#EBC9CD]/75 hover:bg-[#EBC9CD] text-[#572632] font-ui text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <Dice5 className="w-4 h-4" />
                <span>Random</span>
              </TactileButton>
            </form>

            <DraggableHorizontalScroll className="flex items-center gap-1.5 py-0.5">
              <span className="font-ui text-[11px] text-[#261B1D]/55 whitespace-nowrap">
                Trending:
              </span>
              {TRENDING_CAPTIONS.slice(0, 6).map((cap) => (
                <TactileButton
                  key={cap}
                  type="button"
                  tapScale={0.95}
                  rippleTone="rose"
                  onClick={() => onOpenCaptionMatcher(cap)}
                  className="px-2.5 py-1 rounded-lg bg-[#FAF4F0] border border-[#E8D7C9] hover:border-[#C58D98] font-decorative italic text-xs text-[#261B1D] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  “{cap}”
                </TactileButton>
              ))}
            </DraggableHorizontalScroll>
          </div>
        </div>
      </section>

      {/* FRAMES WITH A FEELING SHOWCASE */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-8 pb-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
          <div>
            <p className="font-decorative italic text-base sm:text-lg text-[#572632]">
              Caption-First Frame Collection
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#261B1D]">
              Frames with a Feeling
            </h2>
          </div>

          <TactileButton
            type="button"
            rippleTone="rose"
            onClick={() => {
              const picked = getRandomFeelingCaption(activeFeelingTheme);
              onOpenCaptionMatcher(picked.text);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] hover:border-[#572632]/45 font-ui text-xs font-semibold text-[#572632] cursor-pointer self-start sm:self-auto"
          >
            <Dice5 className="w-3.5 h-3.5" />
            <span>Random {activeFeelingTheme} Caption</span>
          </TactileButton>
        </div>

        {/* 8 Feeling Theme Tabs with sliding highlight */}
        <DraggableHorizontalScroll className="flex items-center gap-2 pb-3">
          {FRAMES_WITH_FEELING.map((group) => {
            const active = activeFeelingTheme === group.theme;
            return (
              <TactileButton
                key={group.theme}
                type="button"
                tapScale={0.95}
                rippleTone={active ? 'light' : 'rose'}
                onClick={() => setActiveFeelingTheme(group.theme)}
                className={`relative px-3.5 py-2 rounded-xl font-ui text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'text-[#FAF4F0]'
                    : 'bg-[#FFFFFF] border border-[#E8D7C9] text-[#261B1D]/80 hover:border-[#C58D98]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="explore-feeling-highlight"
                    transition={SLIDE_INDICATOR_SPRING}
                    className="absolute inset-0 rounded-xl bg-[#572632] shadow-xs"
                  />
                )}
                <span className="relative z-[1]">{group.theme}</span>
              </TactileButton>
            );
          })}
        </DraggableHorizontalScroll>

        {/* Feeling Captions Bar */}
        <DraggableHorizontalScroll className="flex items-center gap-2 pb-4">
          {activeFeelingGroup.sampleCaptions.map((cap) => (
            <TactileButton
              key={cap}
              type="button"
              tapScale={0.95}
              rippleTone="dark"
              onClick={() => onOpenCaptionMatcher(cap)}
              className="px-3 py-1.5 rounded-xl bg-[#EBC9CD]/35 border border-[#C58D98]/40 hover:bg-[#EBC9CD]/65 font-decorative italic text-sm text-[#572632] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              “{cap}”
            </TactileButton>
          ))}
        </DraggableHorizontalScroll>

        {/* Curated Feeling Frames Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {activeFeelingGroup.frames.slice(0, 6).map((tpl) => {
            const saved = favouriteIds.includes(tpl.id);
            const selected = selectedFrameId === tpl.id;
            return (
              <motion.div
                key={tpl.id}
                whileHover={prefersReduced ? undefined : { y: -3 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                className={`bg-[#FFFFFF] rounded-2xl border p-2.5 flex flex-col justify-between gap-2 transition-shadow ${
                  selected
                    ? 'border-[#572632]/55 ring-2 ring-[#EBC9CD] shadow-[0_0_24px_rgba(197,141,152,0.5)]'
                    : 'border-[#E8D7C9] shadow-xs hover:shadow-md'
                }`}
              >
                <div className="relative">
                  <TactileButton
                    type="button"
                    tapScale={0.96}
                    rippleTone="rose"
                    onClick={() => onPreviewFrame(tpl)}
                    className="w-full rounded-xl overflow-hidden cursor-pointer block"
                  >
                    <FrameTemplateBlueprint
                      template={tpl}
                      compact={true}
                      showSlotHints={false}
                    />
                  </TactileButton>
                  <TactileButton
                    type="button"
                    tapScale={0.84}
                    rippleTone="dark"
                    onClick={() => onToggleFavourite(tpl.id)}
                    aria-label="Toggle save frame"
                    className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-[#FAF4F0]/90 flex items-center justify-center cursor-pointer"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        saved ? 'fill-[#572632] text-[#572632]' : 'text-[#572632]'
                      }`}
                    />
                  </TactileButton>
                </div>

                <div>
                  <p className="font-decorative italic text-xs text-[#572632] truncate">
                    “{tpl.featuredCaption || tpl.name}”
                  </p>
                  <p className="font-display text-xs text-[#261B1D] truncate mt-0.5">
                    {tpl.name}
                  </p>
                  <TactileButton
                    type="button"
                    tapScale={0.94}
                    rippleTone="dark"
                    onClick={() => onUseFrame(tpl)}
                    className="mt-2 w-full py-1.5 rounded-lg bg-[#FAF4F0] hover:bg-[#572632] text-[#572632] hover:text-[#FAF4F0] border border-[#E8D7C9] font-ui text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    Use Frame
                  </TactileButton>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* EXPLORE PINTEREST-STYLE MASONRY GALLERY */}
      <section
        id="explore-gallery"
        ref={galleryRef}
        className="max-w-[1360px] mx-auto px-4 sm:px-8 pt-8 border-t border-[#E8D7C9]"
      >
        {/* Trending Collections Strip */}
        <div className="mb-7">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#572632]" />
              <p className="font-ui text-xs font-semibold tracking-wider uppercase text-[#572632]/85">
                Featured Style Collections
              </p>
            </div>
            {selectedCollectionId && (
              <button
                type="button"
                onClick={() => setSelectedCollectionId(null)}
                className="font-ui text-xs font-semibold text-[#572632] hover:underline cursor-pointer"
              >
                Clear collection
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
            {TRENDING_COLLECTIONS.map((col) => {
              const active = selectedCollectionId === col.id;
              return (
                <TactileButton
                  key={col.id}
                  type="button"
                  tapScale={0.96}
                  hoverScale={1.02}
                  rippleTone="light"
                  onClick={() => handleCollectionPick(col.id)}
                  className={`group relative rounded-2xl overflow-hidden text-left aspect-[16/10] border transition-shadow cursor-pointer ${
                    active
                      ? 'border-[#572632] ring-2 ring-[#572632] ring-offset-2 ring-offset-[#FAF4F0] shadow-[0_0_24px_rgba(197,141,152,0.45)]'
                      : 'border-[#E8D7C9] hover:border-[#C58D98]'
                  }`}
                >
                  <EditorialPhoto
                    src={col.coverImage}
                    alt={col.label}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#261B1D]/88 via-[#261B1D]/35 to-transparent p-2.5 flex flex-col justify-end text-[#FAF4F0]">
                    <p className="font-display text-xs sm:text-sm leading-tight truncate">
                      {col.label}
                    </p>
                    <p className="font-body text-[10px] text-[#FAF4F0]/75 truncate mt-0.5">
                      {col.description}
                    </p>
                  </div>
                </TactileButton>
              );
            })}
          </div>
        </div>

        {/* Header & Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-4">
          <div>
            <p className="font-decorative italic text-base sm:text-lg text-[#572632]">
              {activeCollection
                ? activeCollection.description
                : activeCategoryMeta
                ? activeCategoryMeta.subtitle
                : '360 Original Editable Templates · 12 Categories'}
            </p>
            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="font-display text-3xl sm:text-4xl text-[#261B1D]">
                {activeCollection
                  ? activeCollection.label
                  : selectedCategory === 'All'
                  ? 'Explore All Frames'
                  : selectedCategory}
              </h2>
              <span className="font-ui text-xs text-[#261B1D]/55 tabular-nums">
                {filteredFrames.length}{' '}
                {filteredFrames.length === 1 ? 'frame' : 'frames'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-[#572632]/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(BATCH_SIZE);
                }}
                placeholder={`Search ${DISCOVER_FRAME_TEMPLATES.length} frames...`}
                aria-label="Search frames"
                className="h-10 pl-9 pr-3 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] text-xs font-body text-[#261B1D] placeholder:text-[#261B1D]/45 focus:outline-none focus:ring-2 focus:ring-[#572632]/25 w-full sm:w-52"
              />
            </div>

            <TactileButton
              type="button"
              rippleTone="dark"
              onClick={handleSurpriseMe}
              className="h-10 px-3.5 rounded-xl bg-[#EBC9CD]/75 hover:bg-[#EBC9CD] text-[#572632] font-ui text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Surprise Me</span>
            </TactileButton>

            <TactileButton
              type="button"
              rippleTone={showAllCategoriesDrawer ? 'light' : 'rose'}
              onClick={() => setShowAllCategoriesDrawer((v) => !v)}
              className={`h-10 px-3.5 rounded-xl border font-ui text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                showAllCategoriesDrawer
                  ? 'bg-[#572632] text-[#FAF4F0] border-[#572632]'
                  : 'bg-[#FFFFFF] border-[#E8D7C9] hover:border-[#C58D98] text-[#261B1D]'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>12 Categories</span>
              {showAllCategoriesDrawer ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </TactileButton>

            <TactileButton
              type="button"
              rippleTone="rose"
              onClick={() => onNavigate('categories')}
              className="h-10 px-3.5 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] hover:border-[#C58D98] font-ui text-xs font-semibold text-[#261B1D] cursor-pointer whitespace-nowrap"
            >
              Visual Index →
            </TactileButton>
          </div>
        </div>

        {/* Expandable All-12 Categories Directory Drawer */}
        {showAllCategoriesDrawer && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: -8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mb-5 p-4 sm:p-5 rounded-3xl bg-[#FFFFFF] border border-[#E8D7C9] shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between">
              <p className="font-display text-lg text-[#261B1D]">
                12 Master Categories (30 frames each)
              </p>
              <TactileButton
                type="button"
                tapScale={0.88}
                rippleTone="dark"
                onClick={() => setShowAllCategoriesDrawer(false)}
                aria-label="Close category directory"
                className="w-7 h-7 rounded-full bg-[#FAF4F0] border border-[#E8D7C9] flex items-center justify-center text-[#261B1D] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </TactileButton>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {FRAME_CATEGORY_LIST.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <TactileButton
                    key={cat.id}
                    type="button"
                    tapScale={0.96}
                    rippleTone={active ? 'light' : 'rose'}
                    onClick={() => {
                      handleCategoryPick(cat.id);
                      setShowAllCategoriesDrawer(false);
                    }}
                    style={
                      active
                        ? { backgroundColor: cat.accentHex, borderColor: cat.accentHex }
                        : { backgroundColor: cat.surfaceHex }
                    }
                    className={`p-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'text-[#FAF4F0]'
                        : 'border-[#E8D7C9] text-[#261B1D] hover:border-[#572632]/45'
                    }`}
                  >
                    <p className="font-display text-sm leading-tight truncate">
                      {cat.title}
                    </p>
                    <p
                      className={`font-body text-[11px] truncate mt-0.5 ${
                        active ? 'text-[#FAF4F0]/80' : 'text-[#261B1D]/65'
                      }`}
                    >
                      {cat.subMoods.slice(0, 3).join(' · ')}
                    </p>
                  </TactileButton>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Discover Feed Sort Tabs with Sliding Highlight */}
        <DraggableHorizontalScroll className="flex items-center gap-1.5 pb-2.5">
          {FEED_TABS.map((tab) => {
            const active = feedTab === tab.id;
            return (
              <TactileButton
                key={tab.id}
                type="button"
                tapScale={0.95}
                rippleTone={active ? 'light' : 'rose'}
                onClick={() => {
                  setFeedTab(tab.id);
                  setVisibleCount(BATCH_SIZE);
                }}
                className={`relative px-3 py-1.5 rounded-xl font-ui text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  active
                    ? 'text-[#FAF4F0]'
                    : 'bg-[#FAF4F0] text-[#261B1D]/75 hover:bg-[#FFFFFF]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="explore-feed-tab-highlight"
                    transition={SLIDE_INDICATOR_SPRING}
                    className="absolute inset-0 rounded-xl bg-[#261B1D]"
                  />
                )}
                <span className="relative z-[1] inline-flex items-center gap-1.5">
                  {tab.id === 'trending' && <Flame className="w-3 h-3" />}
                  <span>{tab.label}</span>
                </span>
              </TactileButton>
            );
          })}
        </DraggableHorizontalScroll>

        {/* 12 Category Horizontal Swipe & Drag Bar with Sliding Highlight Indicator */}
        <DraggableHorizontalScroll className="flex items-center gap-2 pb-2.5">
          <TactileButton
            type="button"
            tapScale={0.95}
            rippleTone={selectedCategory === 'All' && !selectedCollectionId ? 'light' : 'rose'}
            onClick={() => handleCategoryPick('All')}
            className={`relative px-3.5 py-2 rounded-xl font-ui text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCategory === 'All' && !selectedCollectionId
                ? 'text-[#FAF4F0]'
                : 'bg-[#FFFFFF] border border-[#E8D7C9] text-[#261B1D]/80 hover:border-[#C58D98]'
            }`}
          >
            {selectedCategory === 'All' && !selectedCollectionId && (
              <motion.span
                layoutId="explore-category-highlight"
                transition={SLIDE_INDICATOR_SPRING}
                className="absolute inset-0 rounded-xl bg-[#572632] shadow-xs"
              />
            )}
            <span className="relative z-[1]">
              All Frames ({DISCOVER_FRAME_TEMPLATES.length})
            </span>
          </TactileButton>

          {FRAME_CATEGORY_LIST.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <TactileButton
                key={cat.id}
                type="button"
                tapScale={0.95}
                rippleTone={active ? 'light' : 'rose'}
                onClick={() => handleCategoryPick(cat.id)}
                className={`relative px-3.5 py-2 rounded-xl font-ui text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#FAF4F0]'
                    : 'bg-[#FFFFFF] border border-[#E8D7C9] text-[#261B1D]/80 hover:border-[#C58D98]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="explore-category-highlight"
                    transition={SLIDE_INDICATOR_SPRING}
                    style={{ backgroundColor: cat.accentHex }}
                    className="absolute inset-0 rounded-xl shadow-xs"
                  />
                )}
                <span className="relative z-[1]">{cat.title}</span>
              </TactileButton>
            );
          })}
        </DraggableHorizontalScroll>

        {/* Sub-Mood Chips when a Category is selected */}
        {activeCategoryMeta && (
          <DraggableHorizontalScroll className="flex items-center gap-1.5 pb-2.5">
            <span className="font-ui text-[10px] font-semibold uppercase tracking-wider text-[#572632]/75 whitespace-nowrap mr-1">
              Sub-Moods:
            </span>
            <TactileButton
              type="button"
              tapScale={0.95}
              rippleTone={!selectedSubMood ? 'light' : 'rose'}
              onClick={() => {
                setSelectedSubMood(null);
                setVisibleCount(BATCH_SIZE);
              }}
              className={`relative px-2.5 py-1 rounded-lg font-ui text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                !selectedSubMood
                  ? 'text-[#FAF4F0]'
                  : 'bg-[#FFFFFF] border border-[#E8D7C9] text-[#261B1D]/75'
              }`}
            >
              {!selectedSubMood && (
                <motion.span
                  layoutId="explore-submood-highlight"
                  transition={SLIDE_INDICATOR_SPRING}
                  className="absolute inset-0 rounded-lg bg-[#572632]"
                />
              )}
              <span className="relative z-[1]">All {activeCategoryMeta.title}</span>
            </TactileButton>
            {activeCategoryMeta.subMoods.map((sm) => {
              const active = selectedSubMood === sm;
              return (
                <TactileButton
                  key={sm}
                  type="button"
                  tapScale={0.95}
                  rippleTone="dark"
                  onClick={() => {
                    setSelectedSubMood(active ? null : sm);
                    setVisibleCount(BATCH_SIZE);
                  }}
                  className={`relative px-2.5 py-1 rounded-lg font-ui text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#572632] font-semibold'
                      : 'bg-[#FFFFFF] border border-[#E8D7C9] text-[#261B1D]/75 hover:border-[#C58D98]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="explore-submood-highlight"
                      transition={SLIDE_INDICATOR_SPRING}
                      className="absolute inset-0 rounded-lg bg-[#EBC9CD]"
                    />
                  )}
                  <span className="relative z-[1]">{sm}</span>
                </TactileButton>
              );
            })}
          </DraggableHorizontalScroll>
        )}

        {/* Layout Structure Style Filter Bar */}
        <DraggableHorizontalScroll className="flex items-center gap-1.5 pb-5 mb-2 border-b border-[#E8D7C9]/60">
          <span className="font-ui text-[10px] font-semibold uppercase tracking-wider text-[#572632]/70 whitespace-nowrap mr-1">
            Layout:
          </span>
          {LAYOUT_STYLE_FILTERS.map((opt) => {
            const active = selectedLayoutFilter === opt.id;
            return (
              <TactileButton
                key={opt.id}
                type="button"
                tapScale={0.95}
                rippleTone="dark"
                onClick={() => {
                  setSelectedLayoutFilter(opt.id);
                  setVisibleCount(BATCH_SIZE);
                }}
                className={`relative px-2.5 py-1.5 rounded-lg font-ui text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#572632] font-semibold'
                    : 'bg-transparent text-[#261B1D]/70 hover:bg-[#FFFFFF] hover:text-[#261B1D]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="explore-layout-highlight"
                    transition={SLIDE_INDICATOR_SPRING}
                    className="absolute inset-0 rounded-lg bg-[#EBC9CD]"
                  />
                )}
                <span className="relative z-[1]">{opt.label}</span>
              </TactileButton>
            );
          })}

          {hasActiveFilter && (
            <TactileButton
              type="button"
              tapScale={0.94}
              rippleTone="dark"
              onClick={handleResetAllFilters}
              className="ml-auto px-2.5 py-1.5 rounded-lg bg-[#EBC9CD]/80 text-[#572632] font-ui text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Reset Filters</span>
            </TactileButton>
          )}
        </DraggableHorizontalScroll>

        {/* Masonry Gallery */}
        {filteredFrames.length === 0 ? (
          <div className="bg-[#FFFFFF] rounded-3xl border border-[#E8D7C9] p-12 text-center mt-4">
            <p className="font-display text-2xl text-[#261B1D] mb-2">
              No frames matched your filter
            </p>
            <p className="font-body text-sm text-[#261B1D]/65 mb-5">
              Try clearing your layout filter or switching to another aesthetic category.
            </p>
            <TactileButton
              type="button"
              rippleTone="light"
              onClick={handleResetAllFilters}
              className="px-5 py-2.5 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer"
            >
              Show All {DISCOVER_FRAME_TEMPLATES.length} Frames
            </TactileButton>
          </div>
        ) : (
          <>
            <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-3.5 sm:gap-5 pt-2">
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
                  onFindSimilar={(t) => handleCategoryPick(t.categories[0])}
                />
              ))}
            </div>

            {hasMoreFrames ? (
              <div ref={sentinelRef} className="pt-6 pb-8 flex flex-col items-center gap-4">
                {isLoadingMore && (
                  <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-52 rounded-2xl bg-[#E8D7C9]/45 animate-pulse"
                      />
                    ))}
                  </div>
                )}
                <div className="flex flex-col items-center gap-2">
                  <TactileButton
                    type="button"
                    rippleTone="rose"
                    onClick={loadMoreFrames}
                    className="px-7 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] hover:border-[#572632]/45 font-ui text-xs font-semibold text-[#572632] cursor-pointer transition-colors shadow-sm"
                  >
                    {isLoadingMore
                      ? 'Loading more frames...'
                      : `Load More Frames (${filteredFrames.length - visibleFrames.length} left)`}
                  </TactileButton>
                  <p className="font-ui text-[11px] text-[#261B1D]/50 tabular-nums">
                    Showing {visibleFrames.length} of {filteredFrames.length} frames
                  </p>
                </div>
              </div>
            ) : (
              <div className="pt-6 pb-4 text-center">
                <p className="font-decorative italic text-base text-[#572632]/75">
                  You’ve explored all {filteredFrames.length} matching frames
                </p>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};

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

  return (
    <motion.div
      style={prefersReduced ? undefined : { x, y }}
      initial={prefersReduced ? false : { opacity: 0, scale: 0.97, rotate: photo.rotate - 1.5, filter: 'blur(7px)' }}
      animate={{ opacity: 1, scale: 1, rotate: photo.rotate, filter: 'blur(0px)' }}
      transition={{ duration: 1.15, delay: 0.16 + photo.delay * 0.18, ease: [0.16, 1, 0.3, 1] }}
      className={`absolute ${photo.posClass} ${photo.widthClass} pointer-events-auto z-10`}
    >
      <motion.button
        type="button"
        onClick={onClick}
        animate={
          prefersReduced
            ? undefined
            : {
                y: [0, photo.floatY, 0],
                x: [0, photo.floatX, 0],
                rotate: [0, photo.depth > 0 ? 0.55 : -0.55, 0],
              }
        }
        transition={{
          duration: photo.duration,
          delay: photo.delay,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        whileHover={prefersReduced ? undefined : { scale: 1.05, rotate: 0 }}
        whileTap={prefersReduced ? undefined : { scale: 0.95, transition: TACTILE_SPRING }}
        className="w-full text-left bg-[#FFFFFF] p-2 pb-3 rounded-2xl border border-[#E8D7C9] shadow-[0_18px_42px_rgba(38,27,29,0.12)] hover:shadow-[0_24px_54px_rgba(87,38,50,0.2)] transition-shadow cursor-pointer touch-manipulation group"
      >
        <div className={`w-full overflow-hidden rounded-xl bg-[#FAF4F0] ${photo.aspect}`}>
          <EditorialPhoto
            src={photo.src}
            alt={photo.alt}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <p className="font-decorative italic text-xs text-[#261B1D]/85 text-center mt-2 truncate">
          {photo.caption}
        </p>
      </motion.button>
    </motion.div>
  );
};
