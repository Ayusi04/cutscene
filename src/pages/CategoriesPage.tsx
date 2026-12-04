import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ChevronDown,
  ChevronUp,
  Loader2,
  Search,
  Shuffle,
  Wand2,
  X,
} from 'lucide-react';
import { DISCOVER_FRAME_TEMPLATES, FRAME_CATEGORY_LIST } from '../data/discoverFrames';
import { DiscoverFrameTemplate, FrameCategoryId } from '../types/cutscene';
import { DiscoverFrameCard } from '../components/DiscoverFrameCard';
import { CategoryFramesSection } from '../components/CategoryFramesSection';
import { EditorialPhoto, StickerGraphic } from '../components/EditorialArtwork';
import {
  DraggableHorizontalScroll,
  SLIDE_INDICATOR_SPRING,
  TACTILE_SPRING,
  TactileButton,
} from '../components/InteractiveMotion';

interface CategoriesPageProps {
  selectedCategory: FrameCategoryId | null;
  onSelectCategory: (cat: FrameCategoryId | null) => void;
  favouriteIds: string[];
  selectedFrameId?: string | null;
  onToggleFavourite: (id: string) => void;
  onPreviewFrame: (template: DiscoverFrameTemplate) => void;
  onUseFrame: (template: DiscoverFrameTemplate) => void;
  onOpenCaptionMatcher: (initialCaption?: string) => void;
}

const INITIAL_CATEGORY_COUNT = 8;

export const CategoriesPage: React.FC<CategoriesPageProps> = ({
  selectedCategory,
  onSelectCategory,
  favouriteIds,
  selectedFrameId = null,
  onToggleFavourite,
  onPreviewFrame,
  onUseFrame,
  onOpenCaptionMatcher,
}) => {
  const prefersReduced = useReducedMotion();
  const framesSectionRef = useRef<HTMLElement>(null);
  const expandTimerRef = useRef<number | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubMood, setSelectedSubMood] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isExpanding, setIsExpanding] = useState(false);

  const activeCategoryMeta = useMemo(
    () => FRAME_CATEGORY_LIST.find((c) => c.id === selectedCategory) || null,
    [selectedCategory]
  );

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

  const matchingFrames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DISCOVER_FRAME_TEMPLATES.filter((tpl) => {
      if (selectedCategory && !tpl.categories.includes(selectedCategory)) {
        return false;
      }
      if (selectedSubMood && tpl.subMood !== selectedSubMood) {
        return false;
      }
      if (!q) return true;
      return [
        tpl.name,
        tpl.subMood,
        tpl.featuredCaption || '',
        tpl.description,
        tpl.decorativeStyle,
        tpl.layoutType,
        ...tpl.categories,
        ...tpl.tags,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [selectedCategory, selectedSubMood, searchQuery]);

  const isFilteredView =
    selectedCategory !== null || Boolean(searchQuery.trim());
  const visibleFrames = isExpanded
    ? matchingFrames
    : matchingFrames.slice(0, INITIAL_CATEGORY_COUNT);
  const hasMoreFrames = matchingFrames.length > INITIAL_CATEGORY_COUNT;

  const handleToggleFilteredExpand = () => {
    if (isExpanded) {
      setIsExpanded(false);
      setIsExpanding(false);
      const top = framesSectionRef.current?.getBoundingClientRect().top ?? 0;
      if (top < -60) {
        framesSectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
      return;
    }

    if (prefersReduced) {
      setIsExpanded(true);
      return;
    }

    setIsExpanding(true);
    if (expandTimerRef.current) window.clearTimeout(expandTimerRef.current);
    expandTimerRef.current = window.setTimeout(() => {
      setIsExpanding(false);
      setIsExpanded(true);
    }, 150);
  };

  const handleCategoryPick = (catId: FrameCategoryId) => {
    const next = selectedCategory === catId ? null : catId;
    onSelectCategory(next);
    setSelectedSubMood(null);
    setIsExpanded(false);
    if (next) {
      setTimeout(() => {
        framesSectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 90);
    }
  };

  const handleSurpriseCategory = () => {
    const pool =
      matchingFrames.length > 0 ? matchingFrames : DISCOVER_FRAME_TEMPLATES;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) onPreviewFrame(picked);
  };

  return (
    <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-8 pt-8 pb-24 md:pb-16">
      {/* Header */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, x: -18, y: 8 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative pb-6 border-b border-[#DDD5C7] flex flex-col md:flex-row md:items-end justify-between gap-4"
      >
        <motion.div
          aria-hidden="true"
          animate={prefersReduced ? undefined : { y: [0, -5, 0], rotate: [0, 4, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden lg:block pointer-events-none absolute -top-2 right-4 opacity-55"
        >
          <StickerGraphic id="starlight" className="w-6 h-6" />
        </motion.div>

        <div>
          <p className="font-decorative italic text-lg text-[#4A5F5C] mb-1">
            12 Distinct Creative Worlds · {DISCOVER_FRAME_TEMPLATES.length} Original Frames
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-[#302C2A] text-balance">
            Browse by Aesthetic &amp; World
          </h1>
          <p className="font-body text-sm sm:text-base text-[#6C635E] mt-2 max-w-2xl">
            From soft vanilla diaries to marigold saree heirlooms, broadsheet newspapers, and darkroom grain—pick a world or expand any category below.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#4A5F5C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsExpanded(false);
              }}
              placeholder="Search across all 12 worlds..."
              aria-label="Search frames in categories"
              className="h-10 pl-9 pr-3 rounded-xl bg-[#FFFEFA] border border-[#DDD5C7] text-xs font-body text-[#302C2A] placeholder:text-[#6C635E]/60 focus:outline-none focus:ring-2 focus:ring-[#4A5F5C]/25 w-52 sm:w-60"
            />
          </div>
          <TactileButton
            type="button"
            rippleTone="light"
            onClick={() => onOpenCaptionMatcher()}
            className="h-10 px-3.5 rounded-xl bg-[#4A5F5C] hover:bg-[#3A4D4A] text-[#FAF8F4] font-ui text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Match by Caption</span>
          </TactileButton>
          <TactileButton
            type="button"
            rippleTone="lavender"
            onClick={handleSurpriseCategory}
            className="h-10 px-3.5 rounded-xl bg-[#E7DFE9]/80 hover:bg-[#E7DFE9] text-[#5D4F63] font-ui text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Surprise Me</span>
          </TactileButton>
        </div>
      </motion.div>

      {/* 12 Master Categories Grid */}
      <section className="pt-6 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {FRAME_CATEGORY_LIST.map((cat, idx) => {
            const active = selectedCategory === cat.id;
            const count = DISCOVER_FRAME_TEMPLATES.filter((t) =>
              t.categories.includes(cat.id)
            ).length;

            return (
              <TactileButton
                key={cat.id}
                type="button"
                tapScale={0.965}
                rippleTone="light"
                onClick={() => handleCategoryPick(cat.id)}
                whileHover={
                  prefersReduced ? undefined : { y: -4, transition: TACTILE_SPRING }
                }
                initial={
                  prefersReduced
                    ? false
                    : { opacity: 0, x: idx % 2 === 0 ? -18 : 18, y: 18 }
                }
                whileInView={prefersReduced ? undefined : { opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.44,
                  delay: Math.min((idx % 4) * 0.045, 0.22),
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={
                  active
                    ? {
                        borderColor: '#4A5F5C',
                        boxShadow: '0 14px 34px rgba(74,95,92,0.22)',
                      }
                    : undefined
                }
                className={`group relative rounded-2xl overflow-hidden text-left aspect-[16/11] border transition-shadow cursor-pointer ${
                  active
                    ? 'ring-2 ring-[#4A5F5C] ring-offset-2 ring-offset-[#F8F6F0]'
                    : 'border-[#DDD5C7] hover:shadow-[0_12px_28px_rgba(48,44,42,0.1)]'
                }`}
              >
                <EditorialPhoto
                  src={cat.coverImage}
                  alt={cat.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#24201F]/92 via-[#24201F]/38 to-transparent p-4 flex flex-col justify-between text-[#FAF8F4]">
                  <div className="flex items-center justify-between">
                    <span className="font-ui text-[10px] font-semibold tracking-[0.16em] uppercase text-[#FAF8F4]/90 tabular-nums">
                      {count} frames
                    </span>
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-[#FAF8F4]/60"
                      style={{ backgroundColor: cat.surfaceHex }}
                    />
                  </div>
                  <div>
                    <h2 className="font-display text-lg sm:text-xl leading-snug">
                      {cat.title}
                    </h2>
                    <p className="font-body text-[11px] text-[#FAF8F4]/80 line-clamp-2 mt-0.5">
                      {cat.subtitle}
                    </p>
                  </div>
                </div>
              </TactileButton>
            );
          })}
        </div>
      </section>

      {/* Filtered Frames or Organized Category Shelves */}
      <section
        ref={framesSectionRef}
        className="pt-6 border-t border-[#DDD5C7] scroll-mt-20"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedCategory || (searchQuery ? 'search' : 'all')}
              initial={prefersReduced ? false : { opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -10 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <h2 className="font-display text-2xl sm:text-3xl text-[#302C2A]">
                {selectedCategory
                  ? selectedCategory
                  : searchQuery.trim()
                  ? `Search: “${searchQuery.trim()}”`
                  : 'All 12 Master Categories'}
              </h2>
              <p className="font-body text-xs sm:text-sm text-[#6C635E] mt-0.5 tabular-nums">
                {isFilteredView
                  ? `${matchingFrames.length} ${
                      matchingFrames.length === 1 ? 'frame' : 'frames'
                    } ready for your photography`
                  : 'Showing 8 curated frames per category — click View More below any collection to reveal more.'}
              </p>
            </motion.div>
          </AnimatePresence>

          {selectedCategory && (
            <TactileButton
              type="button"
              tapScale={0.94}
              rippleTone="lavender"
              onClick={() => {
                onSelectCategory(null);
                setSelectedSubMood(null);
                setIsExpanded(false);
              }}
              className="px-3.5 py-2 rounded-xl bg-[#E7DFE9] text-[#5D4F63] font-ui text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{selectedCategory}</span>
              <X className="w-3.5 h-3.5" />
            </TactileButton>
          )}
        </div>

        {/* Sub-mood Chips for Active Category */}
        {activeCategoryMeta && (
          <DraggableHorizontalScroll className="flex items-center gap-1.5 pb-5">
            <TactileButton
              type="button"
              tapScale={0.95}
              rippleTone={!selectedSubMood ? 'light' : 'sage'}
              onClick={() => {
                setSelectedSubMood(null);
                setIsExpanded(false);
              }}
              className={`relative px-3 py-1.5 rounded-lg font-ui text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                !selectedSubMood
                  ? 'text-[#FAF8F4]'
                  : 'bg-[#FFFEFA] border border-[#DDD5C7] text-[#6C635E]'
              }`}
            >
              {!selectedSubMood && (
                <motion.span
                  layoutId="categories-submood-highlight"
                  transition={SLIDE_INDICATOR_SPRING}
                  className="absolute inset-0 rounded-lg bg-[#4A5F5C]"
                />
              )}
              <span className="relative z-[1]">
                All {activeCategoryMeta.title}
              </span>
            </TactileButton>
            {activeCategoryMeta.subMoods.map((sm) => {
              const active = selectedSubMood === sm;
              return (
                <TactileButton
                  key={sm}
                  type="button"
                  tapScale={0.95}
                  rippleTone="lavender"
                  onClick={() => {
                    setSelectedSubMood(active ? null : sm);
                    setIsExpanded(false);
                  }}
                  className={`relative px-3 py-1.5 rounded-lg font-ui text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#5D4F63] font-semibold'
                      : 'bg-[#FFFEFA] border border-[#DDD5C7] text-[#6C635E] hover:border-[#A8B9AB]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="categories-submood-highlight"
                      transition={SLIDE_INDICATOR_SPRING}
                      className="absolute inset-0 rounded-lg bg-[#E7DFE9]"
                    />
                  )}
                  <span className="relative z-[1]">{sm}</span>
                </TactileButton>
              );
            })}
          </DraggableHorizontalScroll>
        )}

        {!isFilteredView ? (
          <div>
            {categoryShelves.map((shelf) => (
              <CategoryFramesSection
                key={shelf.meta.id}
                categoryMeta={shelf.meta}
                frames={shelf.frames}
                initialCount={INITIAL_CATEGORY_COUNT}
                favouriteIds={favouriteIds}
                selectedFrameId={selectedFrameId}
                onPreviewFrame={onPreviewFrame}
                onUseFrame={onUseFrame}
                onToggleFavourite={onToggleFavourite}
                onFindSimilar={(t) => handleCategoryPick(t.categories[0])}
                onSelectCategoryHeading={(catId) => handleCategoryPick(catId)}
              />
            ))}
          </div>
        ) : matchingFrames.length === 0 ? (
          <div className="bg-[#FFFEFA] rounded-3xl border border-[#DDD5C7] p-12 text-center">
            <p className="font-display text-2xl text-[#302C2A] mb-2">
              No frames matched your search
            </p>
            <p className="font-body text-sm text-[#6C635E] mb-5">
              Try a different aesthetic keyword or reset your category filter.
            </p>
            <TactileButton
              type="button"
              rippleTone="light"
              onClick={() => {
                setSearchQuery('');
                onSelectCategory(null);
                setSelectedSubMood(null);
                setIsExpanded(false);
              }}
              className="px-5 py-2.5 rounded-xl bg-[#4A5F5C] text-[#FAF8F4] font-ui text-xs font-semibold cursor-pointer"
            >
              View All Categories
            </TactileButton>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 items-stretch">
              <AnimatePresence initial={false}>
                {visibleFrames.map((tpl, idx) => {
                  const isExtraItem = idx >= INITIAL_CATEGORY_COUNT;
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
                          ? Math.min((idx - INITIAL_CATEGORY_COUNT) * 0.03, 0.28)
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
                        onFindSimilar={(t) => handleCategoryPick(t.categories[0])}
                      />
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            <AnimatePresence>
              {isExpanding && !prefersReduced && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 mt-4 sm:mt-5"
                >
                  {Array.from({
                    length: Math.min(
                      4,
                      matchingFrames.length - INITIAL_CATEGORY_COUNT
                    ),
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
              <div className="pt-7 pb-4 flex flex-col items-center gap-2">
                <TactileButton
                  type="button"
                  tapScale={0.96}
                  hoverScale={1.02}
                  rippleTone="sage"
                  disabled={isExpanding}
                  onClick={handleToggleFilteredExpand}
                  aria-expanded={isExpanded}
                  className="px-7 py-2.5 rounded-xl bg-[#FFFEFA] border border-[#DDD5C7] hover:border-[#4A5F5C] hover:bg-[#EFE9DC]/45 font-ui text-xs font-semibold text-[#4A5F5C] inline-flex items-center gap-2 cursor-pointer transition-colors shadow-xs disabled:opacity-70"
                >
                  {isExpanding ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Loading Frames...</span>
                    </>
                  ) : isExpanded ? (
                    <>
                      <ChevronUp className="w-3.5 h-3.5" />
                      <span>Show Less</span>
                    </>
                  ) : (
                    <>
                      <span>
                        View More ({matchingFrames.length - INITIAL_CATEGORY_COUNT} more)
                      </span>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </>
                  )}
                </TactileButton>
                <span className="font-ui text-[11px] text-[#6C635E] tabular-nums">
                  Showing {visibleFrames.length} of {matchingFrames.length} frames
                </span>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};

