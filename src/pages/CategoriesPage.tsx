import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Search, Shuffle, X } from 'lucide-react';
import { DISCOVER_FRAME_TEMPLATES, FRAME_CATEGORY_LIST } from '../data/discoverFrames';
import { DiscoverFrameTemplate, FrameCategoryId } from '../types/cutscene';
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

export const CategoriesPage: React.FC<CategoriesPageProps> = ({
  selectedCategory,
  onSelectCategory,
  favouriteIds,
  onToggleFavourite,
  onPreviewFrame,
  onUseFrame,
}) => {
  const prefersReduced = useReducedMotion();
  const [searchQuery, setSearchQuery] = useState('');

  const matchingFrames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DISCOVER_FRAME_TEMPLATES.filter((tpl) => {
      if (selectedCategory && !tpl.categories.includes(selectedCategory)) {
        return false;
      }
      if (!q) return true;
      return [
        tpl.name,
        tpl.description,
        tpl.decorativeStyle,
        ...tpl.categories,
        ...tpl.tags,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [selectedCategory, searchQuery]);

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
            12 Curated Frame Collections
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-[#261B1D] [text-wrap:balance]">
            Browse by Aesthetic & Occasion
          </h1>
          <p className="font-body text-sm sm:text-base text-[#261B1D]/70 mt-2 max-w-2xl">
            Pick a mood or celebration to discover ready-to-use frames tailored for your photos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#572632]/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search in categories..."
              aria-label="Search frames in categories"
              className="h-10 pl-9 pr-3 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] text-xs font-body text-[#261B1D] placeholder:text-[#261B1D]/45 focus:outline-none focus:ring-2 focus:ring-[#572632]/25 w-48 sm:w-56"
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

      {/* 12 Category Photographic Grid */}
      <section className="pt-7 pb-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {FRAME_CATEGORY_LIST.map((cat, idx) => {
            const active = selectedCategory === cat.id;
            const count = DISCOVER_FRAME_TEMPLATES.filter((t) =>
              t.categories.includes(cat.id)
            ).length;

            return (
              <motion.button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(active ? null : cat.id)}
                whileHover={prefersReduced ? undefined : { y: -4 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.3, delay: Math.min(idx * 0.03, 0.25) }}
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
                <div className="absolute inset-0 bg-gradient-to-t from-[#261B1D]/88 via-[#261B1D]/30 to-transparent p-4 flex flex-col justify-between text-[#FAF4F0]">
                  <span className="font-ui text-[10px] tracking-widest uppercase text-[#EBC9CD] tabular-nums">
                    {count} {count === 1 ? 'frame' : 'frames'}
                  </span>
                  <div>
                    <h2 className="font-display text-lg sm:text-xl leading-snug">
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
      <section className="pt-6 border-t border-[#E8D7C9]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl text-[#261B1D]">
              {selectedCategory ? `${selectedCategory} Frames` : 'All Frames Across Categories'}
            </h2>
            <p className="font-body text-xs sm:text-sm text-[#261B1D]/65 mt-0.5">
              {matchingFrames.length} {matchingFrames.length === 1 ? 'frame' : 'frames'} ready for your photography
            </p>
          </div>

          {selectedCategory && (
            <button
              type="button"
              onClick={() => onSelectCategory(null)}
              className="px-3.5 py-2 rounded-xl bg-[#EBC9CD] text-[#572632] font-ui text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{selectedCategory}</span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-3.5 sm:gap-5">
          {matchingFrames.map((tpl, idx) => (
            <DiscoverFrameCard
              key={tpl.id}
              template={tpl}
              index={idx}
              isSaved={favouriteIds.includes(tpl.id)}
              onPreview={onPreviewFrame}
              onUseFrame={onUseFrame}
              onToggleSave={onToggleFavourite}
              onFindSimilar={(t) => onSelectCategory(t.categories[0])}
            />
          ))}
        </div>
      </section>
    </div>
  );
};
