import React, { useEffect } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

const FLOATING_DUST = [
  { id: 'dust-1', left: '9%', top: '16%', delay: 0, duration: 24 },
  { id: 'dust-2', left: '84%', top: '14%', delay: 1.4, duration: 29 },
  { id: 'dust-3', left: '22%', top: '48%', delay: 2.2, duration: 26 },
  { id: 'dust-4', left: '76%', top: '62%', delay: 0.7, duration: 31 },
  { id: 'dust-5', left: '14%', top: '82%', delay: 1.8, duration: 27 },
  { id: 'dust-6', left: '91%', top: '86%', delay: 3.1, duration: 30 },
];

export const AmbientBackdrop: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const { scrollY } = useScroll();
  const parallaxTopY = useTransform(scrollY, [0, 1800], [0, -56]);
  const parallaxMidY = useTransform(scrollY, [0, 1800], [0, 68]);
  const parallaxBotY = useTransform(scrollY, [0, 1800], [0, -38]);

  const pointerX = useMotionValue(-600);
  const pointerY = useMotionValue(-600);
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 28, mass: 0.6 });
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 28, mass: 0.6 });
  const glowX = useTransform(smoothX, (val) => val - 210);
  const glowY = useTransform(smoothY, (val) => val - 210);

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') return;
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerX.set(e.clientX);
      pointerY.set(e.clientY);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [prefersReduced, pointerX, pointerY]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
    >
      {/* Warm cream base + dreamy lavender, dusty rose, and pastel pink ambient washes */}
      <motion.div
        className="ambient-wash absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full opacity-50 blur-3xl"
        style={{
          y: prefersReduced ? 0 : parallaxTopY,
          willChange: 'transform',
          background:
            'radial-gradient(circle, rgba(234,224,239,0.62) 0%, rgba(246,220,228,0.3) 44%, rgba(250,246,242,0) 72%)',
        }}
      />
      <motion.div
        className="ambient-wash absolute top-[28%] -right-28 w-[480px] h-[480px] rounded-full opacity-45 blur-3xl"
        style={{
          y: prefersReduced ? 0 : parallaxMidY,
          willChange: 'transform',
          background:
            'radial-gradient(circle, rgba(243,200,214,0.38) 0%, rgba(184,115,134,0.16) 46%, rgba(250,246,242,0) 72%)',
        }}
      />
      <motion.div
        className="ambient-wash absolute -bottom-36 left-[24%] w-[560px] h-[560px] rounded-full opacity-35 blur-3xl"
        style={{
          y: prefersReduced ? 0 : parallaxBotY,
          willChange: 'transform',
          background:
            'radial-gradient(circle, rgba(234,224,239,0.58) 0%, rgba(246,220,228,0.22) 48%, rgba(250,246,242,0) 72%)',
        }}
      />

      {/* Subtle desktop cursor-follow twilight warmth */}
      {!prefersReduced && (
        <motion.div
          className="hidden md:block fixed top-0 left-0 w-[420px] h-[420px] rounded-full pointer-events-none opacity-45"
          style={{
            x: glowX,
            y: glowY,
            willChange: 'transform',
            background:
              'radial-gradient(circle, rgba(234,224,239,0.48) 0%, rgba(243,200,214,0.22) 42%, rgba(250,246,242,0) 72%)',
          }}
        />
      )}

      {/* Archival 35mm film grain overlay */}
      <div className="absolute inset-0 film-grain-overlay opacity-75" />

      {/* Barely-there drifting dust, omitted on small screens and for reduced motion. */}
      {!prefersReduced &&
        FLOATING_DUST.map((particle) => (
          <motion.span
            key={particle.id}
            className="absolute hidden sm:block size-[2px] rounded-full bg-[#B87386]/45 shadow-[0_0_8px_rgba(184,115,134,0.28)]"
            style={{ left: particle.left, top: particle.top }}
            animate={{ x: [0, 3, 0], y: [0, -5, 0], opacity: [0.16, 0.4, 0.16] }}
            transition={{
              duration: particle.duration,
              delay: particle.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
    </div>
  );
};
