import React, { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { DISCOVER_FRAME_TEMPLATES, SCENE_IMAGES } from '../data/discoverFrames';
import { DiscoverFrameTemplate } from '../types/cutscene';
import { EditorialPhoto, StickerGraphic } from './EditorialArtwork';
import { FrameTemplateBlueprint } from './FrameTemplateBlueprint';

interface EditorialHeroProps {
  onExploreFrames: () => void;
  onDiscoverStyle: () => void;
  onPreviewFrame: (template: DiscoverFrameTemplate) => void;
}

interface FloatingHeroPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  aspect: string;
  widthClass: string;
  posClass: string;
  rotate: number;
  depth: number;
  floatY: number;
  floatX: number;
  duration: number;
  delay: number;
  frameId: string;
  isFeaturedBlueprint?: boolean;
}

const HERO_PHOTOS: FloatingHeroPhoto[] = [
  {
    id: 'h-paris',
    src: SCENE_IMAGES.heroParis,
    alt: 'Sunlit Parisian window editorial portrait',
    caption: 'Atelier · Cover',
    aspect: 'aspect-[3/4]',
    widthClass: 'w-40 lg:w-48 xl:w-52',
    posClass: 'top-6 left-2 lg:left-6 xl:left-10',
    rotate: -7,
    depth: 1.05,
    floatY: 11,
    floatX: 5,
    duration: 6.4,
    delay: 0.1,
    frameId: 'df-soft-aesthetic-coquette-silk-arch',
    isFeaturedBlueprint: true,
  },
  {
    id: 'h-saree',
    src: SCENE_IMAGES.ethnicSaree,
    alt: 'Warm silk saree portrait with golden light',
    caption: 'Saree & Marigold',
    aspect: 'aspect-[4/5]',
    widthClass: 'w-36 lg:w-44 xl:w-48',
    posClass: 'top-8 right-2 lg:right-8 xl:right-12',
    rotate: 6,
    depth: -1.0,
    floatY: -10,
    floatX: -5,
    duration: 7.2,
    delay: 0.3,
    frameId: 'df-ethnic-indian-aesthetic-marigold-saree-heirloom-plate',
  },
  {
    id: 'h-birthday',
    src: SCENE_IMAGES.birthdayCake,
    alt: 'Vintage birthday cake with glowing candles',
    caption: 'Birthday Magic',
    aspect: 'aspect-square',
    widthClass: 'w-36 lg:w-44',
    posClass: 'bottom-8 left-4 lg:left-12 xl:left-16',
    rotate: 5,
    depth: 0.85,
    floatY: -9,
    floatX: 5,
    duration: 6.8,
    delay: 0.5,
    frameId: 'df-birthday-celebration-cake-candles-gingham-polaroid',
  },
  {
    id: 'h-amalfi',
    src: SCENE_IMAGES.amalfiTravel,
    alt: 'Mediterranean coast stairs in afternoon sunlight',
    caption: 'Riviera Postcard',
    aspect: 'aspect-[3/4]',
    widthClass: 'w-40 lg:w-48',
    posClass: 'bottom-6 right-4 lg:right-10 xl:right-16',
    rotate: -5,
    depth: -0.9,
    floatY: 10,
    floatX: -5,
    duration: 7.5,
    delay: 0.25,
    frameId: 'df-travel-adventure-riviera-airmail-postcard',
    isFeaturedBlueprint: true,
  },
  {
    id: 'h-korean',
    src: SCENE_IMAGES.koreanCafe,
    alt: 'Korean cafe matcha table with afternoon light',
    caption: 'Seoul · Matcha',
    aspect: 'aspect-[4/3]',
    widthClass: 'hidden xl:block w-44',
    posClass: 'top-[42%] left-2',
    rotate: -4,
    depth: 0.6,
    floatY: 8,
    floatX: 4,
    duration: 8.1,
    delay: 0.7,
    frameId: 'df-soft-aesthetic-korean-matcha-minimal',
  },
  {
    id: 'h-couple',
    src: SCENE_IMAGES.coupleGolden,
    alt: 'Golden hour couple silhouette by coastal dusk',
    caption: 'Golden Dusk',
    aspect: 'aspect-[4/3]',
    widthClass: 'hidden xl:block w-44',
    posClass: 'top-[44%] right-2',
    rotate: 4,
    depth: -0.65,
    floatY: -8,
    floatX: -4,
    duration: 7.9,
    delay: 0.45,
    frameId: 'df-love-special-moments-couple-polaroid-duo-golden',
  },
];

const HERO_BUTTERFLIES = [
  { id: 'bf-1', posClass: 'top-[19%] left-[26%]', size: 'w-9 h-8', delay: 0.2, duration: 5.4, flip: false },
  { id: 'bf-2', posClass: 'top-[24%] right-[24%]', size: 'w-8 h-7', delay: 1.1, duration: 6.2, flip: true },
  { id: 'bf-3', posClass: 'bottom-[21%] left-[29%]', size: 'w-7 h-6', delay: 0.7, duration: 5.8, flip: true },
];

export const EditorialHero: React.FC<EditorialHeroProps> = ({
  onExploreFrames,
  onDiscoverStyle,
  onPreviewFrame,
}) => {
  const prefersReduced = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 85, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 85, damping: 24 });

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroScrollLift = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const heroScrollFade = useTransform(scrollYProgress, [0, 0.85], [1, 0.28]);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(((e.clientX - rect.left) / rect.width - 0.5) * 26);
    mouseY.set(((e.clientY - rect.top) / rect.height - 0.5) * 18);
  };

  const resetHeroPointer = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      ref={heroRef}
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={resetHeroPointer}
      className="relative min-h-[calc(100vh-4.75rem)] flex flex-col justify-center overflow-hidden px-4 sm:px-8 py-10 lg:py-14"
    >
      {/* Layer 1: Soft Champagne, Peach & Blush Atmospheric Aura */}
      <motion.div
        aria-hidden="true"
        initial={prefersReduced ? undefined : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 pointer-events-none flex items-center justify-center"
      >
        <div
          className="w-[680px] h-[680px] rounded-full blur-3xl opacity-65"
          style={{
            background:
              'radial-gradient(circle, rgba(235,201,205,0.68) 0%, rgba(244,220,208,0.45) 42%, rgba(250,244,240,0) 74%)',
          }}
        />
      </motion.div>

      {/* Layer 2: Flowing Translucent Silk Ribbons */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 1440 640"
        fill="none"
        preserveAspectRatio="none"
        initial={prefersReduced ? undefined : { opacity: 0 }}
        animate={{ opacity: 0.75 }}
        transition={{ duration: 1.2, delay: 0.15 }}
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <defs>
          <linearGradient id="cutscene-ribbon-a" x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stopColor="#EBC9CD" stopOpacity="0" />
            <stop offset="35%" stopColor="#EBC9CD" stopOpacity="0.42" />
            <stop offset="70%" stopColor="#F4DCD0" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#E8D7C9" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="cutscene-ribbon-b" x1="1" y1="0" x2="0" y2="0.6">
            <stop offset="0%" stopColor="#E8D7C9" stopOpacity="0" />
            <stop offset="40%" stopColor="#C58D98" stopOpacity="0.22" />
            <stop offset="75%" stopColor="#EBC9CD" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FAF4F0" stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path
          d="M-80,190 C260,60 460,340 810,185 C1120,45 1290,260 1520,150"
          stroke="url(#cutscene-ribbon-a)"
          strokeWidth="44"
          strokeLinecap="round"
          animate={
            prefersReduced
              ? undefined
              : {
                  d: [
                    'M-80,190 C260,60 460,340 810,185 C1120,45 1290,260 1520,150',
                    'M-80,210 C280,100 490,305 830,210 C1100,95 1300,235 1520,175',
                    'M-80,190 C260,60 460,340 810,185 C1120,45 1290,260 1520,150',
                  ],
                }
          }
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.path
          d="M-60,470 C240,560 540,320 880,455 C1150,565 1340,390 1500,435"
          stroke="url(#cutscene-ribbon-b)"
          strokeWidth="32"
          strokeLinecap="round"
          animate={
            prefersReduced
              ? undefined
              : {
                  d: [
                    'M-60,470 C240,560 540,320 880,455 C1150,565 1340,390 1500,435',
                    'M-60,450 C260,520 520,355 860,425 C1140,525 1330,420 1500,415',
                    'M-60,470 C240,560 540,320 880,455 C1150,565 1340,390 1500,435',
                  ],
                }
          }
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        />
      </motion.svg>

      {/* Main Hero Stage */}
      <div className="relative max-w-[1360px] mx-auto w-full min-h-[500px] lg:min-h-[600px] flex items-center justify-center">
        {/* Layer 3: Desktop Floating Photographs & Featured Frame Previews */}
        <motion.div
          style={prefersReduced ? undefined : { y: heroScrollLift, opacity: heroScrollFade }}
          className="hidden md:block absolute inset-0 pointer-events-none"
        >
          {HERO_PHOTOS.map((photo) => {
            const tpl =
              DISCOVER_FRAME_TEMPLATES.find((t) => t.id === photo.frameId) ||
              DISCOVER_FRAME_TEMPLATES[0];
            return (
              <HeroParallaxCard
                key={photo.id}
                photo={photo}
                template={tpl}
                smoothX={smoothX}
                smoothY={smoothY}
                prefersReduced={Boolean(prefersReduced)}
                onClick={() => onPreviewFrame(tpl)}
              />
            );
          })}

          {/* Animated Butterflies & Glowing Decorative Starlights */}
          {!prefersReduced && (
            <>
              {HERO_BUTTERFLIES.map((bf) => (
                <motion.div
                  key={bf.id}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{
                    opacity: [0.65, 0.95, 0.65],
                    y: [0, -14, 4, 0],
                    x: [0, bf.flip ? -8 : 8, 0],
                    scaleX: [1, 0.78, 1],
                    rotate: [bf.flip ? -10 : 8, bf.flip ? 6 : -6, bf.flip ? -10 : 8],
                  }}
                  transition={{
                    duration: bf.duration,
                    delay: bf.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className={`absolute ${bf.posClass} drop-shadow-[0_4px_10px_rgba(197,141,152,0.4)]`}
                >
                  <StickerGraphic id="butterfly" className={bf.size} />
                </motion.div>
              ))}

              <motion.div
                animate={{ y: [0, -10, 0], rotate: [0, 18, 0], opacity: [0.55, 1, 0.55] }}
                transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute top-[33%] left-[21%]"
              >
                <StickerGraphic id="starlight" className="w-6 h-6" />
              </motion.div>
              <motion.div
                animate={{ y: [0, 9, 0], rotate: [0, -14, 0], opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 5.6, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }}
                className="absolute bottom-[22%] right-[24%]"
              >
                <StickerGraphic id="bow" className="w-11 h-8" />
              </motion.div>
            </>
          )}
        </motion.div>

        {/* Layer 4: Center Staggered Editorial Typography & CTAs */}
        <div className="relative z-20 max-w-2xl mx-auto text-center px-4 sm:px-8 py-9 rounded-3xl bg-[#FAF4F0]/72 backdrop-blur-[5px] border border-[#E8D7C9]/45 shadow-[0_24px_64px_rgba(87,38,50,0.06)]">
          {/* Sequence Step 2: Wordmark & Tagline Reveal */}
          <motion.div
            initial={prefersReduced ? undefined : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="mb-4"
          >
            <p className="font-ui text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#7A5B53]">
              CUTSCENE
            </p>
            <p className="font-decorative italic text-xl sm:text-2xl text-[#572632] mt-1">
              Every picture has a feeling.
            </p>
          </motion.div>

          {/* Sequence Step 3: Staggered Oversized Serif Heading */}
          <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.25rem] leading-[1.03] tracking-tight text-[#261B1D] [text-wrap:balance]">
            <motion.span
              initial={prefersReduced ? undefined : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="block"
            >
              Frame your moments
            </motion.span>
            <motion.span
              initial={prefersReduced ? undefined : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
              className="block font-decorative italic font-normal text-[#572632] mt-1"
            >
              like cinema &amp; print.
            </motion.span>
          </h1>

          <motion.p
            initial={prefersReduced ? undefined : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.52, ease: [0.16, 1, 0.3, 1] }}
            className="font-body text-sm sm:text-base text-[#261B1D]/74 mt-5 max-w-md mx-auto leading-relaxed"
          >
            Curated newspapers, vintage film reels, coquette arches, marigold heirlooms, and multi-photo walls—ready for your photographs, words, and soundtrack.
          </motion.p>

          {/* Sequence Step 5: Editorial CTA Buttons */}
          <motion.div
            initial={prefersReduced ? undefined : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.66, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
          >
            <motion.button
              type="button"
              whileHover={prefersReduced ? undefined : { scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={onExploreFrames}
              className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[#572632] hover:bg-[#572632]/92 text-[#FAF4F0] font-ui text-xs sm:text-[13px] tracking-[0.12em] font-semibold shadow-[0_14px_34px_rgba(87,38,50,0.25)] transition-all cursor-pointer"
            >
              <span>EXPLORE FRAMES</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </motion.button>

            <motion.button
              type="button"
              whileHover={prefersReduced ? undefined : { scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={onDiscoverStyle}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#FFFFFF]/92 hover:bg-[#EBC9CD]/35 text-[#261B1D] border border-[#E8D7C9] font-ui text-xs sm:text-[13px] tracking-[0.1em] font-semibold transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#572632]" />
              <span>DISCOVER YOUR STYLE</span>
            </motion.button>
          </motion.div>
        </div>
      </div>

      {/* Mobile Floating Editorial Strip */}
      <div className="md:hidden mt-3 grid grid-cols-3 gap-2.5 max-w-md mx-auto w-full">
        {HERO_PHOTOS.slice(0, 3).map((photo, i) => {
          const tpl =
            DISCOVER_FRAME_TEMPLATES.find((t) => t.id === photo.frameId) ||
            DISCOVER_FRAME_TEMPLATES[0];
          return (
            <motion.button
              key={photo.id}
              type="button"
              onClick={() => onPreviewFrame(tpl)}
              initial={prefersReduced ? undefined : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              style={{ transform: `rotate(${i === 0 ? -3 : i === 2 ? 3 : 0}deg)` }}
              className="bg-[#FFFFFF] p-1.5 rounded-xl border border-[#E8D7C9] shadow-md text-left cursor-pointer"
            >
              <div className="aspect-[3/4] rounded-lg overflow-hidden">
                <EditorialPhoto
                  src={photo.src}
                  alt={photo.alt}
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="font-decorative italic text-[11px] text-[#261B1D] truncate mt-1 text-center">
                {photo.caption}
              </p>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
};

interface HeroParallaxCardProps {
  photo: FloatingHeroPhoto;
  template: DiscoverFrameTemplate;
  smoothX: ReturnType<typeof useSpring>;
  smoothY: ReturnType<typeof useSpring>;
  prefersReduced: boolean;
  onClick: () => void;
}

const HeroParallaxCard: React.FC<HeroParallaxCardProps> = ({
  photo,
  template,
  smoothX,
  smoothY,
  prefersReduced,
  onClick,
}) => {
  const x = useTransform(smoothX, (val) => val * photo.depth);
  const y = useTransform(smoothY, (val) => val * photo.depth);

  return (
    <motion.div
      style={prefersReduced ? undefined : { x, y }}
      initial={
        prefersReduced
          ? undefined
          : { opacity: 0, scale: 0.88, y: 24, rotate: photo.rotate - 4 }
      }
      animate={{ opacity: 1, scale: 1, y: 0, rotate: photo.rotate }}
      transition={{
        duration: 0.78,
        delay: 0.35 + photo.delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={`absolute ${photo.posClass} ${photo.widthClass} pointer-events-auto z-10`}
    >
      <motion.button
        type="button"
        onClick={onClick}
        animate={
          prefersReduced
            ? undefined
            : {
                y: [0, photo.floatY, 0],
                x: [0, photo.floatX, 0],
                rotate: [0, photo.depth > 0 ? 1.4 : -1.4, 0],
              }
        }
        transition={{
          duration: photo.duration,
          delay: photo.delay,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        whileHover={prefersReduced ? undefined : { scale: 1.05, rotate: 0 }}
        className="w-full text-left bg-[#FFFFFF] p-2 pb-3 rounded-2xl border border-[#E8D7C9] shadow-[0_18px_42px_rgba(38,27,29,0.11)] hover:shadow-[0_24px_54px_rgba(87,38,50,0.2)] transition-shadow cursor-pointer group"
      >
        {photo.isFeaturedBlueprint ? (
          <div className="w-full overflow-hidden rounded-xl bg-[#FAF4F0]">
            <FrameTemplateBlueprint
              template={template}
              compact={true}
              showSlotHints={false}
            />
          </div>
        ) : (
          <div className={`w-full overflow-hidden rounded-xl bg-[#FAF4F0] ${photo.aspect}`}>
            <EditorialPhoto
              src={photo.src}
              alt={photo.alt}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        )}
        <p className="font-decorative italic text-xs text-[#261B1D]/85 text-center mt-2 truncate">
          {photo.caption}
        </p>
      </motion.button>
    </motion.div>
  );
};
