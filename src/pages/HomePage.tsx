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
  ChevronLeft,
  ChevronRight,
  Film,
  Search,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import {
  DISCOVER_FRAME_TEMPLATES,
  EDITORIAL_COLLECTIONS,
  OCCASION_IMAGES,
} from '../data/discoverFrames';
import { GENERATED_SCENES, INSPIRATION_ITEMS } from '../data/inspirations';
import {
  DiscoverFrameTemplate,
  EditorialCollectionId,
  InspirationItem,
  NavPage,
} from '../types/cutscene';
import { DiscoverFrameCard } from '../components/DiscoverFrameCard';
import { InspirationCard } from '../components/InspirationCard';
import { EditorialPhoto, StickerGraphic } from '../components/EditorialArtwork';

interface HomePageProps {
  selectedCollection: EditorialCollectionId | 'All';
  onSelectCollection: (col: EditorialCollectionId | 'All') => void;
  savedFrameIds: string[];
  onToggleSaveFrame: (id: string) => void;
  onPreviewFrame: (template: DiscoverFrameTemplate) => void;
  onUseFrame: (template: DiscoverFrameTemplate, initialPhotoUrl?: string) => void;
  savedInspirationIds: string[];
  onToggleSaveInspiration: (id: string) => void;
  onOpenInspirationDetail: (item: InspirationItem) => void;
  onRecreateInspiration: (item: InspirationItem) => void;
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
  templateIndex: number;
}

const HERO_PHOTOS: FloatingHeroPhoto[] = [
  {
    id: 'h-paris',
    src: GENERATED_SCENES.heroParis,
    alt: 'Sunlit Parisian window editorial portrait',
    caption: 'Paris · Portra 400',
    aspect: 'aspect-[3/4]',
    widthClass: 'w-40 lg:w-48 xl:w-52',
    posClass: 'top-6 left-2 lg:left-6 xl:left-10',
    rotate: -7,
    depth: 1.15,
    floatY: 11,
    floatX: 5,
    duration: 6.4,
    delay: 0,
    templateIndex: 0,
  },
  {
    id: 'h-saree',
    src: OCCASION_IMAGES.ethnicSaree,
    alt: 'Warm silk saree portrait with golden light',
    caption: 'Saree Diaries',
    aspect: 'aspect-[4/5]',
    widthClass: 'w-36 lg:w-44 xl:w-48',
    posClass: 'top-8 right-2 lg:right-8 xl:right-12',
    rotate: 6,
    depth: -1.1,
    floatY: -12,
    floatX: -6,
    duration: 7.2,
    delay: 0.5,
    templateIndex: 2,
  },
  {
    id: 'h-birthday',
    src: OCCASION_IMAGES.birthdayCake,
    alt: 'Vintage birthday cake with glowing candles',
    caption: 'Birthday Wish',
    aspect: 'aspect-square',
    widthClass: 'w-36 lg:w-44',
    posClass: 'bottom-10 left-4 lg:left-12 xl:left-16',
    rotate: 5,
    depth: 0.9,
    floatY: -9,
    floatX: 6,
    duration: 6.8,
    delay: 0.9,
    templateIndex: 1,
  },
  {
    id: 'h-amalfi',
    src: GENERATED_SCENES.amalfiTravel,
    alt: 'Mediterranean coast stairs in afternoon sunlight',
    caption: 'Amalfi Roll 04',
    aspect: 'aspect-[3/4]',
    widthClass: 'w-40 lg:w-48',
    posClass: 'bottom-6 right-4 lg:right-10 xl:right-16',
    rotate: -5,
    depth: -0.95,
    floatY: 10,
    floatX: -5,
    duration: 7.6,
    delay: 0.3,
    templateIndex: 4,
  },
  {
    id: 'h-tea',
    src: GENERATED_SCENES.coquetteTea,
    alt: 'Coquette pastel tea table with silk ribbons',
    caption: 'Soft Romance',
    aspect: 'aspect-[4/3]',
    widthClass: 'hidden xl:block w-44',
    posClass: 'top-[42%] left-2',
    rotate: -4,
    depth: 0.65,
    floatY: 8,
    floatX: 4,
    duration: 8.1,
    delay: 1.2,
    templateIndex: 5,
  },
  {
    id: 'h-couple',
    src: OCCASION_IMAGES.coupleGolden,
    alt: 'Golden hour couple silhouette by coastal dusk',
    caption: 'Golden Dusk',
    aspect: 'aspect-[4/3]',
    widthClass: 'hidden xl:block w-44',
    posClass: 'top-[44%] right-2',
    rotate: 4,
    depth: -0.7,
    floatY: -8,
    floatX: -4,
    duration: 7.9,
    delay: 0.7,
    templateIndex: 8,
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  selectedCollection,
  onSelectCollection,
  savedFrameIds,
  onToggleSaveFrame,
  onPreviewFrame,
  onUseFrame,
  savedInspirationIds,
  onToggleSaveInspiration,
  onOpenInspirationDetail,
  onRecreateInspiration,
  onNavigate,
}) => {
  const prefersReduced = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const discoverRef = useRef<HTMLElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const [inlineSearch, setInlineSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(10);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isSwitchingCategory, setIsSwitchingCategory] = useState(false);

  // Cursor & scroll parallax motion values for hero
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 90, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 90, damping: 24 });

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroScrollLift = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const heroScrollFade = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 26;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 18;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const resetHeroPointer = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Filtered frames by active collection & optional inline search
  const filteredTemplates = useMemo(() => {
    const q = inlineSearch.trim().toLowerCase();
    return DISCOVER_FRAME_TEMPLATES.filter((tpl) => {
      const matchesCol =
        selectedCollection === 'All' ||
        tpl.collectionCategories.includes(selectedCollection);
      if (!matchesCol) return false;
      if (!q) return true;
      const haystack = [
        tpl.name,
        tpl.description,
        ...tpl.occasionTags,
        ...tpl.aestheticTags,
        ...tpl.collectionCategories,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [selectedCollection, inlineSearch]);

  // Reset visible count & brief shimmer when collection changes
  const handleSelectCollectionCard = (colId: EditorialCollectionId | 'All') => {
    const next = colId === selectedCollection ? 'All' : colId;
    setIsSwitchingCategory(true);
    onSelectCollection(next);
    setVisibleCount(10);
    setTimeout(() => setIsSwitchingCategory(false), 260);
    if (next !== 'All') {
      discoverRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Progressive infinite loading via IntersectionObserver
  const visibleTemplates = filteredTemplates.slice(0, visibleCount);
  const hasMoreFrames = visibleCount < filteredTemplates.length;

  const loadMoreFrames = () => {
    if (isLoadingMore || !hasMoreFrames) return;
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + 6, filteredTemplates.length));
      setIsLoadingMore(false);
    }, 320);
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
      { rootMargin: '180px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  });

  const scrollCarousel = (dir: 'left' | 'right') => {
    carouselRef.current?.scrollBy({
      left: dir === 'left' ? -340 : 340,
      behavior: 'smooth',
    });
  };

  const scrollToCollection = () => {
    discoverRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const activeCollectionMeta = EDITORIAL_COLLECTIONS.find(
    (c) => c.id === selectedCollection
  );

  return (
    <div className="relative z-10 pb-24 md:pb-16">
      {/* ========================================================= */}
      {/* 1. ANIMATED PINTEREST MOODBOARD HERO SECTION              */}
      {/* ========================================================= */}
      <section
        ref={heroRef}
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={resetHeroPointer}
        className="relative min-h-[calc(100vh-4.75rem)] flex flex-col justify-center overflow-hidden px-4 sm:px-8 py-12 lg:py-16"
      >
        {/* Warm radial spotlight glow behind headline */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none flex items-center justify-center"
        >
          <div
            className="w-[620px] h-[620px] rounded-full blur-3xl opacity-55"
            style={{
              background:
                'radial-gradient(circle, rgba(235,201,205,0.6) 0%, rgba(232,215,201,0.35) 45%, rgba(250,244,240,0) 75%)',
            }}
          />
        </div>

        <div className="relative max-w-[1360px] mx-auto w-full min-h-[520px] lg:min-h-[610px] flex items-center justify-center">
          {/* Desktop Floating Cursor-Reactive & Scroll-Parallax Photographs */}
          <motion.div
            style={prefersReduced ? undefined : { y: heroScrollLift, opacity: heroScrollFade }}
            className="hidden md:block absolute inset-0 pointer-events-none"
          >
            {HERO_PHOTOS.map((photo) => {
              const tpl =
                DISCOVER_FRAME_TEMPLATES[
                  photo.templateIndex % DISCOVER_FRAME_TEMPLATES.length
                ];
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

            {/* Floating decorative stars & film tag */}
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
                <motion.div
                  animate={{ y: [0, -7, 0] }}
                  transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                  className="hidden lg:flex absolute top-[14%] right-[26%] items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#261B1D]/85 text-[#EBC9CD] font-mono text-[10px] tracking-widest shadow-sm"
                >
                  <Film className="w-3 h-3" />
                  <span>35MM · ARCHIVE</span>
                </motion.div>
              </>
            )}
          </motion.div>

          {/* Center Editorial Headline & CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 max-w-xl mx-auto text-center px-3 sm:px-6 py-8 rounded-3xl bg-[#FAF4F0]/60 md:bg-[#FAF4F0]/55 backdrop-blur-[3px]"
          >
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="font-decorative italic text-lg sm:text-xl text-[#572632] mb-3"
            >
              Make Every Moment a Scene · Visual Archive
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="font-display text-4xl sm:text-6xl lg:text-[4.25rem] leading-[1.06] tracking-tight text-[#261B1D] [text-wrap:balance]"
            >
              Life looks better{' '}
              <span className="font-decorative italic font-normal text-[#572632]">
                in frames.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24 }}
              className="font-body text-sm sm:text-base text-[#261B1D]/75 mt-5 max-w-md mx-auto leading-relaxed"
            >
              Find your aesthetic. Discover your inspiration. Create your moment.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.32 }}
              className="mt-8 flex flex-wrap items-center justify-center gap-3"
            >
              <motion.button
                type="button"
                whileHover={prefersReduced ? undefined : { scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={scrollToCollection}
                className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[#572632] hover:bg-[#572632]/92 text-[#FAF4F0] font-ui text-sm font-semibold shadow-[0_12px_30px_rgba(87,38,50,0.24)] transition-all cursor-pointer"
              >
                <span>Explore the collection</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </motion.button>

              <button
                type="button"
                onClick={() => onNavigate('discover')}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-[#FFFFFF]/90 hover:bg-[#EBC9CD]/35 text-[#261B1D] border border-[#E8D7C9] font-ui text-sm font-semibold transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#572632]" />
                <span>Browse Occasions</span>
              </button>
            </motion.div>

            {/* Quick links into Studio & AI Assistant */}
            <div className="mt-5 flex items-center justify-center gap-4 text-xs font-ui text-[#261B1D]/65">
              <button
                type="button"
                onClick={() => onNavigate('create')}
                className="hover:text-[#572632] transition-colors cursor-pointer"
              >
                Photo & Story Studio
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onNavigate('scene-assistant')}
                className="inline-flex items-center gap-1 hover:text-[#572632] transition-colors cursor-pointer"
              >
                <Wand2 className="w-3 h-3" />
                <span>AI Scene Assistant</span>
              </button>
            </div>
          </motion.div>
        </div>

        {/* Mobile Curated Scrapbook Strip inside Hero */}
        <div className="md:hidden mt-2 grid grid-cols-3 gap-2.5 max-w-md mx-auto w-full">
          {HERO_PHOTOS.slice(0, 3).map((photo, i) => (
            <motion.button
              key={photo.id}
              type="button"
              onClick={() =>
                onPreviewFrame(
                  DISCOVER_FRAME_TEMPLATES[
                    photo.templateIndex % DISCOVER_FRAME_TEMPLATES.length
                  ]
                )
              }
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.08 }}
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
          ))}
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. CATEGORY EXPLORATION (10 CURATED EDITORIAL COLLECTIONS) */}
      {/* ========================================================= */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-8 pt-4 pb-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <p className="font-decorative italic text-base sm:text-lg text-[#572632]">
              Curated Visual Moods
            </p>
            <h2 className="font-display text-2xl sm:text-4xl text-[#261B1D]">
              Explore by Aesthetic Story
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {selectedCollection !== 'All' && (
              <button
                type="button"
                onClick={() => handleSelectCollectionCard('All')}
                className="px-3.5 py-2 rounded-xl bg-[#EBC9CD]/65 text-[#572632] font-ui text-xs font-semibold cursor-pointer hover:bg-[#EBC9CD]"
              >
                Show All
              </button>
            )}
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollCarousel('left')}
                aria-label="Scroll collections left"
                className="w-9 h-9 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] flex items-center justify-center text-[#261B1D] hover:bg-[#EBC9CD]/30 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel('right')}
                aria-label="Scroll collections right"
                className="w-9 h-9 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] flex items-center justify-center text-[#261B1D] hover:bg-[#EBC9CD]/30 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontally Scrolling Category Cards */}
        <div
          ref={carouselRef}
          className="flex items-stretch gap-4 overflow-x-auto no-scrollbar pb-3 scroll-smooth snap-x"
        >
          {EDITORIAL_COLLECTIONS.map((col, idx) => {
            const active = selectedCollection === col.id;
            const frameCount = DISCOVER_FRAME_TEMPLATES.filter((t) =>
              t.collectionCategories.includes(col.id)
            ).length;

            return (
              <motion.button
                key={col.id}
                type="button"
                onClick={() => handleSelectCollectionCard(col.id)}
                whileHover={prefersReduced ? undefined : { y: -5 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.25) }}
                className={`snap-start group relative w-[210px] sm:w-[235px] aspect-[3/4] rounded-2xl overflow-hidden text-left shrink-0 border transition-all cursor-pointer ${
                  active
                    ? 'border-[#572632] ring-2 ring-[#572632] ring-offset-2 ring-offset-[#FAF4F0] shadow-[0_14px_34px_rgba(87,38,50,0.2)]'
                    : 'border-[#E8D7C9] shadow-[0_6px_22px_rgba(38,27,29,0.06)] hover:shadow-[0_14px_34px_rgba(87,38,50,0.14)]'
                }`}
              >
                <EditorialPhoto
                  src={col.coverImage}
                  alt={col.title}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#261B1D]/88 via-[#261B1D]/25 to-transparent p-4 flex flex-col justify-between text-[#FAF4F0]">
                  <div className="flex items-center justify-between">
                    <span className="font-ui text-[10px] tracking-widest uppercase text-[#EBC9CD] tabular-nums">
                      {frameCount} {frameCount === 1 ? 'frame' : 'frames'}
                    </span>
                    {active && (
                      <span className="w-2 h-2 rounded-full bg-[#EBC9CD]" />
                    )}
                  </div>

                  <div>
                    <h3 className="font-display text-lg sm:text-xl leading-snug text-[#FAF4F0]">
                      {col.title}
                    </h3>
                    <p className="font-body text-[11px] text-[#FAF4F0]/80 line-clamp-2 mt-1">
                      {col.description}
                    </p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. DISCOVER — ENDLESS PINTEREST-STYLE MASONRY GALLERY     */}
      {/* ========================================================= */}
      <section
        id="discover-gallery"
        ref={discoverRef}
        className="max-w-[1360px] mx-auto px-4 sm:px-8 pt-6 border-t border-[#E8D7C9]"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="font-decorative italic text-base sm:text-lg text-[#572632]">
              Interactive Frame Discovery
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-[#261B1D]">
              {activeCollectionMeta ? activeCollectionMeta.title : 'Discover Frames'}
            </h2>
            <p className="font-body text-sm text-[#261B1D]/70 mt-1 max-w-xl">
              {activeCollectionMeta
                ? activeCollectionMeta.description
                : 'Tap any frame to preview layouts, upload your own photography, and customize your story.'}
            </p>
          </div>

          {/* Inline quick search + Occasion Filter jump */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#572632]/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={inlineSearch}
                onChange={(e) => setInlineSearch(e.target.value)}
                placeholder="Filter frames..."
                aria-label="Filter discovered frames"
                className="h-10 pl-9 pr-3 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] text-xs font-body text-[#261B1D] placeholder:text-[#261B1D]/45 focus:outline-none focus:ring-2 focus:ring-[#572632]/25 w-44 sm:w-56"
              />
            </div>

            {selectedCollection !== 'All' && (
              <button
                type="button"
                onClick={() => handleSelectCollectionCard('All')}
                className="h-10 px-3 rounded-xl bg-[#EBC9CD] text-[#572632] font-ui text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>{selectedCollection}</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate('discover')}
              className="h-10 px-3.5 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] hover:border-[#C58D98] font-ui text-xs font-semibold text-[#261B1D] cursor-pointer whitespace-nowrap"
            >
              Occasion Index →
            </button>
          </div>
        </div>

        {/* Category Switching Skeleton Shimmer */}
        {isSwitchingCategory ? (
          <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-3.5 sm:gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className={`break-inside-avoid mb-4 sm:mb-5 rounded-2xl bg-[#E8D7C9]/45 animate-pulse ${
                  i % 3 === 0 ? 'h-80' : i % 2 === 0 ? 'h-64' : 'h-72'
                }`}
              />
            ))}
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div className="bg-[#FFFFFF] rounded-3xl border border-[#E8D7C9] p-12 text-center">
            <p className="font-display text-2xl text-[#261B1D] mb-2">
              No frames match “{inlineSearch}”
            </p>
            <p className="font-body text-sm text-[#261B1D]/65 mb-5">
              Reset your search or explore another curated aesthetic collection.
            </p>
            <button
              type="button"
              onClick={() => {
                setInlineSearch('');
                onSelectCollection('All');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer"
            >
              Show All Frames
            </button>
          </div>
        ) : (
          <>
            {/* 2-col Mobile -> 5-col Desktop Pinterest Masonry */}
            <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-3.5 sm:gap-5">
              {visibleTemplates.map((tpl, idx) => (
                <DiscoverFrameCard
                  key={tpl.id}
                  template={tpl}
                  index={idx}
                  isSaved={savedFrameIds.includes(tpl.id)}
                  onPreview={onPreviewFrame}
                  onUseFrame={(t) => onUseFrame(t)}
                  onToggleSave={onToggleSaveFrame}
                  onFindSimilar={(t) => {
                    const col = t.collectionCategories[0];
                    if (col) handleSelectCollectionCard(col);
                  }}
                />
              ))}
            </div>

            {/* Progressive Infinite Loading Skeletons & Sentinel */}
            {hasMoreFrames && (
              <div ref={sentinelRef} className="pt-4 pb-6 flex flex-col items-center gap-4">
                {isLoadingMore && (
                  <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-56 rounded-2xl bg-[#E8D7C9]/45 animate-pulse"
                      />
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  onClick={loadMoreFrames}
                  className="px-6 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] hover:border-[#572632]/40 font-ui text-xs font-semibold text-[#572632] cursor-pointer transition-colors"
                >
                  {isLoadingMore ? 'Loading more frames...' : 'Discover More Frames'}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* ========================================================= */}
      {/* 4. CURATED EDITORIAL SCENE NOTES (INSPIRATION ARCHIVE)    */}
      {/* ========================================================= */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-8 pt-12 mt-6 border-t border-[#E8D7C9]">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
          <div>
            <p className="font-decorative italic text-base sm:text-lg text-[#572632]">
              Editorial Visual Notes
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#261B1D]">
              Inspiration Palettes & Soundtracks
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('scene-assistant')}
            className="font-ui text-xs font-semibold text-[#572632] hover:underline cursor-pointer"
          >
            Analyze Your Own Photo →
          </button>
        </div>

        <div className="columns-2 md:columns-3 lg:columns-4 gap-4 sm:gap-6">
          {INSPIRATION_ITEMS.slice(0, 8).map((item, idx) => (
            <InspirationCard
              key={item.id}
              item={item}
              index={idx}
              isSaved={savedInspirationIds.includes(item.id)}
              onToggleSave={onToggleSaveInspiration}
              onOpenDetail={onOpenInspirationDetail}
              onRecreate={onRecreateInspiration}
              ctaLabel="Recreate Look"
            />
          ))}
        </div>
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
      transition={{ duration: 0.7, delay: 0.15 + photo.delay * 0.25, ease: [0.16, 1, 0.3, 1] }}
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
