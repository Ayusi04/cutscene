import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Bookmark,
  Check,
  Copy,
  Dice5,
  Loader2,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { DISCOVER_FRAME_TEMPLATES } from '../data/discoverFrames';
import {
  CaptionMatchResult,
  TRENDING_CAPTIONS,
  getRandomFeelingCaption,
  matchCaptionToFrames,
} from '../data/captionLibrary';
import { analyzeCaptionForFrames } from '../services/sceneApi';
import { DiscoverFrameTemplate, SavedCaptionItem } from '../types/cutscene';
import { FrameTemplateBlueprint } from './FrameTemplateBlueprint';
import {
  DraggableHorizontalScroll,
  SLIDE_INDICATOR_SPRING,
  TactileButton,
} from './InteractiveMotion';

interface CaptionMatcherModalProps {
  isOpen: boolean;
  initialCaption?: string;
  savedCaptions: SavedCaptionItem[];
  onClose: () => void;
  onPreviewFrame: (template: DiscoverFrameTemplate) => void;
  onUseFrame: (template: DiscoverFrameTemplate) => void;
  onToggleSaveCaption: (text: string, theme?: string) => void;
}

const PHOTO_COUNT_OPTIONS: {
  id: 'any' | '1' | '2-3' | '4+';
  label: string;
}[] = [
  { id: 'any', label: 'Any Photos' },
  { id: '1', label: '1 Photo' },
  { id: '2-3', label: '2–3 Photos' },
  { id: '4+', label: '4+ Photos' },
];

export const CaptionMatcherModal: React.FC<CaptionMatcherModalProps> = ({
  isOpen,
  initialCaption = '',
  savedCaptions,
  onClose,
  onPreviewFrame,
  onUseFrame,
  onToggleSaveCaption,
}) => {
  const prefersReduced = useReducedMotion();
  const [captionInput, setCaptionInput] = useState(
    initialCaption || 'Wish I could pause this moment'
  );
  const [photoFilter, setPhotoFilter] = useState<'any' | '1' | '2-3' | '4+'>('any');
  const [isMatching, setIsMatching] = useState(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [result, setResult] = useState<CaptionMatchResult>(() =>
    matchCaptionToFrames(
      initialCaption || 'Wish I could pause this moment',
      DISCOVER_FRAME_TEMPLATES,
      'any'
    )
  );

  useEffect(() => {
    if (!isOpen) return;
    if (initialCaption) {
      setCaptionInput(initialCaption);
      setResult(
        matchCaptionToFrames(initialCaption, DISCOVER_FRAME_TEMPLATES, photoFilter)
      );
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, initialCaption, onClose, photoFilter]);

  const runCaptionMatch = async (
    query: string,
    countOpt: 'any' | '1' | '2-3' | '4+' = photoFilter
  ) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setIsMatching(true);
    try {
      const matched = await analyzeCaptionForFrames(
        trimmed,
        DISCOVER_FRAME_TEMPLATES,
        countOpt
      );
      setResult(matched);
    } finally {
      setIsMatching(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCaptionMatch(captionInput, photoFilter);
  };

  const handleRandomCaption = () => {
    const random = getRandomFeelingCaption();
    setCaptionInput(random.text);
    runCaptionMatch(random.text, photoFilter);
  };

  const savedSet = new Set(savedCaptions.map((c) => c.text.toLowerCase()));

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#302C2A]/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
        >
          <motion.div
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 18, scale: 0.94, filter: 'blur(10px)' }
            }
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.95, filter: 'blur(8px)' }
            }
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-[#F8F6F0] text-[#302C2A] rounded-3xl border border-[#DDD5C7] shadow-[0_28px_80px_rgba(48,44,42,0.26)]"
          >
            {/* Header */}
            <div className="p-5 sm:p-7 bg-[#FFFEFA] border-b border-[#DDD5C7] space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-decorative italic text-lg text-[#5D4F63]">
                    Smart Caption-to-Frame Discovery
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl text-[#302C2A] text-balance">
                    Find a frame for my caption
                  </h2>
                </div>
                <TactileButton
                  type="button"
                  tapScale={0.88}
                  rippleTone="dark"
                  onClick={onClose}
                  aria-label="Close caption matcher"
                  className="w-9 h-9 rounded-full bg-[#F8F6F0] border border-[#DDD5C7] hover:bg-[#EFE9DC] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </TactileButton>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Wand2 className="w-4 h-4 text-[#4A5F5C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={captionInput}
                    onChange={(e) => setCaptionInput(e.target.value)}
                    placeholder="Type a caption or feeling (e.g. 'Some memories stay forever' or 'saree sunset')..."
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#F8F6F0] border border-[#DDD5C7] font-body text-sm text-[#302C2A] placeholder:text-[#6C635E]/65 focus:outline-none focus:ring-2 focus:ring-[#4A5F5C]/25"
                  />
                </div>
                <TactileButton
                  type="submit"
                  rippleTone="light"
                  disabled={isMatching || !captionInput.trim()}
                  className="h-11 px-5 rounded-xl bg-[#4A5F5C] hover:bg-[#3A4D4A] text-[#FAF8F4] font-ui text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0 whitespace-nowrap"
                >
                  {isMatching ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>{isMatching ? 'Matching...' : 'Find Frames'}</span>
                </TactileButton>
                <TactileButton
                  type="button"
                  rippleTone="lavender"
                  onClick={handleRandomCaption}
                  className="h-11 px-4 rounded-xl bg-[#E7DFE9]/80 hover:bg-[#E7DFE9] text-[#5D4F63] font-ui text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Dice5 className="w-4 h-4" />
                  <span>Random Caption</span>
                </TactileButton>
              </form>

              {/* Photo Count Selector + Trending Captions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-ui text-[11px] text-[#6C635E] mr-1">
                    Photos:
                  </span>
                  {PHOTO_COUNT_OPTIONS.map((opt) => {
                    const active = photoFilter === opt.id;
                    return (
                      <TactileButton
                        key={opt.id}
                        type="button"
                        tapScale={0.94}
                        rippleTone={active ? 'light' : 'sage'}
                        onClick={() => {
                          setPhotoFilter(opt.id);
                          runCaptionMatch(captionInput, opt.id);
                        }}
                        className={`relative px-2.5 py-1 rounded-lg font-ui text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                          active
                            ? 'text-[#FAF8F4]'
                            : 'bg-[#F8F6F0] border border-[#DDD5C7] text-[#302C2A]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="caption-matcher-photo-pill"
                            transition={SLIDE_INDICATOR_SPRING}
                            className="absolute inset-0 rounded-lg bg-[#4A5F5C]"
                          />
                        )}
                        <span className="relative z-[1]">{opt.label}</span>
                      </TactileButton>
                    );
                  })}
                </div>

                <DraggableHorizontalScroll className="flex items-center gap-1.5 max-w-full py-0.5">
                  <span className="font-ui text-[11px] text-[#5D4F63] whitespace-nowrap">
                    Try:
                  </span>
                  {TRENDING_CAPTIONS.slice(0, 5).map((cap) => (
                    <TactileButton
                      key={cap}
                      type="button"
                      tapScale={0.95}
                      rippleTone="sage"
                      onClick={() => {
                        setCaptionInput(cap);
                        runCaptionMatch(cap, photoFilter);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#FFFEFA] border border-[#DDD5C7] hover:border-[#4A5F5C]/50 font-decorative italic text-xs text-[#302C2A] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      “{cap}”
                    </TactileButton>
                  ))}
                </DraggableHorizontalScroll>
              </div>
            </div>

            {/* Results Body */}
            <div className="p-5 sm:p-7 space-y-6">
              {/* Detected Mood & Categories Summary */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DDD5C7]">
                <div>
                  <p className="font-ui text-[11px] uppercase tracking-wider text-[#5D4F63] font-semibold">
                    {result.detectedFeeling} · {result.matchedMood}
                  </p>
                  <p className="font-body text-xs text-[#6C635E] mt-0.5">
                    Recommended categories: {result.recommendedCategories.join(' · ')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onToggleSaveCaption(captionInput, result.detectedFeeling)
                  }
                  className={`px-3 py-1.5 rounded-xl border font-ui text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    savedSet.has(captionInput.trim().toLowerCase())
                      ? 'bg-[#E7DFE9] border-[#5D4F63]/50 text-[#5D4F63]'
                      : 'bg-[#FFFEFA] border-[#DDD5C7] text-[#302C2A]'
                  }`}
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${
                      savedSet.has(captionInput.trim().toLowerCase())
                        ? 'fill-[#5D4F63]'
                        : ''
                    }`}
                  />
                  <span>
                    {savedSet.has(captionInput.trim().toLowerCase())
                      ? 'Caption Saved'
                      : 'Save Caption'}
                  </span>
                </button>
              </div>

              {/* Matching Frames Grid */}
              <div>
                <h3 className="font-display text-xl text-[#302C2A] mb-3">
                  Recommended Frames ({result.frames.length})
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-4">
                  {result.frames.map((tpl) => (
                    <div
                      key={tpl.id}
                      className="bg-[#FFFEFA] rounded-2xl border border-[#DDD5C7] p-3 flex flex-col justify-between gap-3 shadow-xs hover:shadow-md transition-shadow"
                    >
                      <TactileButton
                        type="button"
                        tapScale={0.965}
                        rippleTone="sage"
                        onClick={() => {
                          onPreviewFrame(tpl);
                          onClose();
                        }}
                        className="w-full rounded-xl overflow-hidden cursor-pointer block"
                      >
                        <FrameTemplateBlueprint
                          template={tpl}
                          compact={true}
                          showSlotHints={false}
                        />
                      </TactileButton>

                      <div>
                        <p className="font-ui text-[10px] text-[#5D4F63] truncate">
                          {tpl.categories[0]} · {tpl.photoSlotsCount}{' '}
                          {tpl.photoSlotsCount === 1 ? 'photo' : 'photos'}
                        </p>
                        <p className="font-display text-sm text-[#302C2A] truncate mt-0.5">
                          {tpl.name}
                        </p>
                        <TactileButton
                          type="button"
                          rippleTone="light"
                          onClick={() => {
                            onUseFrame(tpl);
                            onClose();
                          }}
                          className="mt-2.5 w-full py-2 rounded-xl bg-[#4A5F5C] hover:bg-[#3A4D4A] text-[#FAF8F4] font-ui text-xs font-semibold cursor-pointer"
                        >
                          Select Frame
                        </TactileButton>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Alternative Caption Suggestions */}
              {result.alternativeCaptions.length > 0 && (
                <div className="pt-4 border-t border-[#DDD5C7]">
                  <p className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[#5D4F63] mb-2.5">
                    Similar Captions You Might Love
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {result.alternativeCaptions.map((alt) => {
                      const copied = copiedText === alt;
                      return (
                        <div
                          key={alt}
                          className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-xl bg-[#FFFEFA] border border-[#DDD5C7]"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setCaptionInput(alt);
                              runCaptionMatch(alt, photoFilter);
                            }}
                            className="font-decorative italic text-sm text-[#302C2A] hover:text-[#4A5F5C] cursor-pointer"
                          >
                            “{alt}”
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(alt);
                              setCopiedText(alt);
                              setTimeout(() => setCopiedText(null), 1400);
                            }}
                            aria-label="Copy caption"
                            className="p-1 rounded-lg hover:bg-[#F8F6F0] text-[#4A5F5C] cursor-pointer"
                          >
                            {copied ? (
                              <Check className="w-3 h-3" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      );
                    })}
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
