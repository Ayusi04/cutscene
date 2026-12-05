import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause } from 'lucide-react';
import { EditorialPhoto } from './EditorialArtwork';
import { TACTILE_SPRING, TactileButton } from './InteractiveMotion';

export interface MarqueeCategoryItem {
  id: string;
  label: string;
  subtitle: string;
  image: string;
  tintBg: string;
}

interface HorizontalCategoryMarqueeProps<T extends MarqueeCategoryItem> {
  items: T[];
  selectedId?: string | null;
  onSelect: (item: T) => void;
}

export function HorizontalCategoryMarquee<T extends MarqueeCategoryItem>({
  items,
  selectedId = null,
  onSelect,
}: HorizontalCategoryMarqueeProps<T>) {
  const prefersReduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);

  const isHoveringRef = useRef(false);
  const isInteractingRef = useRef(false);
  const resumeTimerRef = useRef<number | null>(null);
  const floatScrollRef = useRef(0);

  const dragRef = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    hasDragged: false,
  });

  const [isPausedVisual, setIsPausedVisual] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const pauseTemporarily = useCallback((ms = 1100) => {
    isInteractingRef.current = true;
    setIsPausedVisual(true);
    if (resumeTimerRef.current) {
      window.clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = window.setTimeout(() => {
      isInteractingRef.current = false;
      if (!isHoveringRef.current) {
        setIsPausedVisual(false);
      }
    }, ms);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || prefersReduced || items.length === 0) return;

    floatScrollRef.current = el.scrollLeft;
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(now - lastTime, 48);
      lastTime = now;

      if (!isHoveringRef.current && !isInteractingRef.current && el) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          // Gentle ~30px/sec drift regardless of refresh rate
          floatScrollRef.current += (dt / 1000) * 32;
          if (floatScrollRef.current >= halfWidth) {
            floatScrollRef.current -= halfWidth;
          }
          el.scrollLeft = floatScrollRef.current;
        }
      } else if (el) {
        floatScrollRef.current = el.scrollLeft;
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (resumeTimerRef.current) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, [prefersReduced, items.length]);

  const handleMouseEnter = () => {
    isHoveringRef.current = true;
    setIsPausedVisual(true);
  };

  const handleMouseLeave = () => {
    isHoveringRef.current = false;
    dragRef.current.isDown = false;
    if (!isInteractingRef.current) {
      setIsPausedVisual(false);
    }
    if (isDragging) {
      setIsDragging(false);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') {
      // Touch swipe uses native momentum scroll; pause auto-scroll gently
      pauseTemporarily(1400);
      return;
    }
    if (e.button !== 0 || !trackRef.current) return;
    dragRef.current = {
      isDown: true,
      startX: e.clientX,
      scrollLeft: trackRef.current.scrollLeft,
      hasDragged: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragRef.current;
    if (!state.isDown || e.pointerType !== 'mouse' || !trackRef.current) return;

    const delta = e.clientX - state.startX;
    if (Math.abs(delta) > 6) {
      if (!state.hasDragged) {
        state.hasDragged = true;
        setIsDragging(true);
      }
      const next = state.scrollLeft - delta;
      trackRef.current.scrollLeft = next;
      floatScrollRef.current = next;
      pauseTemporarily(1000);
    }
  };

  const endMouseDrag = () => {
    dragRef.current.isDown = false;
    if (isDragging) {
      window.setTimeout(() => {
        dragRef.current.hasDragged = false;
        setIsDragging(false);
      }, 40);
    } else {
      dragRef.current.hasDragged = false;
    }
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragRef.current.hasDragged) {
      e.preventDefault();
      e.stopPropagation();
      dragRef.current.hasDragged = false;
    }
  };

  const handleManualNudge = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    pauseTemporarily(1600);
    const halfWidth = el.scrollWidth / 2;
    const target = el.scrollLeft + direction * 280;
    if (halfWidth > 0 && target < 0) {
      el.scrollLeft += halfWidth;
    } else if (halfWidth > 0 && target >= halfWidth) {
      el.scrollLeft -= halfWidth;
    }
    el.scrollBy({ left: direction * 280, behavior: 'smooth' });
  };

  // Seamless 2x list for continuous marquee when motion is enabled
  const renderedItems = prefersReduced ? items : [...items, ...items];

  return (
    <div
      className="relative group/marquee"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Subtle edge gradients so horizontal slide blends softly */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute inset-y-0 left-0 w-10 z-10 bg-gradient-to-r from-[#F6F0EE] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 w-10 z-10 bg-gradient-to-l from-[#F6F0EE] to-transparent"
      />

      {/* Manual swipe/scroll controls + subtle hover pause hint */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="inline-flex items-center gap-2 font-ui text-[11px] text-[#6C586E]">
          {isPausedVisual && !prefersReduced ? (
            <span className="inline-flex items-center gap-1 text-[#4E2D58] font-medium">
              <Pause className="w-3 h-3" />
              <span>Paused — swipe or select a category</span>
            </span>
          ) : (
            <span>Hover to pause · swipe or scroll anytime</span>
          )}
        </div>

        <div className="hidden sm:inline-flex items-center gap-1.5">
          <TactileButton
            type="button"
            tapScale={0.9}
            rippleTone="rose"
            onClick={() => handleManualNudge(-1)}
            aria-label="Scroll categories left"
            className="w-8 h-8 rounded-xl bg-[#FFFDFA] border border-[#E4D7DD] hover:border-[#4E2D58] text-[#4E2D58] flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </TactileButton>
          <TactileButton
            type="button"
            tapScale={0.9}
            rippleTone="rose"
            onClick={() => handleManualNudge(1)}
            aria-label="Scroll categories right"
            className="w-8 h-8 rounded-xl bg-[#FFFDFA] border border-[#E4D7DD] hover:border-[#4E2D58] text-[#4E2D58] flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </TactileButton>
        </div>
      </div>

      {/* Continuous Scrollable Track */}
      <div
        ref={trackRef}
        role="region"
        aria-label="Frame categories horizontal carousel"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endMouseDrag}
        onPointerCancel={endMouseDrag}
        onWheel={() => pauseTemporarily(1100)}
        onScroll={() => {
          if (trackRef.current && (isHoveringRef.current || isInteractingRef.current)) {
            floatScrollRef.current = trackRef.current.scrollLeft;
          }
        }}
        onClickCapture={handleClickCapture}
        className={`flex items-stretch gap-3.5 sm:gap-4 overflow-x-auto no-scrollbar touch-pan-x overscroll-x-contain py-2 px-1 select-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab sm:cursor-pointer'
        }`}
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {renderedItems.map((cat, idx) => {
          const isSelected = selectedId === cat.id;
          const isDuplicate = !prefersReduced && idx >= items.length;
          return (
            <motion.div
              key={`${cat.id}-${idx}`}
              aria-hidden={isDuplicate ? true : undefined}
              whileHover={prefersReduced ? undefined : { y: -4, transition: TACTILE_SPRING }}
              className="w-[168px] sm:w-[205px] shrink-0"
            >
              <TactileButton
                type="button"
                tabIndex={isDuplicate ? -1 : 0}
                tapScale={0.96}
                rippleTone="lavender"
                onClick={() => onSelect(cat)}
                className={`w-full h-full rounded-2xl p-2.5 text-left transition-all duration-300 cursor-pointer group border ${
                  isSelected
                    ? 'bg-[#FFFDFA] border-[#4E2D58] ring-2 ring-[#B87386]/45 shadow-[0_12px_30px_rgba(78,45,88,0.18)]'
                    : 'bg-[#FFFDFA] border-[#E4D7DD] hover:border-[#B87386] shadow-[0_4px_16px_rgba(43,29,48,0.045)] hover:shadow-[0_14px_30px_rgba(78,45,88,0.13)]'
                }`}
              >
                <div
                  className="aspect-[4/3] rounded-xl overflow-hidden mb-2.5 relative"
                  style={{ backgroundColor: cat.tintBg }}
                >
                  <EditorialPhoto
                    src={cat.image}
                    alt={cat.label}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  {isSelected && (
                    <motion.span
                      layoutId="marquee-selected-dot"
                      className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-[#4E2D58]/94 text-[#FAF6F2] font-ui text-[9px] font-semibold tracking-wider uppercase"
                    >
                      Active
                    </motion.span>
                  )}
                </div>
                <div className="px-1 pb-0.5">
                  <p className="font-display text-base text-[#2B1D30] group-hover:text-[#4E2D58] transition-colors truncate">
                    {cat.label}
                  </p>
                  <p className="font-body text-[11px] text-[#6C586E] truncate mt-0.5">
                    {cat.subtitle}
                  </p>
                </div>
              </TactileButton>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
