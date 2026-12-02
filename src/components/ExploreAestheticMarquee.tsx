import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import {
  AestheticMarqueeItem,
  MARQUEE_ROW_ONE,
  MARQUEE_ROW_THREE,
  MARQUEE_ROW_TWO,
} from '../data/aestheticMarquee';
import { EditorialPhoto } from './EditorialArtwork';

interface ExploreAestheticMarqueeProps {
  onSelectAesthetic: (item: AestheticMarqueeItem) => void;
}

export const ExploreAestheticMarquee: React.FC<ExploreAestheticMarqueeProps> = ({
  onSelectAesthetic,
}) => {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(Boolean(entries[0]?.isIntersecting));
      },
      { rootMargin: '120px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="explore-aesthetic"
      ref={sectionRef}
      className="relative py-14 sm:py-20 overflow-x-clip border-t border-[#E8D7C9]/80"
    >
      {/* Editorial Section Heading */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <motion.div
          initial={prefersReduced ? undefined : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="font-decorative italic text-lg sm:text-xl text-[#572632] mb-1">
            20 Curated Worlds · Continuous Filmstrip
          </p>
          <h2 className="font-display text-3xl sm:text-5xl text-[#261B1D] tracking-tight [text-wrap:balance]">
            Explore your aesthetic
          </h2>
        </motion.div>

        <motion.p
          initial={prefersReduced ? undefined : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="font-body text-sm sm:text-base text-[#261B1D]/70 max-w-sm"
        >
          Find the frame that feels like you. Hover to pause, swipe to browse, or tap any aesthetic to open its collection.
        </motion.p>
      </div>

      {/* Three Opposing Seamless Horizontal Filmstrips */}
      <div className="space-y-4 sm:space-y-5">
        <MarqueeFilmstripRow
          items={MARQUEE_ROW_ONE}
          direction="rtl"
          speedPxPerSec={38}
          isSectionVisible={isVisible}
          prefersReduced={Boolean(prefersReduced)}
          onSelect={onSelectAesthetic}
          cardVariant="tall"
        />

        <MarqueeFilmstripRow
          items={MARQUEE_ROW_TWO}
          direction="ltr"
          speedPxPerSec={29}
          isSectionVisible={isVisible}
          prefersReduced={Boolean(prefersReduced)}
          onSelect={onSelectAesthetic}
          cardVariant="wide"
        />

        <MarqueeFilmstripRow
          items={MARQUEE_ROW_THREE}
          direction="rtl"
          speedPxPerSec={43}
          isSectionVisible={isVisible}
          prefersReduced={Boolean(prefersReduced)}
          onSelect={onSelectAesthetic}
          cardVariant="portrait"
        />
      </div>
    </section>
  );
};

interface MarqueeFilmstripRowProps {
  items: AestheticMarqueeItem[];
  direction: 'rtl' | 'ltr';
  speedPxPerSec: number;
  isSectionVisible: boolean;
  prefersReduced: boolean;
  onSelect: (item: AestheticMarqueeItem) => void;
  cardVariant: 'tall' | 'wide' | 'portrait';
}

const MarqueeFilmstripRow: React.FC<MarqueeFilmstripRowProps> = ({
  items,
  direction,
  speedPxPerSec,
  isSectionVisible,
  prefersReduced,
  onSelect,
  cardVariant,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef<number>(0);
  const halfWidthRef = useRef<number>(0);
  const isHoveredRef = useRef<boolean>(false);
  const isTouchingRef = useRef<boolean>(false);
  const resumeTimerRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number>(0);
  const touchLastXRef = useRef<number>(0);
  const touchMovedDistRef = useRef<number>(0);

  // Measure single-set width (half of duplicated track)
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const measure = () => {
      const half = el.scrollWidth / 2;
      if (half > 0) {
        halfWidthRef.current = half;
        // Initialize LTR row mid-track so left-to-right has seamless content immediately
        if (direction === 'ltr' && offsetRef.current === 0) {
          offsetRef.current = -half;
          el.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
        }
      }
    };

    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [direction, items.length]);

  // Sub-pixel GPU requestAnimationFrame loop (pauses off-screen, on hover, or while swiping)
  useEffect(() => {
    if (prefersReduced || !isSectionVisible) return;
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const el = trackRef.current;
      const half = halfWidthRef.current;
      if (el && half > 0 && !isHoveredRef.current && !isTouchingRef.current) {
        const delta = speedPxPerSec * dt * (direction === 'rtl' ? -1 : 1);
        let next = offsetRef.current + delta;
        if (next <= -half) next += half;
        if (next > 0) next -= half;
        offsetRef.current = next;
        el.style.transform = `translate3d(${next.toFixed(2)}px, 0, 0)`;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [direction, speedPxPerSec, isSectionVisible, prefersReduced]);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, []);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
    isTouchingRef.current = true;
    const x = e.touches[0]?.clientX ?? 0;
    touchStartXRef.current = x;
    touchLastXRef.current = x;
    touchMovedDistRef.current = 0;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const x = e.touches[0]?.clientX ?? touchLastXRef.current;
    const dx = x - touchLastXRef.current;
    touchLastXRef.current = x;
    touchMovedDistRef.current += Math.abs(dx);

    const el = trackRef.current;
    const half = halfWidthRef.current;
    if (el && half > 0) {
      let next = offsetRef.current + dx;
      if (next <= -half) next += half;
      if (next > 0) next -= half;
      offsetRef.current = next;
      el.style.transform = `translate3d(${next.toFixed(2)}px, 0, 0)`;
    }
  };

  const handleTouchEnd = () => {
    resumeTimerRef.current = window.setTimeout(() => {
      isTouchingRef.current = false;
    }, 900);
  };

  const cardSizeClass =
    cardVariant === 'tall'
      ? 'w-[228px] sm:w-[264px] lg:w-[292px] h-[270px] sm:h-[310px]'
      : cardVariant === 'wide'
      ? 'w-[258px] sm:w-[300px] lg:w-[336px] h-[220px] sm:h-[250px]'
      : 'w-[238px] sm:w-[276px] lg:w-[304px] h-[252px] sm:h-[288px]';

  const duplicated = [...items, ...items];

  return (
    <div
      className="relative w-full overflow-hidden touch-pan-y select-none"
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Soft ivory edge masks so filmstrip fades organically at screen edges */}
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute inset-y-0 left-0 w-16 lg:w-24 z-10 bg-gradient-to-r from-[#FAF4F0] to-transparent"
      />
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-16 lg:w-24 z-10 bg-gradient-to-l from-[#FAF4F0] to-transparent"
      />

      <div
        ref={trackRef}
        className={`flex items-stretch gap-3.5 sm:gap-5 w-max will-change-transform px-2 ${
          prefersReduced ? 'overflow-x-auto no-scrollbar max-w-full' : ''
        }`}
      >
        {duplicated.map((item, idx) => {
          const isDuplicate = idx >= items.length;
          return (
            <button
              key={`${item.id}-${idx}`}
              type="button"
              aria-hidden={isDuplicate ? true : undefined}
              tabIndex={isDuplicate ? -1 : 0}
              onClick={() => {
                if (touchMovedDistRef.current > 10) return;
                onSelect(item);
              }}
              className={`group relative shrink-0 ${cardSizeClass} rounded-2xl sm:rounded-3xl overflow-hidden border border-[#E8D7C9]/90 bg-[#FFFFFF] text-left shadow-[0_10px_28px_rgba(38,27,29,0.06)] hover:shadow-[0_20px_46px_rgba(87,38,50,0.16)] transition-all duration-300 hover:-translate-y-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#572632]`}
            >
              <EditorialPhoto
                src={item.image}
                alt={item.name}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
              />

              {/* Subtle Editorial Frame Hairline */}
              <div
                aria-hidden="true"
                className="absolute inset-2.5 rounded-xl sm:rounded-2xl border border-[#FAF4F0]/28 pointer-events-none transition-colors duration-300 group-hover:border-[#FAF4F0]/55"
              />

              {/* Editorial Contrast Scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E1416]/88 via-[#1E1416]/32 to-transparent p-4 sm:p-5 flex flex-col justify-between text-[#FAF4F0]">
                <div className="flex items-center justify-between">
                  <span className="font-ui text-[11px] tracking-[0.16em] text-[#FAF4F0]/80 tabular-nums">
                    {item.editorialCode}
                  </span>
                  <span className="w-7 h-7 rounded-full bg-[#FAF4F0]/18 backdrop-blur-md border border-[#FAF4F0]/30 flex items-center justify-center opacity-80 group-hover:opacity-100 group-hover:bg-[#FAF4F0] group-hover:text-[#572632] transition-all">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-xl sm:text-2xl leading-tight tracking-tight text-[#FAF4F0]">
                    {item.name}
                  </h3>
                  <p className="font-body text-[11px] sm:text-xs text-[#FAF4F0]/80 mt-1 line-clamp-1">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
