import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import {
  DiscoverFrameTemplate,
  FrameCategoryId,
  FrameCategoryMeta,
} from '../types/cutscene';
import { DiscoverFrameCard } from './DiscoverFrameCard';
import { TactileButton } from './InteractiveMotion';

interface CategoryFramesSectionProps {
  categoryMeta: FrameCategoryMeta;
  frames: DiscoverFrameTemplate[];
  initialCount?: number;
  favouriteIds: string[];
  selectedFrameId?: string | null;
  onPreviewFrame: (template: DiscoverFrameTemplate) => void;
  onUseFrame: (template: DiscoverFrameTemplate) => void;
  onToggleFavourite: (id: string) => void;
  onFindSimilar: (template: DiscoverFrameTemplate) => void;
  onSelectCategoryHeading?: (categoryId: FrameCategoryId) => void;
}

export const CategoryFramesSection: React.FC<CategoryFramesSectionProps> = ({
  categoryMeta,
  frames,
  initialCount = 8,
  favouriteIds,
  selectedFrameId = null,
  onPreviewFrame,
  onUseFrame,
  onToggleFavourite,
  onFindSimilar,
  onSelectCategoryHeading,
}) => {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const expandTimerRef = useRef<number | null>(null);

  const [expanded, setExpanded] = useState(false);
  const [isExpanding, setIsExpanding] = useState(false);

  if (frames.length === 0) return null;

  const hasExtra = frames.length > initialCount;
  const visibleFrames = expanded ? frames : frames.slice(0, initialCount);
  const remainingCount = frames.length - initialCount;

  const handleToggleExpand = () => {
    if (expanded) {
      setExpanded(false);
      setIsExpanding(false);
      const top = sectionRef.current?.getBoundingClientRect().top ?? 0;
      if (top < -60) {
        sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    if (prefersReduced) {
      setExpanded(true);
      return;
    }

    setIsExpanding(true);
    if (expandTimerRef.current) {
      window.clearTimeout(expandTimerRef.current);
    }
    expandTimerRef.current = window.setTimeout(() => {
      setIsExpanding(false);
      setExpanded(true);
    }, 150);
  };

  return (
    <section
      ref={sectionRef}
      aria-label={`${categoryMeta.title} frames`}
      className="py-8 sm:py-10 border-t border-[#DDD5C7]/85 first:border-t-0 first:pt-2 scroll-mt-24"
    >
      {/* Animated Category Heading */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5 overflow-x-clip">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, x: -26, y: 8 }}
          whileInView={prefersReduced ? undefined : { opacity: 1, x: 0, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.46, ease: [0.16, 1, 0.3, 1] }}
          className="min-w-0"
        >
          <div className="flex items-center gap-2.5 flex-wrap">
            <span
              aria-hidden="true"
              className="w-3 h-3 rounded-full border border-[#302C2A]/20 shrink-0"
              style={{ backgroundColor: categoryMeta.surfaceHex }}
            />
            <h3 className="font-display text-2xl sm:text-[1.75rem] text-[#302C2A] leading-tight">
              {categoryMeta.title}
            </h3>
            <span className="px-2.5 py-0.5 rounded-lg bg-[#EFE9DC]/85 border border-[#DDD5C7] font-ui text-[11px] font-medium text-[#6C635E] tabular-nums">
              {frames.length} {frames.length === 1 ? 'frame' : 'frames'}
            </span>
          </div>
          <p className="font-body text-xs sm:text-sm text-[#6C635E] mt-1 max-w-2xl">
            {categoryMeta.subtitle}
          </p>
        </motion.div>

        {onSelectCategoryHeading && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: 22 }}
            whileInView={prefersReduced ? undefined : { opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.44, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          >
            <TactileButton
              type="button"
              tapScale={0.96}
              rippleTone="sage"
              onClick={() => onSelectCategoryHeading(categoryMeta.id)}
              className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl bg-[#FFFEFA] border border-[#DDD5C7] hover:border-[#4A5F5C] font-ui text-[11px] font-semibold text-[#4A5F5C] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              <span>Focus Collection</span>
              <ArrowRight className="w-3 h-3" />
            </TactileButton>
          </motion.div>
        )}
      </div>

      {/* Responsive Aligned Frame Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 items-stretch">
        <AnimatePresence initial={false}>
          {visibleFrames.map((tpl, idx) => {
            const isExtraItem = idx >= initialCount;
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
                    ? Math.min((idx - initialCount) * 0.035, 0.28)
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
                  onFindSimilar={onFindSimilar}
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Brief Subtle Loading Shimmer While Expanding */}
      <AnimatePresence>
        {isExpanding && !prefersReduced && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 mt-4 sm:mt-5"
          >
            {Array.from({ length: Math.min(4, remainingCount) }).map((_, i) => (
              <div
                key={i}
                aria-hidden="true"
                className="aspect-[4/5] rounded-2xl border border-[#DDD5C7]/80 bg-gradient-to-br from-[#F3EFE6] via-[#FFFEFA] to-[#EFE9DC] animate-pulse"
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* View More / Show Less Toggle Button */}
      {hasExtra && (
        <div className="mt-6 flex flex-col items-center gap-2">
          <TactileButton
            type="button"
            tapScale={0.96}
            hoverScale={1.02}
            rippleTone="sage"
            disabled={isExpanding}
            onClick={handleToggleExpand}
            aria-expanded={expanded}
            className="px-6 py-2.5 rounded-xl bg-[#FFFEFA] border border-[#DDD5C7] hover:border-[#4A5F5C] hover:bg-[#EFE9DC]/45 font-ui text-xs font-semibold text-[#4A5F5C] inline-flex items-center gap-2 cursor-pointer transition-colors shadow-[0_3px_12px_rgba(48,44,42,0.04)] disabled:opacity-70"
          >
            {isExpanding ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Loading Frames...</span>
              </>
            ) : expanded ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show Less</span>
              </>
            ) : (
              <>
                <span>View More ({remainingCount} more)</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </>
            )}
          </TactileButton>

          <p className="font-ui text-[11px] text-[#6C635E] tabular-nums">
            Showing {visibleFrames.length} of {frames.length} frames
          </p>
        </div>
      )}
    </section>
  );
};
