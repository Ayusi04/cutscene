import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

const FLOATING_PARTICLES = [
  { id: 'p1', left: '9%', top: '16%', size: 10, delay: 0, duration: 9 },
  { id: 'p2', left: '84%', top: '14%', size: 12, delay: 1.4, duration: 11 },
  { id: 'p3', left: '22%', top: '48%', size: 8, delay: 2.2, duration: 10 },
  { id: 'p4', left: '76%', top: '62%', size: 11, delay: 0.7, duration: 12 },
  { id: 'p5', left: '14%', top: '82%', size: 9, delay: 1.8, duration: 9.5 },
  { id: 'p6', left: '91%', top: '86%', size: 8, delay: 3.1, duration: 10.5 },
];

export const AmbientBackdrop: React.FC = () => {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
    >
      {/* Warm ivory base + delicate champagne & blush ambient washes */}
      <div
        className="absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full opacity-45 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(235,201,205,0.65) 0%, rgba(250,244,240,0) 72%)',
        }}
      />
      <div
        className="absolute top-[28%] -right-28 w-[480px] h-[480px] rounded-full opacity-45 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(232,215,201,0.75) 0%, rgba(250,244,240,0) 72%)',
        }}
      />
      <div
        className="absolute -bottom-36 left-[24%] w-[560px] h-[560px] rounded-full opacity-30 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(197,141,152,0.45) 0%, rgba(250,244,240,0) 72%)',
        }}
      />

      {/* Archival 35mm film grain overlay */}
      <div className="absolute inset-0 film-grain-overlay opacity-75" />

      {/* Delicate floating starlight particles */}
      {!prefersReduced &&
        FLOATING_PARTICLES.map((p) => (
          <motion.svg
            key={p.id}
            viewBox="0 0 24 24"
            fill="none"
            className="absolute text-[#C58D98]/45"
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
            }}
            animate={{
              y: [0, -14, 0],
              opacity: [0.28, 0.72, 0.28],
              rotate: [0, 12, 0],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <path
              d="M12 2L13.8 10.2L22 12L13.8 13.8L12 22L10.2 13.8L2 12L10.2 10.2L12 2Z"
              fill="currentColor"
            />
          </motion.svg>
        ))}
    </div>
  );
};
