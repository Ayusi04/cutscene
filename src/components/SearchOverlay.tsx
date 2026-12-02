import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Camera, Search, Wand2, X } from 'lucide-react';
import { DISCOVER_FRAME_TEMPLATES, FRAME_CATEGORY_LIST } from '../data/discoverFrames';
import { DiscoverFrameTemplate, FrameCategoryId } from '../types/cutscene';
import { FrameTemplateBlueprint } from './FrameTemplateBlueprint';
import { EditorialPhoto } from './EditorialArtwork';
import {
  DraggableHorizontalScroll,
  TactileButton,
} from './InteractiveMotion';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFrame: (template: DiscoverFrameTemplate) => void;
  onSelectCategory: (categoryId: FrameCategoryId) => void;
  onOpenCaptionMatcher?: (initialCaption?: string) => void;
}

const QUICK_SEARCH_TERMS = [
  'Newspaper',
  'Retro OS',
  'Saree',
  'Photo Dump',
  'Memory Wall',
  'Boarding Pass',
  'Dark Academia',
  'Coquette',
  'Love Letter',
  'Mehendi',
  'Vinyl',
  'Film Strip',
];

export const SearchOverlay: React.FC<SearchOverlayProps> = ({
  isOpen,
  onClose,
  onSelectFrame,
  onSelectCategory,
  onOpenCaptionMatcher,
}) => {
  const prefersReduced = useReducedMotion();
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

  const allMatchingFrames = useMemo(() => {
    if (!trimmed) return DISCOVER_FRAME_TEMPLATES.slice(0, 9);
    return DISCOVER_FRAME_TEMPLATES.filter((tpl) => {
      const text = [
        tpl.name,
        tpl.subMood,
        tpl.featuredCaption || '',
        tpl.feelingTheme || '',
        tpl.description,
        tpl.layoutType,
        tpl.decorativeStyle,
        tpl.musicMeta?.songTitle || '',
        tpl.musicMeta?.artist || '',
        ...tpl.categories,
        ...tpl.tags,
      ]
        .join(' ')
        .toLowerCase();
      return text.includes(trimmed);
    });
  }, [trimmed]);

  const matchingFrames = allMatchingFrames.slice(0, 12);

  const matchingCategories = useMemo(() => {
    if (!trimmed) return FRAME_CATEGORY_LIST.slice(0, 6);
    return FRAME_CATEGORY_LIST.filter(
      (c) =>
        c.title.toLowerCase().includes(trimmed) ||
        c.subtitle.toLowerCase().includes(trimmed) ||
        c.subMoods.some((sm) => sm.toLowerCase().includes(trimmed))
    ).slice(0, 6);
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
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: -14, scale: 0.95, filter: 'blur(10px)' }
            }
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: -10, scale: 0.96, filter: 'blur(8px)' }
            }
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-[#FAF4F0] text-[#261B1D] rounded-3xl border border-[#E8D7C9] shadow-[0_24px_64px_rgba(38,27,29,0.22)] overflow-hidden"
          >
            {/* Search Input Header */}
            <div className="p-4 sm:p-5 bg-[#FFFFFF]/85 border-b border-[#E8D7C9] flex items-center gap-3">
              <Search className="w-4 h-4 text-[#572632] shrink-0" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 360 frames: newspaper, retro OS, saree, memory wall, coquette..."
                aria-label="Search Cutscene frames"
                className="flex-1 bg-transparent font-body text-sm sm:text-base text-[#261B1D] placeholder:text-[#261B1D]/45 focus:outline-none"
              />
              {query && (
                <TactileButton
                  type="button"
                  tapScale={0.92}
                  rippleTone="dark"
                  onClick={() => setQuery('')}
                  className="font-ui text-[11px] font-semibold text-[#572632] hover:underline cursor-pointer px-1.5 py-0.5 rounded"
                >
                  Clear
                </TactileButton>
              )}
              <TactileButton
                type="button"
                tapScale={0.88}
                rippleTone="dark"
                onClick={onClose}
                aria-label="Close search"
                className="w-8 h-8 rounded-full bg-[#FAF4F0] border border-[#E8D7C9] flex items-center justify-center text-[#261B1D] hover:bg-[#EBC9CD]/40 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </TactileButton>
            </div>

            {/* Quick Prompt Suggestions + Caption Search Trigger */}
            <div className="px-5 py-3 border-b border-[#E8D7C9]/70 flex items-center justify-between gap-3">
              <DraggableHorizontalScroll className="flex items-center gap-2 py-0.5">
                <span className="font-ui text-[11px] text-[#261B1D]/55 whitespace-nowrap">
                  Popular:
                </span>
                {QUICK_SEARCH_TERMS.map((term) => (
                  <TactileButton
                    key={term}
                    type="button"
                    tapScale={0.94}
                    rippleTone="rose"
                    onClick={() => setQuery(term)}
                    className="px-2.5 py-1 rounded-lg bg-[#FFFFFF] border border-[#E8D7C9] hover:border-[#C58D98] hover:bg-[#EBC9CD]/25 font-ui text-[11px] text-[#261B1D] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    {term}
                  </TactileButton>
                ))}
              </DraggableHorizontalScroll>

              {onOpenCaptionMatcher && (
                <TactileButton
                  type="button"
                  rippleTone="light"
                  onClick={() => {
                    onClose();
                    onOpenCaptionMatcher(query);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Wand2 className="w-3 h-3" />
                  <span>Match Caption</span>
                </TactileButton>
              )}
            </div>

            {/* Results */}
            <div className="p-5 sm:p-6 max-h-[66vh] overflow-y-auto space-y-6">
              {matchingCategories.length > 0 && (
                <div>
                  <p className="font-ui text-[11px] font-semibold tracking-wider uppercase text-[#572632]/75 mb-3">
                    Master Categories
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {matchingCategories.map((cat) => (
                      <TactileButton
                        key={cat.id}
                        type="button"
                        tapScale={0.97}
                        rippleTone="rose"
                        onClick={() => {
                          onSelectCategory(cat.id);
                          onClose();
                        }}
                        className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#FFFFFF] border border-[#E8D7C9] hover:border-[#C58D98] text-left group cursor-pointer transition-colors"
                      >
                        <EditorialPhoto
                          src={cat.coverImage}
                          alt={cat.title}
                          className="w-11 h-11 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-sm text-[#261B1D] truncate">
                            {cat.title}
                          </p>
                          <p className="font-body text-[11px] text-[#261B1D]/60 truncate">
                            {cat.subtitle}
                          </p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#572632] opacity-60 group-hover:translate-x-0.5 transition-transform shrink-0" />
                      </TactileButton>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="font-ui text-[11px] font-semibold tracking-wider uppercase text-[#572632]/75">
                    {trimmed ? 'Matching Frames' : 'Featured Frames'}
                  </p>
                  <span className="font-ui text-[11px] text-[#261B1D]/50 tabular-nums">
                    {trimmed
                      ? `${allMatchingFrames.length} matches${
                          allMatchingFrames.length > 12 ? ' (top 12 shown)' : ''
                        }`
                      : `${DISCOVER_FRAME_TEMPLATES.length} total`}
                  </span>
                </div>

                {matchingFrames.length === 0 ? (
                  <div className="rounded-2xl bg-[#FFFFFF] border border-[#E8D7C9] p-8 text-center">
                    <Camera className="w-5 h-5 text-[#C58D98] mx-auto mb-2" />
                    <p className="font-display text-lg text-[#261B1D]">
                      No frames matched “{query}”
                    </p>
                    <p className="font-body text-xs text-[#261B1D]/60 mt-1 mb-4">
                      Try “Newspaper”, “Retro OS”, “Saree”, “Memory Wall”, or match by feeling caption.
                    </p>
                    {onOpenCaptionMatcher && (
                      <TactileButton
                        type="button"
                        rippleTone="light"
                        onClick={() => {
                          onClose();
                          onOpenCaptionMatcher(query);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer"
                      >
                        <Wand2 className="w-3.5 h-3.5" />
                        <span>Find a frame for “{query}”</span>
                      </TactileButton>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {matchingFrames.map((tpl) => (
                      <TactileButton
                        key={tpl.id}
                        type="button"
                        tapScale={0.96}
                        rippleTone="rose"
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
                          {tpl.categories[0]} · {tpl.subMood}
                        </p>
                        <p className="font-display text-sm text-[#261B1D] truncate mt-0.5">
                          {tpl.name}
                        </p>
                      </TactileButton>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
