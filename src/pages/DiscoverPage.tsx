import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpDown,
  Search,
  SlidersHorizontal,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import {
  DISCOVER_AESTHETICS,
  DISCOVER_FRAME_TEMPLATES,
  OCCASION_GROUPS,
} from '../data/discoverFrames';
import {
  DiscoverAesthetic,
  DiscoverFrameTemplate,
  DiscoveryPreferences,
  FrameSortOption,
  NavPage,
  OccasionGroupId,
  StudioCreation,
} from '../types/cutscene';
import { storageService } from '../services/storage';
import { DiscoverFrameCard } from '../components/DiscoverFrameCard';
import { FramePreviewModal } from '../components/FramePreviewModal';
import { FabricFrameEditor } from '../components/FabricFrameEditor';
import { EditorialPhoto } from '../components/EditorialArtwork';

interface DiscoverPageProps {
  onNavigate: (page: NavPage) => void;
  onSaveCreation: (creation: StudioCreation) => void;
}

export const DiscoverPage: React.FC<DiscoverPageProps> = ({
  onNavigate,
  onSaveCreation,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOccasionGroup, setSelectedOccasionGroup] = useState<OccasionGroupId | null>(
    null
  );
  const [selectedSubOccasion, setSelectedSubOccasion] = useState<string | null>(null);
  const [selectedAesthetic, setSelectedAesthetic] = useState<DiscoverAesthetic | null>(
    null
  );
  const [sortBy, setSortBy] = useState<FrameSortOption>('popular');
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);

  const [prefs, setPrefs] = useState<DiscoveryPreferences>(() =>
    storageService.getDiscoveryPreferences()
  );
  const [previewTemplate, setPreviewTemplate] = useState<DiscoverFrameTemplate | null>(
    null
  );
  const [editingTemplate, setEditingTemplate] = useState<DiscoverFrameTemplate | null>(
    null
  );

  const activeOccasionObj = useMemo(
    () => OCCASION_GROUPS.find((g) => g.id === selectedOccasionGroup) || null,
    [selectedOccasionGroup]
  );

  const handleSelectOccasionGroup = (groupId: OccasionGroupId) => {
    if (selectedOccasionGroup === groupId) {
      setSelectedOccasionGroup(null);
      setSelectedSubOccasion(null);
    } else {
      setSelectedOccasionGroup(groupId);
      setSelectedSubOccasion(null);
      setPrefs(storageService.recordOccasionSelection(groupId));
    }
  };

  const handleSelectSubOccasion = (tag: string, groupId: OccasionGroupId) => {
    if (selectedSubOccasion === tag) {
      setSelectedSubOccasion(null);
    } else {
      setSelectedOccasionGroup(groupId);
      setSelectedSubOccasion(tag);
      setPrefs(storageService.recordOccasionSelection(groupId));
    }
  };

  const handleSelectAesthetic = (aesthetic: DiscoverAesthetic) => {
    if (selectedAesthetic === aesthetic) {
      setSelectedAesthetic(null);
    } else {
      setSelectedAesthetic(aesthetic);
      setPrefs(storageService.recordAestheticSelection(aesthetic));
    }
  };

  const handleToggleSaveFrame = (templateId: string) => {
    const updated = storageService.toggleSavedDiscoverFrame(templateId);
    setPrefs(updated);
  };

  const handleUseFrame = (template: DiscoverFrameTemplate) => {
    const updated = storageService.recordTemplateUsed(template.id);
    setPrefs(updated);
    setEditingTemplate(template);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFindSimilar = (template: DiscoverFrameTemplate) => {
    setSelectedOccasionGroup(template.occasionGroup);
    setSelectedSubOccasion(null);
    setSelectedAesthetic(template.aestheticTags[0] || null);
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedOccasionGroup(null);
    setSelectedSubOccasion(null);
    setSelectedAesthetic(null);
  };

  // Filtered & sorted masonry templates
  const matchingFrames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = DISCOVER_FRAME_TEMPLATES.filter((tpl) => {
      if (selectedOccasionGroup && tpl.occasionGroup !== selectedOccasionGroup) {
        return false;
      }
      if (
        selectedSubOccasion &&
        !tpl.occasionTags.some(
          (tag) => tag.toLowerCase() === selectedSubOccasion.toLowerCase()
        )
      ) {
        return false;
      }
      if (selectedAesthetic && !tpl.aestheticTags.includes(selectedAesthetic)) {
        return false;
      }
      if (q) {
        const haystack = [
          tpl.name,
          tpl.layoutType,
          tpl.decorativeStyle,
          tpl.description,
          ...tpl.occasionTags,
          ...tpl.aestheticTags,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'popular') return b.popularity - a.popularity;
      if (sortBy === 'most-saved') return b.savedCount - a.savedCount;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [
    searchQuery,
    selectedOccasionGroup,
    selectedSubOccasion,
    selectedAesthetic,
    sortBy,
  ]);

  // Personalized For You: preference-matching based on saved frames, frequent occasions, favourite aesthetics & recently used
  const personalizedFrames = useMemo(() => {
    const scored = DISCOVER_FRAME_TEMPLATES.map((tpl) => {
      let score = 0;
      if (prefs.savedDiscoverFrameIds.includes(tpl.id)) score += 3;
      if (prefs.recentTemplateIds.includes(tpl.id)) score += 2;
      score += (prefs.occasionCounts[tpl.occasionGroup] || 0) * 2;
      tpl.aestheticTags.forEach((aes) => {
        score += (prefs.aestheticCounts[aes] || 0) * 2;
      });
      return { tpl, score };
    })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((entry) => entry.tpl);

    return scored;
  }, [prefs]);

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      selectedOccasionGroup ||
      selectedSubOccasion ||
      selectedAesthetic
  );

  // If user clicked "Use This Frame", render the Fabric.js Frame Editor directly
  if (editingTemplate) {
    return (
      <FabricFrameEditor
        template={editingTemplate}
        onBack={() => setEditingTemplate(null)}
        onSaveCreation={onSaveCreation}
      />
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-8 pt-5 sm:pt-7 pb-24 md:pb-16">
      {/* Mobile-first Discovery Search Header */}
      <div className="bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-2.5 sm:p-3 shadow-[0_2px_12px_rgba(53,44,42,0.03)] flex items-center gap-2 sm:gap-3 mb-7">
        <span className="hidden sm:inline-block font-display text-lg font-semibold tracking-[0.06em] text-[#352C2A] pl-2 pr-1 whitespace-nowrap">
          CUTSCENE
        </span>

        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#352C2A]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Find your perfect frame..."
            aria-label="Find your perfect frame"
            className="w-full h-10 pl-10 pr-3 rounded-xl bg-[#FAF7F0] text-sm font-body text-[#352C2A] placeholder:text-[#352C2A]/45 focus:outline-none focus:ring-2 focus:ring-[#352C2A]/20"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowFilterDrawer((v) => !v)}
          aria-label="Toggle filter panel"
          className={`h-10 px-3 rounded-xl inline-flex items-center gap-1.5 font-ui text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
            showFilterDrawer || hasActiveFilters
              ? 'bg-[#352C2A] text-[#FAF7F0] border-[#352C2A]'
              : 'bg-[#FAF7F0] text-[#352C2A] border-[#352C2A]/12 hover:bg-[#E8C9CC]/25'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Filters</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          aria-label="Open profile"
          className="h-10 w-10 rounded-xl bg-[#FAF7F0] border border-[#352C2A]/12 flex items-center justify-center text-[#352C2A] hover:bg-[#E8C9CC]/25 cursor-pointer shrink-0"
        >
          <User className="w-4 h-4" />
        </button>
      </div>

      {/* Quick Filter Drawer (Sort + Clear when toggled) */}
      {showFilterDrawer && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-7 bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-4 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-ui text-xs font-semibold text-[#352C2A]/70 flex items-center gap-1.5 mr-1">
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>Sort templates:</span>
            </span>
            {[
              { id: 'popular' as const, label: 'Popular' },
              { id: 'recent' as const, label: 'Recently Added' },
              { id: 'most-saved' as const, label: 'Most Saved' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortBy(opt.id)}
                className={`px-3 py-1.5 rounded-lg font-ui text-xs font-semibold cursor-pointer ${
                  sortBy === opt.id
                    ? 'bg-[#352C2A] text-[#FAF7F0]'
                    : 'bg-[#FAF7F0] text-[#352C2A]/75 hover:bg-[#E8C9CC]/30'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="px-3 py-1.5 rounded-lg bg-[#E8C9CC]/60 text-[#352C2A] font-ui text-xs font-semibold cursor-pointer"
            >
              Reset All Filters
            </button>
          )}
        </motion.div>
      )}

      {/* Editorial Heading & Subtitle */}
      <section className="pb-7 border-b border-[#352C2A]/10">
        <p className="font-decorative italic text-lg text-[#352C2A]/70 mb-1">
          Template Discovery Studio
        </p>
        <h1 className="font-display text-3xl sm:text-5xl text-[#352C2A] leading-tight [text-wrap:balance]">
          Find a frame for every feeling.
        </h1>
        <p className="font-body text-sm sm:text-base text-[#352C2A]/75 mt-2 max-w-2xl">
          From little celebrations to unforgettable memories, find a frame that feels like
          you.
        </p>
      </section>

      {/* SECTION A: OCCASION-BASED CATEGORIES */}
      <section className="pt-8 pb-6">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <div>
            <h2 className="font-display text-2xl text-[#352C2A]">
              01. Browse by Occasion
            </h2>
            <p className="font-body text-xs sm:text-sm text-[#352C2A]/65">
              Pick a moment or celebration, then optionally refine by aesthetic below.
            </p>
          </div>
          {selectedOccasionGroup && (
            <button
              type="button"
              onClick={() => {
                setSelectedOccasionGroup(null);
                setSelectedSubOccasion(null);
              }}
              className="font-ui text-xs font-semibold text-[#352C2A]/70 hover:text-[#352C2A] cursor-pointer whitespace-nowrap"
            >
              Clear Occasion
            </button>
          )}
        </div>

        {/* Large Photographic Category Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {OCCASION_GROUPS.map((group) => {
            const active = selectedOccasionGroup === group.id;
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => handleSelectOccasionGroup(group.id)}
                className={`group relative rounded-2xl overflow-hidden text-left aspect-[4/5] sm:aspect-[3/4] border transition-all cursor-pointer ${
                  active
                    ? 'border-[#352C2A] ring-2 ring-[#352C2A] ring-offset-2 ring-offset-[#FAF7F0]'
                    : 'border-[#352C2A]/12 hover:-translate-y-0.5'
                }`}
              >
                <EditorialPhoto
                  src={group.coverImage}
                  alt={group.label}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#352C2A]/85 via-[#352C2A]/25 to-transparent p-3.5 flex flex-col justify-end text-[#FAF7F0]">
                  <p className="font-display text-base sm:text-lg leading-snug">
                    {group.shortLabel}
                  </p>
                  <p className="font-body text-[11px] opacity-85 line-clamp-2 mt-0.5">
                    {group.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Sub-occasion selector bar */}
        <div className="mt-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <span className="font-ui text-xs text-[#352C2A]/60 whitespace-nowrap pr-1">
              {activeOccasionObj ? `${activeOccasionObj.shortLabel} moments:` : 'Popular moments:'}
            </span>
            {(activeOccasionObj
              ? activeOccasionObj.subOccasions.map((sub) => ({
                  sub,
                  groupId: activeOccasionObj.id,
                }))
              : [
                  { sub: 'Birthday Girl', groupId: 'birthday' as const },
                  { sub: 'Saree Diaries', groupId: 'ethnic' as const },
                  { sub: 'Durga Puja', groupId: 'ethnic' as const },
                  { sub: 'Beach Diaries', groupId: 'travel' as const },
                  { sub: 'Besties Forever', groupId: 'friends' as const },
                  { sub: 'Anniversary', groupId: 'love' as const },
                  { sub: 'Graduation', groupId: 'special' as const },
                ]
            ).map(({ sub, groupId }) => {
              const active = selectedSubOccasion === sub;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => handleSelectSubOccasion(sub, groupId)}
                  className={`px-3 py-1.5 rounded-xl font-ui text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#352C2A] text-[#FAF7F0] font-semibold'
                      : 'bg-[#FFFFFF] text-[#352C2A]/80 border border-[#352C2A]/12 hover:bg-[#F2E6B9]/45'
                  }`}
                >
                  {sub}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION B: AESTHETIC-BASED CATEGORIES */}
      <section className="py-6 border-y border-[#352C2A]/10">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <div>
            <h2 className="font-display text-2xl text-[#352C2A]">
              02. Refine by Aesthetic
            </h2>
            <p className="font-body text-xs sm:text-sm text-[#352C2A]/65">
              Pair any occasion with a distinct visual mood—or explore an aesthetic on its own.
            </p>
          </div>
          {selectedAesthetic && (
            <button
              type="button"
              onClick={() => setSelectedAesthetic(null)}
              className="font-ui text-xs font-semibold text-[#352C2A]/70 hover:text-[#352C2A] cursor-pointer whitespace-nowrap"
            >
              Clear Aesthetic
            </button>
          )}
        </div>

        <div className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {DISCOVER_AESTHETICS.map((aes) => {
            const active = selectedAesthetic === aes.id;
            return (
              <button
                key={aes.id}
                type="button"
                onClick={() => handleSelectAesthetic(aes.id)}
                className={`min-w-[140px] sm:min-w-[155px] p-3 rounded-2xl border text-left transition-all cursor-pointer shrink-0 ${
                  active
                    ? 'bg-[#352C2A] text-[#FAF7F0] border-[#352C2A] shadow-sm'
                    : 'bg-[#FFFFFF] text-[#352C2A] border-[#352C2A]/12 hover:bg-[#FAF7F0]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className="w-5 h-5 rounded-md border border-[#352C2A]/15"
                    style={{ backgroundColor: aes.swatch }}
                  />
                  {active && <Sparkles className="w-3.5 h-3.5 text-[#F2E6B9]" />}
                </div>
                <p className="font-display text-sm font-semibold whitespace-nowrap">
                  {aes.id}
                </p>
                <p
                  className={`font-body text-[11px] truncate mt-0.5 ${
                    active ? 'text-[#FAF7F0]/80' : 'text-[#352C2A]/60'
                  }`}
                >
                  {aes.moodCue}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* ACTIVE COMBINED FILTERS BAR */}
      {hasActiveFilters && (
        <section className="pt-5">
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/12 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-ui">
              <span className="font-semibold text-[#352C2A]/70">Active Filters:</span>

              {selectedOccasionGroup && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOccasionGroup(null);
                    setSelectedSubOccasion(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#F2E6B9] text-[#352C2A] font-semibold cursor-pointer"
                >
                  <span>
                    Occasion:{' '}
                    {selectedSubOccasion ||
                      OCCASION_GROUPS.find((g) => g.id === selectedOccasionGroup)?.shortLabel}
                  </span>
                  <X className="w-3 h-3" />
                </button>
              )}

              {selectedAesthetic && (
                <button
                  type="button"
                  onClick={() => setSelectedAesthetic(null)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#E8C9CC] text-[#352C2A] font-semibold cursor-pointer"
                >
                  <span>Aesthetic: {selectedAesthetic}</span>
                  <X className="w-3 h-3" />
                </button>
              )}

              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#DCD5EE] text-[#352C2A] font-semibold cursor-pointer"
                >
                  <span>Search: “{searchQuery.trim()}”</span>
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={clearAllFilters}
              className="font-ui text-xs font-semibold text-[#352C2A] hover:underline cursor-pointer"
            >
              Clear All
            </button>
          </div>
        </section>
      )}

      {/* PERSONALIZED FOR YOU (Visible when browsing default view) */}
      {!hasActiveFilters && (
        <section className="pt-8 pb-4">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-2xl text-[#352C2A]">
                Personalized For You
              </h2>
              <p className="font-body text-xs sm:text-sm text-[#352C2A]/65">
                Matched from your saved frames, frequent occasions, and favourite aesthetics.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {personalizedFrames.map((tpl, idx) => (
              <DiscoverFrameCard
                key={`rec-${tpl.id}`}
                template={tpl}
                index={idx}
                isSaved={prefs.savedDiscoverFrameIds.includes(tpl.id)}
                onPreview={setPreviewTemplate}
                onUseFrame={handleUseFrame}
                onToggleSave={handleToggleSaveFrame}
                onFindSimilar={handleFindSimilar}
              />
            ))}
          </div>
        </section>
      )}

      {/* PINTEREST-STYLE FRAME MASONRY LIBRARY */}
      <section className="pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl text-[#352C2A]">
              {hasActiveFilters ? 'Matching Frame Templates' : 'All Frame Templates'}
            </h2>
            <p className="font-body text-xs sm:text-sm text-[#352C2A]/65 mt-0.5">
              Select any template to preview slots or open the interactive editor.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as FrameSortOption)}
              aria-label="Sort frames"
              className="px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#352C2A]/12 font-ui text-xs font-semibold text-[#352C2A]"
            >
              <option value="popular">Sort: Popular</option>
              <option value="recent">Sort: Recently Added</option>
              <option value="most-saved">Sort: Most Saved</option>
            </select>
            <span className="font-ui text-xs text-[#352C2A]/60 tabular-nums whitespace-nowrap">
              {matchingFrames.length}{' '}
              {matchingFrames.length === 1 ? 'frame' : 'frames'}
            </span>
          </div>
        </div>

        {matchingFrames.length === 0 ? (
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-10 sm:p-14 text-center">
            <p className="font-display text-2xl text-[#352C2A] mb-2">
              No exact frame matches this combination yet
            </p>
            <p className="font-body text-sm text-[#352C2A]/65 max-w-md mx-auto mb-6">
              Try clearing either your occasion or aesthetic filter to see more ready-made
              templates you can customize.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {selectedAesthetic && (
                <button
                  type="button"
                  onClick={() => setSelectedAesthetic(null)}
                  className="px-4 py-2.5 rounded-xl bg-[#E8C9CC] text-[#352C2A] font-ui text-xs font-semibold cursor-pointer"
                >
                  Remove {selectedAesthetic} Filter
                </button>
              )}
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-5 py-2.5 rounded-xl bg-[#352C2A] text-[#FAF7F0] font-ui text-xs font-semibold cursor-pointer"
              >
                Show All Frame Templates
              </button>
            </div>
          </div>
        ) : (
          <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-3.5 sm:gap-5">
            {matchingFrames.map((tpl, idx) => (
              <DiscoverFrameCard
                key={tpl.id}
                template={tpl}
                index={idx}
                isSaved={prefs.savedDiscoverFrameIds.includes(tpl.id)}
                onPreview={setPreviewTemplate}
                onUseFrame={handleUseFrame}
                onToggleSave={handleToggleSaveFrame}
                onFindSimilar={handleFindSimilar}
              />
            ))}
          </div>
        )}
      </section>

      {/* Frame Preview Modal */}
      <FramePreviewModal
        template={previewTemplate}
        isSaved={
          previewTemplate
            ? prefs.savedDiscoverFrameIds.includes(previewTemplate.id)
            : false
        }
        onClose={() => setPreviewTemplate(null)}
        onSelectTemplate={setPreviewTemplate}
        onToggleSave={handleToggleSaveFrame}
        onUseFrame={handleUseFrame}
      />
    </div>
  );
};
