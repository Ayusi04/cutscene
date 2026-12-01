import React, { useMemo, useRef } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Search, Sparkles } from 'lucide-react';
import { AESTHETIC_CATEGORIES, GENERATED_SCENES, INSPIRATION_ITEMS } from '../data/inspirations';
import { AestheticCategory, InspirationItem, NavPage } from '../types/cutscene';
import { EditorialPhoto, StickerGraphic } from '../components/EditorialArtwork';
import { InspirationCard } from '../components/InspirationCard';

interface HomePageProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedAesthetic: AestheticCategory;
  onSelectAesthetic: (cat: AestheticCategory) => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onOpenDetail: (item: InspirationItem) => void;
  onRecreate: (item: InspirationItem) => void;
  onNavigate: (page: NavPage) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  searchQuery,
  onSearchChange,
  selectedAesthetic,
  onSelectAesthetic,
  savedIds,
  onToggleSave,
  onOpenDetail,
  onRecreate,
  onNavigate,
}) => {
  const carouselRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLElement>(null);

  const filteredItems = useMemo(() => {
    return INSPIRATION_ITEMS.filter((item) => {
      const matchesCat =
        selectedAesthetic === 'All' || item.aesthetic === selectedAesthetic;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.aesthetic.toLowerCase().includes(q) ||
        item.secondaryTag.toLowerCase().includes(q) ||
        item.creatorName.toLowerCase().includes(q) ||
        item.captionPrompt.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [selectedAesthetic, searchQuery]);

  const scrollCategories = (dir: 'left' | 'right') => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({
      left: dir === 'left' ? -280 : 280,
      behavior: 'smooth',
    });
  };

  const scrollToGallery = () => {
    galleryRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="pb-20 md:pb-16">
      {/* Editorial Hero Section */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 pt-8 sm:pt-12 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 flex flex-col justify-center py-2">
            <p className="font-decorative italic text-lg sm:text-xl text-[#352C2A]/75 mb-3">
              Make Every Moment a Scene · Visual Journal & Studio
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.08] tracking-tight text-[#352C2A] [text-wrap:balance] mb-5">
              Your life deserves a little more aesthetic.
            </h1>

            <p className="font-body text-base sm:text-[17px] leading-relaxed text-[#352C2A]/75 max-w-xl mb-8">
              Discover inspiration, create beautiful visuals and turn ordinary moments into
              extraordinary stories.
            </p>

            {/* Interactive Search Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                scrollToGallery();
              }}
              className="relative max-w-xl mb-7"
            >
              <Search className="w-4 h-4 text-[#352C2A]/50 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search film rolls, coquette tea tables, Amalfi stairs..."
                aria-label="Search inspiration"
                className="w-full h-12 pl-11 pr-28 rounded-xl bg-[#FFFFFF] border border-[#352C2A]/15 text-sm font-body text-[#352C2A] placeholder:text-[#352C2A]/45 shadow-xs focus:outline-none focus:ring-2 focus:ring-[#352C2A]/25"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1.5 h-9 px-4 rounded-lg bg-[#FAF7F0] hover:bg-[#F2E6B9] text-[#352C2A] font-ui text-xs font-semibold border border-[#352C2A]/12 transition-colors cursor-pointer"
              >
                Search
              </button>
            </form>

            {/* Primary & Secondary Hero CTAs */}
            <div className="flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('create')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#352C2A] text-[#FAF7F0] font-ui text-sm font-semibold hover:bg-[#352C2A]/90 transition-colors cursor-pointer shadow-sm"
              >
                <Sparkles className="w-4 h-4" />
                <span>Start Creating</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('discover')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FFFFFF] text-[#352C2A] border border-[#352C2A]/15 font-ui text-sm font-semibold hover:bg-[#E8C9CC]/25 transition-colors cursor-pointer"
              >
                <span>Explore</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Editorial Photography Composition */}
          <div className="lg:col-span-5 relative flex items-stretch">
            <div className="relative w-full min-h-[380px] sm:min-h-[440px] lg:min-h-[490px] bg-[#FFFFFF] rounded-2xl p-3.5 sm:p-4 border border-[#352C2A]/10 shadow-[0_12px_36px_rgba(53,44,42,0.08)] flex flex-col">
              <div className="relative flex-1 overflow-hidden rounded-xl bg-[#FAF7F0]">
                <EditorialPhoto
                  src={GENERATED_SCENES.heroParis}
                  alt="Sunlit Parisian window with open art book and linen dress"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#352C2A]/75 via-[#352C2A]/30 to-transparent text-[#FAF7F0]">
                  <p className="font-ui text-[11px] tracking-wide opacity-90">
                    Featured Scene · Portra 400
                  </p>
                  <p className="font-display text-lg leading-snug">
                    Afternoon Matisse by the Window
                  </p>
                </div>
              </div>

              <div className="pt-3 px-1 flex items-center justify-between text-xs font-ui text-[#352C2A]/70">
                <span className="font-decorative italic text-base text-[#352C2A]">
                  Issue No. 14 — Warm Ivory & Silk
                </span>
                <button
                  type="button"
                  onClick={() => onOpenDetail(INSPIRATION_ITEMS[0])}
                  className="font-semibold text-[#352C2A] hover:underline cursor-pointer"
                >
                  Inspect Scene
                </button>
              </div>
            </div>

            {/* Subtle Floating Decorative Elements */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:block absolute -top-4 -right-3 pointer-events-none drop-shadow-sm"
            >
              <StickerGraphic id="bow" className="w-14 h-11" />
            </motion.div>
            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
              className="hidden sm:block absolute -bottom-4 -left-4 pointer-events-none drop-shadow-sm"
            >
              <StickerGraphic id="flower" className="w-12 h-12" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Horizontally Scrolling Aesthetic Categories */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 py-4 border-y border-[#352C2A]/8">
        <div className="flex items-center justify-between gap-4 mb-3">
          <h2 className="font-ui text-xs font-semibold tracking-wider text-[#352C2A]/65">
            Aesthetic Index
          </h2>
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollCategories('left')}
              aria-label="Scroll aesthetics left"
              className="w-8 h-8 rounded-lg bg-[#FFFFFF] border border-[#352C2A]/12 flex items-center justify-center text-[#352C2A] hover:bg-[#FAF7F0] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCategories('right')}
              aria-label="Scroll aesthetics right"
              className="w-8 h-8 rounded-lg bg-[#FFFFFF] border border-[#352C2A]/12 flex items-center justify-center text-[#352C2A] hover:bg-[#FAF7F0] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={carouselRef}
          className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1 scroll-smooth snap-x"
        >
          {AESTHETIC_CATEGORIES.map((category) => {
            const active = selectedAesthetic === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onSelectAesthetic(category)}
                className={`snap-start px-4 py-2 rounded-xl font-ui text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer ${
                  active
                    ? 'bg-[#352C2A] text-[#FAF7F0] shadow-xs'
                    : 'bg-[#FFFFFF] text-[#352C2A]/80 border border-[#352C2A]/12 hover:bg-[#E8C9CC]/25 hover:text-[#352C2A]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </section>

      {/* Pinterest-Style Masonry Gallery */}
      <section ref={galleryRef} className="max-w-[1360px] mx-auto px-5 sm:px-8 pt-9">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl text-[#352C2A]">
              {selectedAesthetic === 'All'
                ? 'Curated Scene Gallery'
                : `${selectedAesthetic} Visuals`}
            </h2>
            <p className="font-body text-sm text-[#352C2A]/65 mt-1">
              Click any scene to inspect its film palette and soundtrack, or recreate the look in your studio.
            </p>
          </div>
          <span className="font-ui text-xs text-[#352C2A]/60 tabular-nums">
            {filteredItems.length} {filteredItems.length === 1 ? 'scene' : 'scenes'}
          </span>
        </div>

        {filteredItems.length === 0 ? (
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-12 text-center">
            <p className="font-display text-xl text-[#352C2A] mb-2">
              No scenes match “{searchQuery}”
            </p>
            <p className="font-body text-sm text-[#352C2A]/65 mb-5">
              Try clearing your filter or explore another aesthetic direction.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onSelectAesthetic('All');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#352C2A] text-[#FAF7F0] font-ui text-xs font-semibold cursor-pointer"
            >
              Show All Scenes
            </button>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6">
            {filteredItems.map((item, idx) => (
              <InspirationCard
                key={item.id}
                item={item}
                index={idx}
                isSaved={savedIds.includes(item.id)}
                onToggleSave={onToggleSave}
                onOpenDetail={onOpenDetail}
                onRecreate={onRecreate}
                ctaLabel="Create Similar"
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
