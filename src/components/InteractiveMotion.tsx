import React, { useCallback, useRef, useState } from 'react';
import {
  HTMLMotionProps,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

export interface TouchRippleItem {
  id: number;
  x: number;
  y: number;
  size: number;
}

export const TACTILE_SPRING = {
  type: 'spring' as const,
  stiffness: 460,
  damping: 26,
  mass: 0.65,
};

export const SLIDE_INDICATOR_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
  mass: 0.8,
};

/**
 * Lightweight GPU-composited radial ripple hook triggered at the exact touch/pointer coordinate.
 */
export function useTouchRipple(disabled?: boolean) {
  const prefersReduced = useReducedMotion();
  const [ripples, setRipples] = useState<TouchRippleItem[]>([]);
  const nextIdRef = useRef(0);

  const triggerRipple = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (disabled || prefersReduced) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      const el = e.currentTarget;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const distX = Math.max(x, rect.width - x);
      const distY = Math.max(y, rect.height - y);
      const radius = Math.hypot(distX, distY);
      const size = Math.max(radius * 2, 48);

      const id = ++nextIdRef.current;
      setRipples((prev) => [...prev.slice(-3), { id, x, y, size }]);
    },
    [disabled, prefersReduced]
  );

  const removeRipple = useCallback((id: number) => {
    setRipples((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return {
    ripples,
    triggerRipple,
    removeRipple,
    prefersReduced: Boolean(prefersReduced),
  };
}

export type RippleTone = 'rose' | 'sage' | 'lavender' | 'light' | 'dark';

interface RippleLayerProps {
  ripples: TouchRippleItem[];
  onComplete: (id: number) => void;
  tone?: RippleTone;
}

export const RippleLayer: React.FC<RippleLayerProps> = ({
  ripples,
  onComplete,
  tone = 'sage',
}) => {
  if (ripples.length === 0) return null;

  const color =
    tone === 'light'
      ? 'rgba(250, 246, 242, 0.38)'
      : tone === 'dark'
      ? 'rgba(78, 45, 88, 0.22)'
      : tone === 'lavender'
      ? 'rgba(205, 186, 214, 0.44)'
      : tone === 'sage'
      ? 'rgba(184, 115, 134, 0.34)'
      : 'rgba(243, 200, 214, 0.42)';

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
    >
      {ripples.map((ripple) => (
        <motion.span
          key={ripple.id}
          initial={{ scale: 0, opacity: 0.48 }}
          animate={{ scale: 1, opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          onAnimationComplete={() => onComplete(ripple.id)}
          style={{
            position: 'absolute',
            left: ripple.x - ripple.size / 2,
            top: ripple.y - ripple.size / 2,
            width: ripple.size,
            height: ripple.size,
            borderRadius: '9999px',
            background: `radial-gradient(circle, ${color} 0%, transparent 72%)`,
            willChange: 'transform, opacity',
          }}
        />
      ))}
    </span>
  );
};

interface TactileButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children?: React.ReactNode;
  rippleTone?: RippleTone;
  tapScale?: number;
  hoverScale?: number;
  disableRipple?: boolean;
}

/**
 * Spring-based button with exact-touch-origin ripple and Android-friendly touch-action.
 */
export const TactileButton: React.FC<TactileButtonProps> = ({
  children,
  className = '',
  rippleTone = 'sage',
  tapScale = 0.955,
  hoverScale,
  disableRipple = false,
  disabled,
  onPointerDown,
  ...rest
}) => {
  const { ripples, triggerRipple, removeRipple, prefersReduced } =
    useTouchRipple(disableRipple || Boolean(disabled));

  return (
    <motion.button
      disabled={disabled}
      whileTap={
        disabled || prefersReduced
          ? undefined
          : { scale: tapScale, transition: TACTILE_SPRING }
      }
      whileHover={
        disabled || prefersReduced || !hoverScale
          ? undefined
          : { scale: hoverScale, transition: TACTILE_SPRING }
      }
      onPointerDown={(e) => {
        triggerRipple(e);
        onPointerDown?.(e);
      }}
      className={`relative overflow-hidden touch-manipulation select-none ${className}`}
      {...rest}
    >
      {children}
      <RippleLayer
        ripples={ripples}
        onComplete={removeRipple}
        tone={rippleTone}
      />
    </motion.button>
  );
};

interface MagneticButtonProps extends TactileButtonProps {
  strength?: number;
}

/**
 * Cursor-reactive magnetic button for desktop paired with spring tap + touch ripple on mobile.
 */
export const MagneticButton: React.FC<MagneticButtonProps> = ({
  strength = 0.22,
  style,
  onPointerMove,
  onPointerLeave,
  disabled,
  ...rest
}) => {
  const prefersReduced = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 20, mass: 0.45 });
  const y = useSpring(rawY, { stiffness: 260, damping: 20, mass: 0.45 });

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!disabled && !prefersReduced && e.pointerType === 'mouse') {
      const rect = e.currentTarget.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      rawX.set(Math.max(-10, Math.min(10, dx * strength)));
      rawY.set(Math.max(-8, Math.min(8, dy * strength)));
    }
    onPointerMove?.(e);
  };

  const handleLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    rawX.set(0);
    rawY.set(0);
    onPointerLeave?.(e);
  };

  return (
    <TactileButton
      disabled={disabled}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={prefersReduced ? style : { ...style, x, y }}
      {...rest}
    />
  );
};

interface DraggableHorizontalScrollProps {
  children: React.ReactNode;
  className?: string;
  role?: string;
  'aria-label'?: string;
}

/**
 * Fluid horizontal swipe & pointer-drag scroller:
 * - Native momentum touch scrolling on mobile/Android (`touch-pan-x`, `overscroll-x-contain`)
 * - Smooth click-and-drag scrolling on desktop mouse without triggering accidental clicks
 */
export const DraggableHorizontalScroll: React.FC<DraggableHorizontalScrollProps> = ({
  children,
  className = '',
  role,
  'aria-label': ariaLabel,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    hasDragged: false,
  });
  const [isDragging, setIsDragging] = useState(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Let touchscreens use native 60fps inertial horizontal swipe
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const el = containerRef.current;
    if (!el) return;
    dragState.current = {
      isDown: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      hasDragged: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragState.current;
    if (!state.isDown || e.pointerType !== 'mouse') return;
    const el = containerRef.current;
    if (!el) return;

    const delta = e.clientX - state.startX;
    if (Math.abs(delta) > 6) {
      if (!state.hasDragged) {
        state.hasDragged = true;
        setIsDragging(true);
      }
      el.scrollLeft = state.scrollLeft - delta;
    }
  };

  const endDrag = () => {
    dragState.current.isDown = false;
    if (isDragging) {
      setTimeout(() => {
        dragState.current.hasDragged = false;
        setIsDragging(false);
      }, 40);
    } else {
      dragState.current.hasDragged = false;
    }
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragState.current.hasDragged) {
      e.preventDefault();
      e.stopPropagation();
      dragState.current.hasDragged = false;
    }
  };

  return (
    <div
      ref={containerRef}
      role={role}
      aria-label={ariaLabel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={endDrag}
      onClickCapture={handleClickCapture}
      className={`overflow-x-auto no-scrollbar touch-pan-x overscroll-x-contain select-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab sm:cursor-auto'
      } ${className}`}
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      {children}
    </div>
  );
};

/**
 * Editorial hairline scroll-progress indicator pinned along the top edge.
 */
export const ScrollProgressRibbon: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  if (prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed top-0 left-0 right-0 h-[2.5px] z-[60] pointer-events-none bg-gradient-to-r from-[#4E2D58] via-[#B87386] to-[#F3C8D6]"
    />
  );
};

interface ScrollSlideRevealProps {
  children: React.ReactNode;
  direction?: 'left' | 'right' | 'up';
  distance?: number;
  delay?: number;
  duration?: number;
  className?: string;
}

/**
 * Smooth GPU-accelerated directional slide entrance triggered on scroll.
 */
export const ScrollSlideReveal: React.FC<ScrollSlideRevealProps> = ({
  children,
  direction = 'left',
  distance = 28,
  delay = 0,
  duration = 0.52,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();

  const initialOffset =
    direction === 'left'
      ? { x: -distance, y: 10 }
      : direction === 'right'
      ? { x: distance, y: 10 }
      : { x: 0, y: distance };

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, ...initialOffset }}
      whileInView={prefersReduced ? undefined : { opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      style={{ willChange: 'transform, opacity' }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface ScrollSlideTrackProps {
  children: React.ReactNode;
  direction?: 'left' | 'right';
  travel?: number;
  className?: string;
}

/**
 * Scroll-linked horizontal sliding strip: glides smoothly sideways in direct
 * response to vertical page scroll (no auto-scroll loop).
 */
export const ScrollSlideTrack: React.FC<ScrollSlideTrackProps> = ({
  children,
  direction = 'left',
  travel = 140,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const rawX = useTransform(
    scrollYProgress,
    [0, 1],
    direction === 'left' ? [travel * 0.45, -travel * 0.55] : [-travel * 0.55, travel * 0.45]
  );
  const smoothX = useSpring(rawX, { stiffness: 140, damping: 24, mass: 0.45 });

  return (
    <div ref={containerRef} className={`overflow-hidden ${className}`}>
      <motion.div
        style={
          prefersReduced
            ? undefined
            : { x: smoothX, willChange: 'transform' }
        }
        className="flex items-center"
      >
        {children}
      </motion.div>
    </div>
  );
};

