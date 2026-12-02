import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ArrowRight, Flame, Heart, Sparkles } from 'lucide-react';
import { DISCOVER_FRAME_TEMPLATES, SCENE_IMAGES } from '../data/discoverFrames';
import { DiscoverFrameTemplate } from '../types/cutscene';
import { FrameTemplateBlueprint } from './FrameTemplateBlueprint';
import { EditorialPhoto } from './EditorialArtwork';

interface EditorialSectionActions {
  favouriteIds: string[];
  onToggleFavourite: (id: string) => void;
  onPreviewFrame: (template: DiscoverFrameTemplate) => void;
  onUseFrame: (template: DiscoverFrameTemplate) => void;
}

/* ============================================================================
 * 1. FEATURED FRAMES — Asymmetrical Editorial Magazine Spread
 * ============================================================================ */
export const FeaturedFramesSection: React.FC<
  EditorialSectionActions & { onExploreAll: () => void }
> = ({ favouriteIds, onToggleFavourite, onPreviewFrame, onUseFrame, onExploreAll }) => {
  const prefersReduced = useReducedMotion();

  const featured = useMemo(() => {
    const preferredIds = [
      'df-soft-aesthetic-coquette-silk-arch',
      'df-ethnic-indian-aesthetic-marigold-saree-heirloom-plate',
      'df-vintage-retro-retro-computer-win98',
      'df-editorial-creative-vogue-sunday-issue',
    ];
    const picked = preferredIds
      .map((id) => DISCOVER_FRAME_TEMPLATES.find((t) => t.id === id))
      .filter((t): t is DiscoverFrameTemplate => Boolean(t));
    if (picked.length < 4) {
      for (const tpl of DISCOVER_FRAME_TEMPLATES) {
        if (picked.length >= 4) break;
        if (!picked.some((p) => p.id === tpl.id)) picked.push(tpl);
      }
    }
    return picked;
  }, []);

  const heroFrame = featured[0];
  const secondaryFrames = featured.slice(1, 4);

  if (!heroFrame) return null;

  return (
    <section className="max-w-[1360px] mx-auto px-4 sm:px-8 py-14 sm:py-20 border-t border-[#E8D7C9]/80">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
        <motion.div
          initial={prefersReduced ? undefined : { opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="font-decorative italic text-lg sm:text-xl text-[#572632]">
            Editor’s Issue · Curated Compositions
          </p>
          <h2 className="font-display text-3xl sm:text-5xl text-[#261B1D] mt-0.5 tracking-tight">
            Featured Frames
          </h2>
        </motion.div>

        <button
          type="button"
          onClick={onExploreAll}
          className="inline-flex items-center gap-2 font-ui text-xs font-semibold tracking-wider uppercase text-[#572632] hover:text-[#261B1D] cursor-pointer self-start sm:self-auto"
        >
          <span>View Full Archive</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Grand Feature Frame with Image Clip-Reveal */}
        <motion.div
          initial={
            prefersReduced
              ? undefined
              : { opacity: 0, clipPath: 'inset(8% 0% 8% 0% round 24px)' }
          }
          whileInView={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 24px)' }}
          viewport={{ once: true, amount: 0.18 }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 bg-[#FFFFFF] rounded-3xl border border-[#E8D7C9] p-4 sm:p-6 shadow-[0_14px_40px_rgba(38,27,29,0.06)]"
        >
          <div className="relative rounded-2xl overflow-hidden bg-[#FAF4F0] p-3 sm:p-5">
            <button
              type="button"
              onClick={() => onPreviewFrame(heroFrame)}
              className="w-full block rounded-xl overflow-hidden cursor-pointer group"
            >
              <div className="transition-transform duration-700 group-hover:scale-[1.02]">
                <FrameTemplateBlueprint
                  template={heroFrame}
                  compact={false}
                  showSlotHints={false}
                />
              </div>
            </button>

            <button
              type="button"
              onClick={() => onToggleFavourite(heroFrame.id)}
              aria-label="Toggle save featured frame"
              className="absolute top-6 right-6 w-9 h-9 rounded-full bg-[#FAF4F0]/92 backdrop-blur-md border border-[#E8D7C9] flex items-center justify-center cursor-pointer shadow-xs"
            >
              <Heart
                className={`w-4 h-4 ${
                  favouriteIds.includes(heroFrame.id)
                    ? 'fill-[#572632] text-[#572632]'
                    : 'text-[#572632]'
                }`}
              />
            </button>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="font-ui text-xs text-[#7A5B53]">
                {heroFrame.categories[0]} · {heroFrame.subMood}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl text-[#261B1D] mt-1">
                {heroFrame.name}
              </h3>
              <p className="font-body text-xs sm:text-sm text-[#261B1D]/70 mt-1.5 max-w-md">
                {heroFrame.description}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onUseFrame(heroFrame)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#572632] hover:bg-[#572632]/90 text-[#FAF4F0] font-ui text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Use This Frame</span>
            </button>
          </div>
        </motion.div>

        {/* Right: Asymmetric Staggered Editorial Trio + Quote */}
        <div className="lg:col-span-6 space-y-6">
          <div className="rounded-3xl bg-[#F4DCD0]/45 border border-[#E8D7C9] p-6 sm:p-7">
            <p className="font-decorative italic text-2xl sm:text-3xl text-[#572632] leading-snug">
              “Designed like keepsake print—so a quiet afternoon, a saree portrait, or a chaotic camera roll feels worth framing.”
            </p>
            <p className="font-ui text-[11px] tracking-[0.14em] uppercase text-[#7A5B53] mt-3">
              Cutscene Atelier · Issue 04
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {secondaryFrames.map((tpl, idx) => {
              const saved = favouriteIds.includes(tpl.id);
              return (
                <motion.div
                  key={tpl.id}
                  initial={prefersReduced ? undefined : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.48,
                    delay: idx * 0.1,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={prefersReduced ? undefined : { y: -4 }}
                  className={`bg-[#FFFFFF] rounded-2xl border border-[#E8D7C9] p-3 flex flex-col justify-between gap-2.5 shadow-xs hover:shadow-md transition-shadow ${
                    idx === 1 ? 'sm:mt-5' : ''
                  }`}
                >
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => onPreviewFrame(tpl)}
                      className="w-full rounded-xl overflow-hidden block cursor-pointer group"
                    >
                      <div className="transition-transform duration-500 group-hover:scale-[1.03]">
                        <FrameTemplateBlueprint
                          template={tpl}
                          compact={true}
                          showSlotHints={false}
                        />
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavourite(tpl.id)}
                      aria-label="Toggle save frame"
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#FAF4F0]/90 flex items-center justify-center cursor-pointer"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          saved ? 'fill-[#572632] text-[#572632]' : 'text-[#572632]'
                        }`}
                      />
                    </button>
                  </div>

                  <div>
                    <p className="font-ui text-[10px] text-[#7A5B53] truncate">
                      {tpl.subMood}
                    </p>
                    <p className="font-display text-sm text-[#261B1D] truncate mt-0.5">
                      {tpl.name}
                    </p>
                    <button
                      type="button"
                      onClick={() => onUseFrame(tpl)}
                      className="mt-2 w-full py-1.5 rounded-lg bg-[#FAF4F0] hover:bg-[#572632] text-[#572632] hover:text-[#FAF4F0] border border-[#E8D7C9] font-ui text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      Customize
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
 * 2. TRENDING THIS WEEK — Horizontally Moving Frame Collection
 * ============================================================================ */
export const TrendingFramesStrip: React.FC<EditorialSectionActions> = ({
  favouriteIds,
  onToggleFavourite,
  onPreviewFrame,
  onUseFrame,
}) => {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(true);

  const offsetRef = useRef(0);
  const halfWidthRef = useRef(0);
  const isHoveredRef = useRef(false);
  const isTouchingRef = useRef(false);
  const touchLastXRef = useRef(0);
  const touchMovedRef = useRef(0);
  const resumeTimerRef = useRef<number | null>(null);

  const trendingFrames = useMemo(
    () =>
      DISCOVER_FRAME_TEMPLATES.filter((t) => t.trending)
        .sort((a, b) => b.popularity - a.popularity)
        .slice(0, 10),
    []
  );

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => setIsVisible(Boolean(entries[0]?.isIntersecting)),
      { rootMargin: '120px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => {
      const half = el.scrollWidth / 2;
      if (half > 0) halfWidthRef.current = half;
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [trendingFrames.length]);

  useEffect(() => {
    if (prefersReduced || !isVisible) return;
    let rafId = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const el = trackRef.current;
      const half = halfWidthRef.current;
      if (el && half > 0 && !isHoveredRef.current && !isTouchingRef.current) {
        let next = offsetRef.current - 32 * dt;
        if (next <= -half) next += half;
        offsetRef.current = next;
        el.style.transform = `translate3d(${next.toFixed(2)}px, 0, 0)`;
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isVisible, prefersReduced]);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, []);

  const duplicated = [...trendingFrames, ...trendingFrames];

  return (
    <section
      ref={sectionRef}
      className="py-14 sm:py-18 overflow-x-clip border-t border-[#E8D7C9]/80 bg-[#F4DCD0]/22"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 mb-7 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <motion.div
          initial={prefersReduced ? undefined : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
        >
          <p className="font-ui text-xs font-semibold uppercase tracking-[0.16em] text-[#572632] inline-flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5" />
            <span>Most Loved Templates</span>
          </p>
          <h2 className="font-display text-3xl sm:text-4xl text-[#261B1D] mt-1">
            Trending This Week
          </h2>
        </motion.div>

        <p className="font-body text-xs sm:text-sm text-[#261B1D]/68">
          Hover or swipe to inspect any frame up close.
        </p>
      </div>

      <div
        className="relative w-full overflow-hidden touch-pan-y select-none"
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
        }}
        onTouchStart={(e) => {
          if (resumeTimerRef.current !== null) {
            window.clearTimeout(resumeTimerRef.current);
            resumeTimerRef.current = null;
          }
          isTouchingRef.current = true;
          touchLastXRef.current = e.touches[0]?.clientX ?? 0;
          touchMovedRef.current = 0;
        }}
        onTouchMove={(e) => {
          const x = e.touches[0]?.clientX ?? touchLastXRef.current;
          const dx = x - touchLastXRef.current;
          touchLastXRef.current = x;
          touchMovedRef.current += Math.abs(dx);
          const el = trackRef.current;
          const half = halfWidthRef.current;
          if (el && half > 0) {
            let next = offsetRef.current + dx;
            if (next <= -half) next += half;
            if (next > 0) next -= half;
            offsetRef.current = next;
            el.style.transform = `translate3d(${next.toFixed(2)}px, 0, 0)`;
          }
        }}
        onTouchEnd={() => {
          resumeTimerRef.current = window.setTimeout(() => {
            isTouchingRef.current = false;
          }, 900);
        }}
      >
        <div
          ref={trackRef}
          className={`flex items-stretch gap-4 sm:gap-5 w-max will-change-transform px-3 ${
            prefersReduced ? 'overflow-x-auto no-scrollbar max-w-full' : ''
          }`}
        >
          {duplicated.map((tpl, idx) => {
            const isDup = idx >= trendingFrames.length;
            const saved = favouriteIds.includes(tpl.id);
            return (
              <div
                key={`${tpl.id}-${idx}`}
                aria-hidden={isDup ? true : undefined}
                className="w-[228px] sm:w-[258px] shrink-0 bg-[#FFFFFF] rounded-2xl border border-[#E8D7C9] p-3 flex flex-col justify-between gap-2.5 shadow-[0_8px_24px_rgba(38,27,29,0.05)] hover:shadow-[0_18px_38px_rgba(87,38,50,0.14)] transition-all duration-300 hover:-translate-y-1 group"
              >
                <div className="relative">
                  <button
                    type="button"
                    tabIndex={isDup ? -1 : 0}
                    onClick={() => {
                      if (touchMovedRef.current > 10) return;
                      onPreviewFrame(tpl);
                    }}
                    className="w-full rounded-xl overflow-hidden block cursor-pointer"
                  >
                    <div className="transition-transform duration-500 group-hover:scale-[1.03]">
                      <FrameTemplateBlueprint
                        template={tpl}
                        compact={true}
                        showSlotHints={false}
                      />
                    </div>
                  </button>
                  <button
                    type="button"
                    tabIndex={isDup ? -1 : 0}
                    onClick={() => onToggleFavourite(tpl.id)}
                    aria-label="Toggle save trending frame"
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-[#FAF4F0]/92 border border-[#E8D7C9]/70 flex items-center justify-center cursor-pointer"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        saved ? 'fill-[#572632] text-[#572632]' : 'text-[#572632]'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-end justify-between gap-2 pt-1">
                  <div className="min-w-0">
                    <p className="font-ui text-[10px] text-[#7A5B53] truncate">
                      {tpl.categories[0]} · {tpl.subMood}
                    </p>
                    <p className="font-display text-sm text-[#261B1D] truncate mt-0.5">
                      {tpl.name}
                    </p>
                  </div>
                  <button
                    type="button"
                    tabIndex={isDup ? -1 : 0}
                    onClick={() => {
                      if (touchMovedRef.current > 10) return;
                      onUseFrame(tpl);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#572632] text-[#FAF4F0] font-ui text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Use
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
 * 3. YOUR NEXT MEMORY — Full-Width Photographic Editorial Banner
 * ============================================================================ */
export const YourNextMemoryBanner: React.FC<{ onExplore: () => void }> = ({
  onExplore,
}) => {
  const prefersReduced = useReducedMotion();
  const bannerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: bannerRef,
    offset: ['start end', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);

  return (
    <section
      ref={bannerRef}
      className="relative w-full min-h-[420px] sm:min-h-[500px] overflow-hidden flex items-center border-y border-[#E8D7C9]"
    >
      <motion.div
        style={prefersReduced ? undefined : { y: bgY }}
        className="absolute inset-0 scale-110 pointer-events-none"
      >
        <EditorialPhoto
          src={SCENE_IMAGES.beachSunset}
          alt="Golden hour coastal memory"
          className="w-full h-full object-cover"
        />
      </motion.div>

      {/* Rich Warm Espresso & Rose Scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#261B1D]/88 via-[#261B1D]/62 to-[#572632]/45"
      />

      <div className="relative z-10 max-w-[1360px] mx-auto px-6 sm:px-10 py-16 w-full">
        <motion.div
          initial={prefersReduced ? undefined : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-xl text-[#FAF4F0]"
        >
          <p className="font-decorative italic text-xl sm:text-2xl text-[#EBC9CD] mb-2">
            Your Next Memory
          </p>
          <h2 className="font-display text-4xl sm:text-6xl leading-[1.06] [text-wrap:balance]">
            Turn fleeting evenings into keepsakes you can hold.
          </h2>
          <p className="font-body text-sm sm:text-base text-[#FAF4F0]/82 mt-4 leading-relaxed">
            Upload your camera roll, customize paper grains and serif typography, pair a soft soundtrack, and export crisp high-resolution frames.
          </p>
          <motion.button
            type="button"
            whileHover={prefersReduced ? undefined : { scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onExplore}
            className="mt-7 inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[#FAF4F0] hover:bg-[#EBC9CD] text-[#261B1D] font-ui text-xs sm:text-[13px] tracking-[0.12em] font-semibold shadow-xl transition-colors cursor-pointer"
          >
            <span>EXPLORE THE ARCHIVE</span>
            <ArrowRight className="w-4 h-4 text-[#572632]" />
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
};

/* ============================================================================
 * 4. RECENTLY ADDED — Dynamic Masonry Strip with Scroll Reveals
 * ============================================================================ */
export const RecentlyAddedSection: React.FC<
  EditorialSectionActions & { onSeeAllRecent: () => void }
> = ({ favouriteIds, onToggleFavourite, onPreviewFrame, onUseFrame, onSeeAllRecent }) => {
  const prefersReduced = useReducedMotion();

  const recentTemplates = useMemo(() => {
    const marked = DISCOVER_FRAME_TEMPLATES.filter((t) => t.recentlyAdded);
    const pool = marked.length >= 8 ? marked : DISCOVER_FRAME_TEMPLATES.slice(0, 10);
    return pool.slice(0, 8);
  }, []);

  return (
    <section className="max-w-[1360px] mx-auto px-4 sm:px-8 py-14 sm:py-18">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <motion.div
          initial={prefersReduced ? undefined : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
        >
          <p className="font-decorative italic text-lg sm:text-xl text-[#572632]">
            Fresh From the Studio
          </p>
          <h2 className="font-display text-3xl sm:text-4xl text-[#261B1D] mt-0.5">
            Recently Added
          </h2>
        </motion.div>

        <button
          type="button"
          onClick={onSeeAllRecent}
          className="inline-flex items-center gap-1.5 font-ui text-xs font-semibold tracking-wider uppercase text-[#572632] hover:text-[#261B1D] cursor-pointer self-start sm:self-auto"
        >
          <span>Filter Recently Added</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="columns-2 md:columns-4 gap-4 sm:gap-5">
        {recentTemplates.map((tpl, idx) => {
          const saved = favouriteIds.includes(tpl.id);
          return (
            <motion.article
              key={tpl.id}
              initial={
                prefersReduced
                  ? undefined
                  : { opacity: 0, scale: 0.94, y: 18 }
              }
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{
                duration: 0.45,
                delay: Math.min(idx * 0.06, 0.3),
                ease: [0.16, 1, 0.3, 1],
              }}
              className="break-inside-avoid mb-4 sm:mb-5 bg-[#FFFFFF] rounded-2xl border border-[#E8D7C9] p-2.5 sm:p-3 shadow-xs hover:shadow-[0_14px_34px_rgba(87,38,50,0.12)] transition-shadow group"
            >
              <div className="relative">
                <button
                  type="button"
                  onClick={() => onPreviewFrame(tpl)}
                  className="w-full rounded-xl overflow-hidden block cursor-pointer"
                >
                  <div className="transition-transform duration-500 group-hover:scale-[1.03]">
                    <FrameTemplateBlueprint
                      template={tpl}
                      compact={true}
                      showSlotHints={false}
                    />
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFavourite(tpl.id)}
                  aria-label="Toggle save recent frame"
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-[#FAF4F0]/90 flex items-center justify-center cursor-pointer"
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      saved ? 'fill-[#572632] text-[#572632]' : 'text-[#572632]'
                    }`}
                  />
                </button>
              </div>

              <div className="pt-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-ui text-[10px] text-[#7A5B53] truncate">
                    {tpl.categories[0]}
                  </p>
                  <p className="font-display text-sm text-[#261B1D] truncate">
                    {tpl.name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onUseFrame(tpl)}
                  className="px-2.5 py-1 rounded-lg bg-[#FAF4F0] hover:bg-[#572632] text-[#572632] hover:text-[#FAF4F0] border border-[#E8D7C9] font-ui text-[10px] font-semibold transition-colors cursor-pointer shrink-0"
                >
                  Use
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
};
