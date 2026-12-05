import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { TACTILE_SPRING, TactileButton } from './InteractiveMotion';

interface BrandLogoProps {
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  subtitle?: string;
  className?: string;
}

const SIZE_MAP = {
  sm: {
    box: 'w-9 h-9 rounded-xl',
    title: 'text-lg',
    gap: 'gap-2',
  },
  md: {
    box: 'w-10 h-10 rounded-xl',
    title: 'text-[1.35rem]',
    gap: 'gap-2.5',
  },
  lg: {
    box: 'w-11 h-11 rounded-2xl',
    title: 'text-xl',
    gap: 'gap-3',
  },
} as const;

export const BrandLogo: React.FC<BrandLogoProps> = ({
  onClick,
  size = 'md',
  showWordmark = true,
  subtitle,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const cfg = SIZE_MAP[size];

  const innerContent = (
    <motion.span
      initial={prefersReduced ? false : { opacity: 0, y: -3, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className={`inline-flex items-center ${cfg.gap} group`}
    >
      <motion.span
        whileHover={
          prefersReduced
            ? undefined
            : { scale: 1.06, rotate: -1.5, transition: TACTILE_SPRING }
        }
        className={`relative ${cfg.box} shrink-0 overflow-hidden bg-[#2E1639] border border-[#E4D7DD] ring-1 ring-[#4E2D58]/20 shadow-[0_4px_14px_rgba(78,45,88,0.2)] group-hover:shadow-[0_6px_20px_rgba(184,115,134,0.34)] transition-shadow duration-300`}
      >
        <img
          src="/assets/aistudio/image_fbe35485.png"
          alt="Cutscene logo"
          draggable={false}
          className="w-full h-full object-contain select-none"
        />
      </motion.span>

      {showWordmark && (
        <span className="flex flex-col text-left leading-none">
          <span
            className={`font-display ${cfg.title} font-semibold tracking-[0.03em] text-[#2B1D30] group-hover:text-[#4E2D58] transition-colors duration-200`}
          >
            Cutscene
          </span>
          {subtitle && (
            <span className="font-decorative italic text-xs text-[#6C586E] mt-0.5">
              {subtitle}
            </span>
          )}
        </span>
      )}
    </motion.span>
  );

  if (!onClick) {
    return <div className={className}>{innerContent}</div>;
  }

  return (
    <TactileButton
      type="button"
      tapScale={0.96}
      rippleTone="lavender"
      onClick={onClick}
      aria-label="Cutscene — return to homepage"
      className={`inline-flex items-center whitespace-nowrap shrink-0 cursor-pointer rounded-2xl px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2D58]/40 ${className}`}
    >
      {innerContent}
    </TactileButton>
  );
};
