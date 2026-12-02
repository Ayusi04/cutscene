import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Camera, Search, Sparkles, X } from 'lucide-react';
import { DISCOVER_FRAME_TEMPLATES, EDITORIAL_COLLECTIONS } from '../data/discoverFrames';
import { INSPIRATION_ITEMS } from '../data/inspirations';
import {
  DiscoverFrameTemplate,
  EditorialCollectionId,
  InspirationItem,
} from '../types/cutscene';
import { FrameTemplateBlueprint } from './FrameTemplateBlueprint';
import { EditorialPhoto } from './EditorialArtwork';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFrame: (template: DiscoverFrameTemplate) => void;
  onSelectCollection: (collectionId: EditorialCollectionId) => void;
  onSelectInspiration: (item: InspirationItem) => void;
}

const QUICK_PROMPTS = [
  'Birthday',
  'Saree Diaries',
  'Polaroid',
  'Coquette',
  'Travel',
  'Vintage',
  'Best Friends',
  'Minimal',
];

export const SearchOverlay: React.FC<SearchOverlayProps> = ({
  isOpen,
  onClose,
  onSelectFrame,
  onSelectCollection,
  onSelectInspiration,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  const trimmed = query.trim().toLowerCase();

  const matchingFrames = useMemo(() => {
    if (!trimmed) return DISCOVER_FRAME_TEMPLATES.slice(0, 6);
    return DISCOVER_FRAME_TEMPLATES.filter((tpl) => {
      const text = [
        tpl.name,
        tpl.description,
        tpl.layoutType,
        tpl.decorativeStyle,
        ...tpl.occasionTags,
        ...tpl.aestheticTags,
        ...tpl.collectionCategories,
      ]
        .join(' ')
        .toLowerCase();
      return text.includes(trimmed);
    }).slice(0, 8);
  }, [trimmed]);

  const matchingCollections = useMemo(() => {
    if (!trimmed) return EDITORIAL_COLLECTIONS.slice(0, 5);
    return EDITORIAL_COLLECTIONS.filter(
      (c) =>
        c.title.toLowerCase().includes(trimmed) ||
        c.description.toLowerCase().includes(trimmed)
    );
  }, [trimmed]);

  const matchingScenes = useMemo(() => {
    if (!trimmed) return [];
    return INSPIRATION_ITEMS.filter((item) =>
      [item.title, item.aesthetic, item.secondaryTag, item.captionPrompt]
        .join(' ')
        .toLowerCase()
        .includes(trimmed)
    ).slice(0, 4);
  }, [trimmed]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#261B1D]/55 backdrop-blur-md flex items-start justify-center pt-10 sm:pt-16 px-4 pb-8 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-[#FAF4F0] text-[#261B1D] rounded-3xl border border-[#E8D7C9] shadow-[0_24px_64px_rgba(38,27,29,0.22)] overflow-hidden"
          >
            {/* Search Input Header */}
            <div className="p-4 sm:p-5 bg-[#FFFFFF]/80 border-b border-[#E8D7C9] flex items-center gap-3">
              <Search className="w-4 h-4 text-[#572632] shrink-0" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search frames, birthday polaroids, saree aesthetics, film rolls..."
                aria-label="Search Cutscene frames and inspirations"
                className="flex-1 bg-transparent font-body text-sm sm:text-base text-[#261B1D] placeholder:text-[#261B1D]/45 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="font-ui text-[11px] font-semibold text-[#572632] hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="w-8 h-8 rounded-full bg-[#FAF4F0] border border-[#E8D7C9] flex items-center justify-center text-[#261B1D] hover:bg-[#EBC9CD]/40 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Prompt Suggestions */}
            <div className="px-5 py-3 border-b border-[#E8D7C9]/70 flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="font-ui text-[11px] text-[#261B1D]/55 whitespace-nowrap">
                Trending:
              </span>
              {QUICK_PROMPTS.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="px-2.5 py-1 rounded-lg bg-[#FFFFFF] border border-[#E8D7C9] hover:border-[#C58D98] hover:bg-[#EBC9CD]/25 font-ui text-[11px] text-[#261B1D] whitespace-nowrap cursor-pointer transition-colors"
                >
                  {term}
                </button>
              ))}
            </div>

            {/* Live Search Results */}
            <div className="p-5 sm:p-6 max-h-[66vh] overflow-y-auto space-y-6">
              {/* Curated Collections */}
              {matchingCollections.length > 0 && (
                <div>
                  <p className="font-ui text-[11px] font-semibold tracking-wider uppercase text-[#572632]/75 mb-3">
                    Curated Collections
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {matchingCollections.map((col) => (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => {
                          onSelectCollection(col.id);
                          onClose();
                        }}
                        className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#FFFFFF] border border-[#E8D7C9] hover:border-[#C58D98] text-left group cursor-pointer transition-colors"
                      >
                        <EditorialPhoto
                          src={col.coverImage}
                          alt={col.title}
                          className="w-11 h-11 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-sm text-[#261B1D] truncate">
                            {col.title}
                          </p>
                          <p className="font-body text-[11px] text-[#261B1D]/60 truncate">
                            {col.description}
                          </p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#572632] opacity-60 group-hover:translate-x-0.5 transition-transform shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Frame Templates */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="font-ui text-[11px] font-semibold tracking-wider uppercase text-[#572632]/75">
                    {trimmed ? 'Matching Frames' : 'Featured Frame Templates'}
                  </p>
                  <span className="font-ui text-[11px] text-[#261B1D]/50 tabular-nums">
                    {matchingFrames.length} shown
                  </span>
                </div>

                {matchingFrames.length === 0 ? (
                  <div className="rounded-2xl bg-[#FFFFFF] border border-[#E8D7C9] p-8 text-center">
                    <Camera className="w-5 h-5 text-[#C58D98] mx-auto mb-2" />
                    <p className="font-display text-lg text-[#261B1D]">
                      No frames matched “{query}”
                    </p>
                    <p className="font-body text-xs text-[#261B1D]/60 mt-1">
                      Try searching “Polaroid”, “Saree”, “Birthday”, or “Film”.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {matchingFrames.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          onSelectFrame(tpl);
                          onClose();
                        }}
                        className="group text-left bg-[#FFFFFF] rounded-2xl border border-[#E8D7C9] hover:border-[#572632]/45 p-2.5 transition-all hover:-translate-y-0.5 cursor-pointer"
                      >
                        <div className="rounded-xl overflow-hidden mb-2">
                          <FrameTemplateBlueprint
                            template={tpl}
                            compact={true}
                            showSlotHints={false}
                          />
                        </div>
                        <p className="font-ui text-[10px] text-[#572632]/75 truncate">
                          {tpl.occasionTags[0]} · {tpl.aestheticTags[0]}
                        </p>
                        <p className="font-display text-sm text-[#261B1D] truncate mt-0.5">
                          {tpl.name}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Matching Editorial Scenes */}
              {matchingScenes.length > 0 && (
                <div>
                  <p className="font-ui text-[11px] font-semibold tracking-wider uppercase text-[#572632]/75 mb-3">
                    Editorial Visual Notes
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {matchingScenes.map((scene) => (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => {
                          onSelectInspiration(scene);
                          onClose();
                        }}
                        className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#FFFFFF] border border-[#E8D7C9] hover:border-[#C58D98] text-left cursor-pointer"
                      >
                        <EditorialPhoto
                          src={scene.imageUrl}
                          alt={scene.title}
                          className="w-12 h-12 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-ui text-[10px] text-[#572632]/75">
                            {scene.aesthetic}
                          </p>
                          <p className="font-display text-sm text-[#261B1D] truncate">
                            {scene.title}
                          </p>
                        </div>
                        <Sparkles className="w-3.5 h-3.5 text-[#C58D98] shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
