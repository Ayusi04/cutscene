import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Search, Shuffle, X } from 'lucide-react';
import { DISCOVER_FRAME_TEMPLATES, FRAME_CATEGORY_LIST } from '../data/discoverFrames';
import { DiscoverFrameTemplate, FrameCategoryId, FrameCategoryMeta } from '../types/cutscene';
import { DiscoverFrameCard } from '../components/DiscoverFrameCard';
import { EditorialPhoto } from '../components/EditorialArtwork';

interface CategoriesPageProps {
  selectedCategory: FrameCategoryId | null;
  onSelectCategory: (cat: FrameCategoryId | null) => void;
  favouriteIds: string[];
  onToggleFavourite: (id: string) => void;
  onPreviewFrame: (template: DiscoverFrameTemplate) => void;
  onUseFrame: (template: DiscoverFrameTemplate) => void;
}

type CategoryGroupFilter = 'All' | FrameCategoryMeta['group'];

const GROUP_TABS: { id: CategoryGroupFilter; label: string }[] = [
  { id: 'All', label: 'All 29 Collections' },
  { id: 'Celebrations & Style', label: 'Celebrations & Style' },
  { id: 'Aesthetics & Moods', label: 'Aesthetics & Moods' },
  { id: 'Formats & Storytelling', label: 'Formats & Storytelling' },
];

const BATCH_SIZE = 24;

export const CategoriesPage: React.FC<CategoriesPageProps> = ({
  selectedCategory,
  onSelectCategory,
  favouriteIds,
  onToggleFavourite,
  onPreviewFrame,
  onUseFrame,
}) => {
  const prefersReduced = useReducedMotion();
  const sentinelRef = useRef<HTMLDivElement>(null);
  const framesSectionRef = useRef<HTMLElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<CategoryGroupFilter>('All');
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);

  const visibleCategories = useMemo(() => {
    if (groupFilter === 'All') return FRAME_CATEGORY_LIST;
    return FRAME_CATEGORY_LIST.filter((c) => c.group === groupFilter);
  }, [groupFilter]);

  const matchingFrames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DISCOVER_FRAME_TEMPLATES.filter((tpl) => {
      if (selectedCategory && !tpl.categories.includes(selectedCategory)) {
        return false;
      }
      if (!selectedCategory && groupFilter !== 'All') {
        const groupCats = new Set(visibleCategories.map((c) => c.id));
        if (!tpl.categories.some((c) => groupCats.has(c))) return false;
      }
      if (!q) return true;
      return [
        tpl.name,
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
  }, [selectedCategory, groupFilter, visibleCategories, searchQuery]);

  const visibleFrames = matchingFrames.slice(0, visibleCount);
  const hasMoreFrames = visibleCount < matchingFrames.length;

  useEffect(() => {
    if (!hasMoreFrames || !sentinelRef.current) return;
    const el = sentinelRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, matchingFrames.length));
        }
      },
      { rootMargin: '280px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  });

  const handleCategoryPick = (catId: FrameCategoryId) => {
    const next = selectedCategory === catId ? null : catId;
    onSelectCategory(next);
    setVisibleCount(BATCH_SIZE);
    if (next) {
      setTimeout(() => {
        framesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 90);
    }
  };

  const handleSurpriseCategory = () => {
    const pool = matchingFrames.length > 0 ? matchingFrames : DISCOVER_FRAME_TEMPLATES;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) onPreviewFrame(picked);
  };

  return (
    <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-8 pt-8 pb-24 md:pb-16">
      {/* Header */}
      <div className="pb-6 border-b border-[#E8D7C9] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-decorative italic text-lg text-[#572632] mb-1">
            29 Curated Frame Collections · {DISCOVER_FRAME_TEMPLATES.length} Distinct Designs
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-[#261B1D] [text-wrap:balance]">
            Browse by Aesthetic & Occasion
          </h1>
          <p className="font-body text-sm sm:text-base text-[#261B1D]/70 mt-2 max-w-2xl">
            Pick a mood, format, or celebration to discover ready-to-use frames tailored for your photography.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#572632]/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(BATCH_SIZE);
              }}
              placeholder="Search across all 29 moods..."
              aria-label="Search frames in categories"
              className="h-10 pl-9 pr-3 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] text-xs font-body text-[#261B1D] placeholder:text-[#261B1D]/45 focus:outline-none focus:ring-2 focus:ring-[#572632]/25 w-52 sm:w-60"
            />
          </div>
          <button
            type="button"
            onClick={handleSurpriseCategory}
            className="h-10 px-3.5 rounded-xl bg-[#EBC9CD]/80 hover:bg-[#EBC9CD] text-[#572632] font-ui text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Surprise Me</span>
          </button>
        </div>
      </div>

      {/* Group Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-5">
        {GROUP_TABS.map((tab) => {
          const active = groupFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setGroupFilter(tab.id);
                onSelectCategory(null);
                setVisibleCount(BATCH_SIZE);
              }}
              className={`px-3.5 py-2 rounded-xl font-ui text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#572632] text-[#FAF4F0]'
                  : 'bg-[#FFFFFF] border border-[#E8D7C9] text-[#261B1D]/80 hover:border-[#C58D98]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 29 Category Photographic Grid */}
      <section className="pt-5 pb-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
          {visibleCategories.map((cat, idx) => {
            const active = selectedCategory === cat.id;
            const count = DISCOVER_FRAME_TEMPLATES.filter((t) =>
              t.categories.includes(cat.id)
            ).length;

            return (
              <motion.button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryPick(cat.id)}
                whileHover={prefersReduced ? undefined : { y: -4 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.018, 0.2) }}
                className={`group relative rounded-2xl overflow-hidden text-left aspect-[4/3] border transition-all cursor-pointer ${
                  active
                    ? 'border-[#572632] ring-2 ring-[#572632] ring-offset-2 ring-offset-[#FAF4F0] shadow-[0_14px_34px_rgba(87,38,50,0.2)]'
                    : 'border-[#E8D7C9] hover:shadow-[0_12px_28px_rgba(38,27,29,0.1)]'
                }`}
              >
                <EditorialPhoto
                  src={cat.coverImage}
                  alt={cat.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#261B1D]/90 via-[#261B1D]/30 to-transparent p-3.5 flex flex-col justify-between text-[#FAF4F0]">
                  <span className="font-ui text-[10px] tracking-widest uppercase text-[#EBC9CD] tabular-nums">
                    {count} {count === 1 ? 'frame' : 'frames'}
                  </span>
                  <div>
                    <h2 className="font-display text-base sm:text-lg leading-snug">
                      {cat.title}
                    </h2>
                    <p className="font-body text-[11px] text-[#FAF4F0]/80 line-clamp-2 mt-0.5">
                      {cat.subtitle}
                    </p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Filtered Frames Section */}
      <section ref={framesSectionRef} className="pt-6 border-t border-[#E8D7C9]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl text-[#261B1D]">
              {selectedCategory
                ? `${selectedCategory}`
                : groupFilter === 'All'
                ? 'All Frames Across 29 Categories'
                : `${groupFilter} Frames`}
            </h2>
            <p className="font-body text-xs sm:text-sm text-[#261B1D]/65 mt-0.5 tabular-nums">
              {matchingFrames.length} {matchingFrames.length === 1 ? 'frame' : 'frames'} ready for your photography
            </p>
          </div>

          {selectedCategory && (
            <button
              type="button"
              onClick={() => {
                onSelectCategory(null);
                setVisibleCount(BATCH_SIZE);
              }}
              className="px-3.5 py-2 rounded-xl bg-[#EBC9CD] text-[#572632] font-ui text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{selectedCategory}</span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-3.5 sm:gap-5">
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

        {hasMoreFrames && (
          <div ref={sentinelRef} className="pt-6 pb-6 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, matchingFrames.length))
              }
              className="px-6 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] hover:border-[#572632]/45 font-ui text-xs font-semibold text-[#572632] cursor-pointer transition-colors"
            >
              Load More Frames ({matchingFrames.length - visibleFrames.length} remaining)
            </button>
            <span className="font-ui text-[11px] text-[#261B1D]/50 tabular-nums">
              Showing {visibleFrames.length} of {matchingFrames.length}
            </span>
          </div>
        )}
      </section>
    </div>
  );
};
