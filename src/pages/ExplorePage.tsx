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
  Flame,
  Grid,
  Search,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import {
  DISCOVER_FRAME_TEMPLATES,
  FRAME_CATEGORY_LIST,
  SCENE_IMAGES,
  TRENDING_COLLECTIONS,
} from '../data/discoverFrames';
import {
  DiscoverFrameTemplate,
  FrameCategoryId,
  FrameLayoutType,
  NavPage,
} from '../types/cutscene';
import { DiscoverFrameCard } from '../components/DiscoverFrameCard';
import { EditorialPhoto, StickerGraphic } from '../components/EditorialArtwork';

interface ExplorePageProps {
  selectedCategory: FrameCategoryId | 'All';
  onSelectCategory: (cat: FrameCategoryId | 'All') => void;
  favouriteIds: string[];
  onToggleFavourite: (id: string) => void;
  onPreviewFrame: (template: DiscoverFrameTemplate) => void;
  onUseFrame: (template: DiscoverFrameTemplate) => void;
  onNavigate: (page: NavPage) => void;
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
    caption: 'Paris · Monograph',
    aspect: 'aspect-[3/4]',
    widthClass: 'w-40 lg:w-48 xl:w-52',
    posClass: 'top-6 left-2 lg:left-6 xl:left-10',
    rotate: -7,
    depth: 1.1,
    floatY: 10,
    floatX: 5,
    duration: 6.4,
    delay: 0,
    frameId: 'df-pinterest-girl-paris-sunlit-monograph',
  },
  {
    id: 'h-saree',
    src: SCENE_IMAGES.ethnicSaree,
    alt: 'Warm silk saree portrait with golden light',
    caption: 'Saree Diaries',
    aspect: 'aspect-[4/5]',
    widthClass: 'w-36 lg:w-44 xl:w-48',
    posClass: 'top-8 right-2 lg:right-8 xl:right-12',
    rotate: 6,
    depth: -1.05,
    floatY: -11,
    floatX: -5,
    duration: 7.2,
    delay: 0.4,
    frameId: 'df-saree-ethnic-looks-saree-heirloom-plate',
  },
  {
    id: 'h-birthday',
    src: SCENE_IMAGES.birthdayCake,
    alt: 'Vintage birthday cake with glowing candles',
    caption: 'Birthday Wish',
    aspect: 'aspect-square',
    widthClass: 'w-36 lg:w-44',
    posClass: 'bottom-10 left-4 lg:left-12 xl:left-16',
    rotate: 5,
    depth: 0.85,
    floatY: -9,
    floatX: 5,
    duration: 6.8,
    delay: 0.8,
    frameId: 'df-birthday-celebration-blush-gingham-cake',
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
    floatY: 10,
    floatX: -5,
    duration: 7.5,
    delay: 0.3,
    frameId: 'df-travel-diaries-airmail-riviera-postcard',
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
    floatY: 8,
    floatX: 4,
    duration: 8.1,
    delay: 1.1,
    frameId: 'df-korean-aesthetic-seoul-matcha-minimal',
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
    floatY: -8,
    floatX: -4,
    duration: 7.9,
    delay: 0.6,
    frameId: 'df-dreamy-romantic-golden-love-story-arch',
  },
];

interface LayoutFilterOption {
  id: string;
  label: string;
  types: FrameLayoutType[];
}

const LAYOUT_STYLE_FILTERS: LayoutFilterOption[] = [
  { id: 'all', label: 'All Styles', types: [] },
  { id: 'polaroid', label: 'Polaroid', types: ['polaroid'] },
  { id: 'torn-paper', label: 'Torn Paper', types: ['torn-paper'] },
  { id: 'film-camera', label: 'Film & Camera', types: ['film-strip', 'camera-viewfinder'] },
  { id: 'magazine', label: 'Magazine & Arch', types: ['magazine', 'editorial'] },
  { id: 'scrapbook', label: 'Scrapbook', types: ['scrapbook'] },
  { id: 'moodboard', label: 'Moodboard & Collage', types: ['moodboard', 'collage', 'grid'] },
  { id: 'story', label: 'Story 9:16', types: ['story'] },
  { id: 'music-card', label: 'Music Card', types: ['music-card'] },
  { id: 'postcard', label: 'Postcard', types: ['postcard'] },
  { id: 'minimal', label: 'Minimal Mat', types: ['minimal'] },
];

const BATCH_SIZE = 24;

export const ExplorePage: React.FC<ExplorePageProps> = ({
  selectedCategory,
  onSelectCategory,
  favouriteIds,
  onToggleFavourite,
  onPreviewFrame,
  onUseFrame,
  onNavigate,
}) => {
  const prefersReduced = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const galleryRef = useRef<HTMLElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [trendingOnly, setTrendingOnly] = useState(false);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);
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
  const heroScrollLift = useTransform(scrollYProgress, [0, 1], [0, -65]);
  const heroScrollFade = useTransform(scrollYProgress, [0, 0.85], [1, 0.3]);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(((e.clientX - rect.left) / rect.width - 0.5) * 24);
    mouseY.set(((e.clientY - rect.top) / rect.height - 0.5) * 16);
  };

  const resetHeroPointer = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const activeCollection = useMemo(
    () => TRENDING_COLLECTIONS.find((c) => c.id === selectedCollectionId) || null,
    [selectedCollectionId]
  );

  const activeLayoutOption = useMemo(
    () => LAYOUT_STYLE_FILTERS.find((l) => l.id === selectedLayoutFilter) || LAYOUT_STYLE_FILTERS[0],
    [selectedLayoutFilter]
  );

  const filteredFrames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DISCOVER_FRAME_TEMPLATES.filter((tpl) => {
      if (trendingOnly && !tpl.trending) return false;
      if (
        selectedCategory !== 'All' &&
        !tpl.categories.includes(selectedCategory)
      ) {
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
  }, [selectedCategory, activeCollection, activeLayoutOption, trendingOnly, searchQuery]);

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
    onSelectCategory(cat === selectedCategory ? 'All' : cat);
    setVisibleCount(BATCH_SIZE);
  };

  const handleCollectionPick = (colId: string) => {
    onSelectCategory('All');
    setSelectedCollectionId((prev) => (prev === colId ? null : colId));
    setVisibleCount(BATCH_SIZE);
  };

  const handleResetAllFilters = () => {
    onSelectCategory('All');
    setSelectedCollectionId(null);
    setSelectedLayoutFilter('all');
    setTrendingOnly(false);
    setSearchQuery('');
    setVisibleCount(BATCH_SIZE);
  };

  const hasActiveFilter =
    selectedCategory !== 'All' ||
    selectedCollectionId !== null ||
    selectedLayoutFilter !== 'all' ||
    trendingOnly ||
    Boolean(searchQuery.trim());

  const categoryGroups = useMemo(() => {
    const groups: ('Celebrations & Style' | 'Aesthetics & Moods' | 'Formats & Storytelling')[] = [
      'Celebrations & Style',
      'Aesthetics & Moods',
      'Formats & Storytelling',
    ];
    return groups.map((group) => ({
      group,
      items: FRAME_CATEGORY_LIST.filter((c) => c.group === group),
    }));
  }, []);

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
            className="w-[580px] h-[580px] rounded-full blur-3xl opacity-55"
            style={{
              background:
                'radial-gradient(circle, rgba(235,201,205,0.6) 0%, rgba(232,215,201,0.35) 45%, rgba(250,244,240,0) 75%)',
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

            {!prefersReduced && (
              <>
                <motion.div
                  animate={{ y: [0, -10, 0], rotate: [0, 12, 0] }}
                  transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute top-[22%] left-[25%]"
                >
                  <StickerGraphic id="starlight" className="w-7 h-7 opacity-85" />
                </motion.div>
                <motion.div
                  animate={{ y: [0, 9, 0], rotate: [0, -10, 0] }}
                  transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
                  className="absolute bottom-[22%] right-[24%]"
                >
                  <StickerGraphic id="bow" className="w-11 h-8 opacity-85" />
                </motion.div>
              </>
            )}
          </motion.div>

          {/* Center Editorial Headline & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 max-w-xl mx-auto text-center px-3 sm:px-6 py-8 rounded-3xl bg-[#FAF4F0]/65 backdrop-blur-[3px]"
          >
            <p className="font-decorative italic text-lg sm:text-xl text-[#572632] mb-3">
              Cutscene · {DISCOVER_FRAME_TEMPLATES.length} Aesthetic Frames · 29 Moods
            </p>

            <h1 className="font-display text-4xl sm:text-6xl lg:text-[4rem] leading-[1.06] tracking-tight text-[#261B1D] [text-wrap:balance]">
              A little space for{' '}
              <span className="font-decorative italic font-normal text-[#572632]">
                pretty pictures.
              </span>
            </h1>

            <p className="font-body text-sm sm:text-base text-[#261B1D]/75 mt-5 max-w-md mx-auto leading-relaxed">
              Discover Pinterest-ready photo frames. Drop in your photos, style your text, and pair a matching caption and song.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <motion.button
                type="button"
                whileHover={prefersReduced ? undefined : { scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() =>
                  galleryRef.current?.scrollIntoView({ behavior: 'smooth' })
                }
                className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[#572632] hover:bg-[#572632]/92 text-[#FAF4F0] font-ui text-sm font-semibold shadow-[0_12px_30px_rgba(87,38,50,0.24)] transition-all cursor-pointer"
              >
                <span>Explore {DISCOVER_FRAME_TEMPLATES.length} frames</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={prefersReduced ? undefined : { scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleSurpriseMe}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-[#FFFFFF]/90 hover:bg-[#EBC9CD]/35 text-[#261B1D] border border-[#E8D7C9] font-ui text-sm font-semibold transition-colors cursor-pointer"
              >
                <Shuffle className="w-4 h-4 text-[#572632]" />
                <span>Surprise Me</span>
              </motion.button>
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
              <motion.button
                key={photo.id}
                type="button"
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
              </motion.button>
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
              <Sparkles className="w-4 h-4 text-[#572632]" />
              <p className="font-ui text-xs font-semibold tracking-wider uppercase text-[#572632]/85">
                Trending Collections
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
                <button
                  key={col.id}
                  type="button"
                  onClick={() => handleCollectionPick(col.id)}
                  className={`group relative rounded-2xl overflow-hidden text-left aspect-[16/10] border transition-all cursor-pointer ${
                    active
                      ? 'border-[#572632] ring-2 ring-[#572632] ring-offset-2 ring-offset-[#FAF4F0] shadow-md'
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
                </button>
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
                : 'Curated Frame Library · Ready to Edit'}
            </p>
            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="font-display text-3xl sm:text-4xl text-[#261B1D]">
                {activeCollection
                  ? activeCollection.label
                  : selectedCategory === 'All'
                  ? trendingOnly
                    ? 'Trending Frames'
                    : 'Explore Aesthetic Frames'
                  : `${selectedCategory}`}
              </h2>
              <span className="font-ui text-xs text-[#261B1D]/55 tabular-nums">
                {filteredFrames.length}{' '}
                {filteredFrames.length === 1 ? 'frame' : 'frames'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search Bar */}
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-[#572632]/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(BATCH_SIZE);
                }}
                placeholder="Search 348 frames..."
                aria-label="Search frames"
                className="h-10 pl-9 pr-3 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] text-xs font-body text-[#261B1D] placeholder:text-[#261B1D]/45 focus:outline-none focus:ring-2 focus:ring-[#572632]/25 w-full sm:w-52"
              />
            </div>

            {/* Trending Toggle */}
            <button
              type="button"
              onClick={() => {
                setTrendingOnly((v) => !v);
                setVisibleCount(BATCH_SIZE);
              }}
              className={`h-10 px-3.5 rounded-xl font-ui text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                trendingOnly
                  ? 'bg-[#572632] text-[#FAF4F0]'
                  : 'bg-[#FFFFFF] border border-[#E8D7C9] text-[#261B1D] hover:border-[#C58D98]'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Trending</span>
            </button>

            {/* Surprise Me */}
            <button
              type="button"
              onClick={handleSurpriseMe}
              className="h-10 px-3.5 rounded-xl bg-[#EBC9CD]/75 hover:bg-[#EBC9CD] text-[#572632] font-ui text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Surprise Me</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAllCategoriesDrawer((v) => !v)}
              className={`h-10 px-3.5 rounded-xl border font-ui text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                showAllCategoriesDrawer
                  ? 'bg-[#572632] text-[#FAF4F0] border-[#572632]'
                  : 'bg-[#FFFFFF] border-[#E8D7C9] hover:border-[#C58D98] text-[#261B1D]'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>29 Categories</span>
              {showAllCategoriesDrawer ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('categories')}
              className="h-10 px-3.5 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] hover:border-[#C58D98] font-ui text-xs font-semibold text-[#261B1D] cursor-pointer whitespace-nowrap"
            >
              Visual Index →
            </button>
          </div>
        </div>

        {/* Expandable All-29 Categories Directory Drawer */}
        {showAllCategoriesDrawer && (
          <div className="mb-5 p-4 sm:p-5 rounded-3xl bg-[#FFFFFF] border border-[#E8D7C9] shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <p className="font-display text-lg text-[#261B1D]">
                Browse all 29 frame categories
              </p>
              <button
                type="button"
                onClick={() => setShowAllCategoriesDrawer(false)}
                aria-label="Close category directory"
                className="w-7 h-7 rounded-full bg-[#FAF4F0] border border-[#E8D7C9] flex items-center justify-center text-[#261B1D] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {categoryGroups.map((g) => (
                <div key={g.group}>
                  <p className="font-ui text-[10px] font-semibold tracking-wider uppercase text-[#572632]/75 mb-2">
                    {g.group}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {g.items.map((cat) => {
                      const active = selectedCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            handleCategoryPick(cat.id);
                            setShowAllCategoriesDrawer(false);
                          }}
                          className={`px-2.5 py-1.5 rounded-lg font-ui text-[11px] font-medium transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#572632] text-[#FAF4F0]'
                              : 'bg-[#FAF4F0] border border-[#E8D7C9] text-[#261B1D] hover:border-[#C58D98]'
                          }`}
                        >
                          {cat.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 29 Category Horizontal Scroll Bar */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2.5">
          <button
            type="button"
            onClick={() => handleCategoryPick('All')}
            className={`px-3.5 py-2 rounded-xl font-ui text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCategory === 'All' && !selectedCollectionId
                ? 'bg-[#572632] text-[#FAF4F0]'
                : 'bg-[#FFFFFF] border border-[#E8D7C9] text-[#261B1D]/80 hover:border-[#C58D98]'
            }`}
          >
            All Frames ({DISCOVER_FRAME_TEMPLATES.length})
          </button>

          {FRAME_CATEGORY_LIST.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryPick(cat.id)}
                className={`px-3.5 py-2 rounded-xl font-ui text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#572632] text-[#FAF4F0]'
                    : 'bg-[#FFFFFF] border border-[#E8D7C9] text-[#261B1D]/80 hover:border-[#C58D98]'
                }`}
              >
                {cat.title}
              </button>
            );
          })}
        </div>

        {/* Layout Structure Style Filter Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-5 mb-2 border-b border-[#E8D7C9]/60">
          <span className="font-ui text-[10px] font-semibold uppercase tracking-wider text-[#572632]/70 whitespace-nowrap mr-1">
            Layout:
          </span>
          {LAYOUT_STYLE_FILTERS.map((opt) => {
            const active = selectedLayoutFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setSelectedLayoutFilter(opt.id);
                  setVisibleCount(BATCH_SIZE);
                }}
                className={`px-2.5 py-1.5 rounded-lg font-ui text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#EBC9CD] text-[#572632] font-semibold'
                    : 'bg-transparent text-[#261B1D]/70 hover:bg-[#FFFFFF] hover:text-[#261B1D]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetAllFilters}
              className="ml-auto px-2.5 py-1.5 rounded-lg bg-[#EBC9CD]/80 text-[#572632] font-ui text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Masonry Gallery */}
        {filteredFrames.length === 0 ? (
          <div className="bg-[#FFFFFF] rounded-3xl border border-[#E8D7C9] p-12 text-center mt-4">
            <p className="font-display text-2xl text-[#261B1D] mb-2">
              No frames matched your filter
            </p>
            <p className="font-body text-sm text-[#261B1D]/65 mb-5">
              Try clearing your layout filter or switching to another aesthetic category.
            </p>
            <button
              type="button"
              onClick={handleResetAllFilters}
              className="px-5 py-2.5 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer"
            >
              Show All {DISCOVER_FRAME_TEMPLATES.length} Frames
            </button>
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
                  <button
                    type="button"
                    onClick={loadMoreFrames}
                    className="px-7 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] hover:border-[#572632]/45 font-ui text-xs font-semibold text-[#572632] cursor-pointer transition-colors shadow-sm"
                  >
                    {isLoadingMore
                      ? 'Loading more frames...'
                      : `Load More Frames (${filteredFrames.length - visibleFrames.length} left)`}
                  </button>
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
      initial={{ opacity: 0, scale: 0.9, rotate: photo.rotate - 4 }}
      animate={{ opacity: 1, scale: 1, rotate: photo.rotate }}
      transition={{ duration: 0.7, delay: 0.12 + photo.delay * 0.2, ease: [0.16, 1, 0.3, 1] }}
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
                rotate: [0, photo.depth > 0 ? 1.5 : -1.5, 0],
              }
        }
        transition={{
          duration: photo.duration,
          delay: photo.delay,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        whileHover={prefersReduced ? undefined : { scale: 1.05, rotate: 0 }}
        className="w-full text-left bg-[#FFFFFF] p-2 pb-3 rounded-2xl border border-[#E8D7C9] shadow-[0_18px_42px_rgba(38,27,29,0.12)] hover:shadow-[0_24px_54px_rgba(87,38,50,0.2)] transition-shadow cursor-pointer group"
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
