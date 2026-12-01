import React, { useMemo, useState } from 'react';
import { Check, Copy, Search, Sparkles } from 'lucide-react';
import {
  AESTHETIC_CATEGORIES,
  CURATED_PALETTES,
  DISCOVER_SECTIONS,
  INSPIRATION_ITEMS,
} from '../data/inspirations';
import { AestheticCategory, DiscoverSectionId, InspirationItem } from '../types/cutscene';
import { InspirationCard } from '../components/InspirationCard';

interface DiscoverPageProps {
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onOpenDetail: (item: InspirationItem) => void;
  onRecreate: (item: InspirationItem) => void;
  onRecreatePalette: (paletteHexes: string[], aesthetic: AestheticCategory) => void;
}

export const DiscoverPage: React.FC<DiscoverPageProps> = ({
  savedIds,
  onToggleSave,
  onOpenDetail,
  onRecreate,
  onRecreatePalette,
}) => {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<AestheticCategory>('All');
  const [activeSection, setActiveSection] = useState<DiscoverSectionId>('all');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const filteredInspirations = useMemo(() => {
    return INSPIRATION_ITEMS.filter((item) => {
      const catOk = activeCategory === 'All' || item.aesthetic === activeCategory;
      const sectionOk =
        activeSection === 'all' ||
        activeSection === 'palettes' ||
        item.discoverSection === activeSection;
      const q = query.trim().toLowerCase();
      const qOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.aesthetic.toLowerCase().includes(q) ||
        item.secondaryTag.toLowerCase().includes(q) ||
        item.captionPrompt.toLowerCase().includes(q);
      return catOk && sectionOk && qOk;
    });
  }, [activeCategory, activeSection, query]);

  const filteredPalettes = useMemo(() => {
    return CURATED_PALETTES.filter((pal) => {
      const catOk = activeCategory === 'All' || pal.aesthetic === activeCategory;
      const q = query.trim().toLowerCase();
      const qOk =
        !q ||
        pal.title.toLowerCase().includes(q) ||
        pal.aesthetic.toLowerCase().includes(q) ||
        pal.moodNote.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [activeCategory, query]);

  const handleCopyHex = (hex: string) => {
    navigator.clipboard?.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1500);
  };

  const showPalettes = activeSection === 'all' || activeSection === 'palettes';
  const showGallery = activeSection !== 'palettes';

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 pt-8 pb-24 md:pb-16">
      {/* Editorial Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#352C2A]/10">
        <div className="max-w-2xl">
          <p className="font-decorative italic text-lg text-[#352C2A]/70 mb-1.5">
            Visual Discovery Index
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-[#352C2A] leading-tight">
            Discover your next creative mood.
          </h1>
          <p className="font-body text-sm sm:text-base text-[#352C2A]/70 mt-2.5">
            Browse curated aesthetics, story spreads, camera roll dumps, poses, and colour
            harmonies—then recreate any look directly in your workspace.
          </p>
        </div>

        {/* Search Input */}
        <div className="w-full lg:w-80 relative">
          <Search className="w-4 h-4 text-[#352C2A]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter moods, palettes, poses..."
            aria-label="Filter discovery inspirations"
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#FFFFFF] border border-[#352C2A]/15 font-body text-sm text-[#352C2A] placeholder:text-[#352C2A]/45 focus:outline-none focus:ring-2 focus:ring-[#352C2A]/25"
          />
        </div>
      </div>

      {/* Section Filter Tabs */}
      <div className="py-5 space-y-3 border-b border-[#352C2A]/8">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {DISCOVER_SECTIONS.map((section) => {
            const active = activeSection === section.id;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveSection(section.id)}
                className={`px-3.5 py-2 rounded-xl font-ui text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#352C2A] text-[#FAF7F0]'
                    : 'bg-[#FFFFFF] text-[#352C2A]/75 border border-[#352C2A]/12 hover:bg-[#FAF7F0]'
                }`}
              >
                {section.label}
              </button>
            );
          })}
        </div>

        {/* Aesthetic Category Sub-filters */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="font-ui text-xs text-[#352C2A]/55 pr-1 whitespace-nowrap">
            Aesthetic:
          </span>
          {AESTHETIC_CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1 rounded-lg font-ui text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E8C9CC] text-[#352C2A] font-semibold'
                    : 'text-[#352C2A]/65 hover:text-[#352C2A] hover:bg-[#FFFFFF]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Colour Palettes Section */}
      {showPalettes && (
        <section className="pt-8 pb-6">
          <div className="flex items-baseline justify-between mb-5">
            <div>
              <h2 className="font-display text-2xl text-[#352C2A]">Colour Palettes</h2>
              <p className="font-body text-sm text-[#352C2A]/65">
                Tap any swatch to copy its hex value, or load the palette into Story Designer.
              </p>
            </div>
            <span className="font-ui text-xs text-[#352C2A]/55 tabular-nums">
              {filteredPalettes.length} palettes
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredPalettes.map((pal) => (
              <div
                key={pal.id}
                className="bg-[#FFFFFF] rounded-2xl p-5 border border-[#352C2A]/10 shadow-[0_2px_12px_rgba(53,44,42,0.03)] flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-ui text-xs text-[#352C2A]/60 mb-1">
                      {pal.aesthetic}
                    </p>
                    <h3 className="font-display text-xl text-[#352C2A]">{pal.title}</h3>
                    <p className="font-body text-xs sm:text-sm text-[#352C2A]/70 mt-1">
                      {pal.moodNote}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onRecreatePalette(
                        pal.colors.map((c) => c.hex),
                        pal.aesthetic
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF7F0] hover:bg-[#F2E6B9] border border-[#352C2A]/12 font-ui text-xs font-semibold text-[#352C2A] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Recreate This Look</span>
                  </button>
                </div>

                <div className="grid grid-cols-5 gap-2.5">
                  {pal.colors.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => handleCopyHex(c.hex)}
                      className="text-left group cursor-pointer"
                    >
                      <div
                        className="h-14 rounded-xl border border-[#352C2A]/12 mb-1.5 transition-transform group-hover:-translate-y-0.5 flex items-end justify-end p-1.5"
                        style={{ backgroundColor: c.hex }}
                      >
                        <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-[#FFFFFF]/85 rounded p-0.5 text-[#352C2A]">
                          {copiedHex === c.hex ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </span>
                      </div>
                      <p className="font-ui text-[11px] font-medium text-[#352C2A] truncate">
                        {c.name}
                      </p>
                      <p className="font-mono text-[10px] text-[#352C2A]/55 tabular-nums">
                        {copiedHex === c.hex ? 'Copied' : c.hex}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Main Visual Discovery Masonry */}
      {showGallery && (
        <section className="pt-8">
          <div className="flex items-baseline justify-between mb-6">
            <div>
              <h2 className="font-display text-2xl text-[#352C2A]">
                {DISCOVER_SECTIONS.find((s) => s.id === activeSection)?.label || 'Curated Scenes'}
              </h2>
              <p className="font-body text-sm text-[#352C2A]/65">
                Editorial poses, story compositions, photo dumps, and travel studies.
              </p>
            </div>
            <span className="font-ui text-xs text-[#352C2A]/55 tabular-nums">
              {filteredInspirations.length} results
            </span>
          </div>

          {filteredInspirations.length === 0 ? (
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-12 text-center">
              <p className="font-display text-xl text-[#352C2A] mb-2">
                Nothing found in this section yet
              </p>
              <p className="font-body text-sm text-[#352C2A]/65 mb-4">
                Reset filters to view all curated inspirations across sections.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveCategory('All');
                  setActiveSection('all');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#352C2A] text-[#FAF7F0] font-ui text-xs font-semibold cursor-pointer"
              >
                Reset Discovery Filters
              </button>
            </div>
          ) : (
            <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6">
              {filteredInspirations.map((item, idx) => (
                <InspirationCard
                  key={item.id}
                  item={item}
                  index={idx}
                  isSaved={savedIds.includes(item.id)}
                  onToggleSave={onToggleSave}
                  onOpenDetail={onOpenDetail}
                  onRecreate={onRecreate}
                  ctaLabel="Recreate This Look"
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
