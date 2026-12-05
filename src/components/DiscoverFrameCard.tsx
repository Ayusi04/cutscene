import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Eye, Heart, MoreVertical, Sparkles } from 'lucide-react';
import { DiscoverFrameTemplate } from '../types/cutscene';
import { FrameTemplateBlueprint } from './FrameTemplateBlueprint';
import {
  RippleLayer,
  TACTILE_SPRING,
  TactileButton,
  useTouchRipple,
} from './InteractiveMotion';

interface DiscoverFrameCardProps {
  template: DiscoverFrameTemplate;
  isSaved: boolean;
  isSelected?: boolean;
  uniformGrid?: boolean;
  isNewlyRevealed?: boolean;
  onPreview: (template: DiscoverFrameTemplate) => void;
  onUseFrame: (template: DiscoverFrameTemplate) => void;
  onToggleSave: (id: string) => void;
  onFindSimilar: (template: DiscoverFrameTemplate) => void;
  index?: number;
}

export const DiscoverFrameCard: React.FC<DiscoverFrameCardProps> = ({
  template,
  isSaved,
  isSelected = false,
  uniformGrid = false,
  isNewlyRevealed = false,
  onPreview,
  onUseFrame,
  onToggleSave,
  onFindSimilar,
  index = 0,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glintX: 50, glintY: 50 });
  const menuRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const {
    ripples: previewRipples,
    triggerRipple: triggerPreviewRipple,
    removeRipple: removePreviewRipple,
  } = useTouchRipple();

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [menuOpen]);

  const computeTiltFromEvent = (
    e: React.PointerEvent<HTMLDivElement>,
    intensity: number
  ) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
    const py = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));
    setTilt({
      rotateX: Number((-py * intensity).toFixed(2)),
      rotateY: Number((px * intensity).toFixed(2)),
      glintX: Math.round((px + 0.5) * 100),
      glintY: Math.round((py + 0.5) * 100),
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    if (e.pointerType !== 'mouse') {
      setIsPressed(true);
      computeTiltFromEvent(e, 7.0);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    if (e.pointerType === 'mouse') {
      computeTiltFromEvent(e, 4.0);
    } else if (isPressed) {
      computeTiltFromEvent(e, 6.0);
    }
  };

  const resetTilt = () => {
    setIsPressed(false);
    if (tilt.rotateX !== 0 || tilt.rotateY !== 0) {
      setTilt({ rotateX: 0, rotateY: 0, glintX: 50, glintY: 50 });
    }
  };

  const isTilted = Math.abs(tilt.rotateX) > 0.1 || Math.abs(tilt.rotateY) > 0.1;

  return (
    <motion.article
      initial={
        prefersReduced
          ? false
          : isNewlyRevealed
          ? { opacity: 0, y: 20, scale: 0.96 }
          : { opacity: 0, x: index % 2 === 0 ? -14 : 14, y: 18 }
      }
      animate={isNewlyRevealed ? { opacity: 1, y: 0, scale: 1 } : undefined}
      whileInView={
        prefersReduced || isNewlyRevealed
          ? undefined
          : { opacity: 1, x: 0, y: 0 }
      }
      viewport={{ once: true, amount: 0.05 }}
      transition={{
        duration: 0.42,
        delay: Math.min((index % 8) * 0.035, 0.24),
        ease: [0.16, 1, 0.3, 1],
      }}
      style={{ willChange: 'transform, opacity' }}
      className={`${
        uniformGrid ? 'h-full flex flex-col' : 'break-inside-avoid mb-4 sm:mb-5'
      } group [perspective:950px] touch-pan-y`}
    >
      <motion.div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={resetTilt}
        onPointerCancel={resetTilt}
        onPointerLeave={resetTilt}
        animate={{
          rotateX: tilt.rotateX,
          rotateY: tilt.rotateY,
          scale: isPressed && !prefersReduced ? 0.975 : 1,
        }}
        whileHover={prefersReduced ? undefined : { y: -5 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24, mass: 0.7 }}
        style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
        className={`relative bg-[#FFFEFA] rounded-2xl overflow-hidden border transition-all duration-300 ${
          uniformGrid ? 'flex-1 flex flex-col justify-between' : ''
        } ${
          isSelected
            ? 'border-[#4A5F5C]/75 ring-2 ring-[#E7DFE9] shadow-[0_0_26px_rgba(168,185,171,0.42),0_12px_30px_rgba(48,44,42,0.12)]'
            : 'border-[#DDD5C7] hover:border-[#A8B9AB] shadow-[0_4px_16px_rgba(48,44,42,0.045)] hover:shadow-[0_16px_38px_rgba(74,95,92,0.15)]'
        }`}
      >
        {/* Subtle depth sheen reacting to touch/cursor */}
        {!prefersReduced && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
            style={{
              opacity: isTilted ? 0.42 : 0,
              background: `radial-gradient(circle at ${tilt.glintX}% ${tilt.glintY}%, rgba(255,255,255,0.45) 0%, rgba(231,223,233,0.18) 38%, transparent 72%)`,
            }}
          />
        )}

        {/* Selected inner highlight */}
        {isSelected && !prefersReduced && (
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.35, 0.7, 0.35] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-0 z-10 rounded-2xl ring-1 ring-inset ring-[#A8B9AB]/65"
          />
        )}

        {/* Interactive Frame Preview Canvas */}
        <div
          className={`relative p-2.5 sm:p-3 bg-[#F3EFE6]/75 ${
            uniformGrid ? 'flex-1 flex items-center justify-center' : ''
          }`}
        >
          <motion.button
            type="button"
            whileTap={prefersReduced ? undefined : { scale: 0.97, transition: TACTILE_SPRING }}
            onPointerDown={triggerPreviewRipple}
            onClick={() => onPreview(template)}
            className={`relative w-full block rounded-xl overflow-hidden cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A5F5C]/50 ${
              uniformGrid ? 'aspect-[4/5] flex items-center justify-center bg-[#EFE9DC]/65 p-1.5' : ''
            }`}
          >
            <div className="w-full transition-transform duration-500 ease-out group-hover:scale-[1.04]">
              <FrameTemplateBlueprint
                template={template}
                compact={true}
                showSlotHints={false}
              />
            </div>

            <RippleLayer
              ripples={previewRipples}
              onComplete={removePreviewRipple}
              tone="sage"
            />

            {/* Subtle hover title + Use This Frame indicator */}
            <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-[#302C2A]/86 via-[#302C2A]/45 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-left pointer-events-none flex items-end justify-between gap-2">
              <div className="min-w-0">
                <p className="font-ui text-[10px] tracking-wider uppercase text-[#E7DFE9] truncate">
                  {template.subMood}
                </p>
                <p className="font-display text-sm text-[#FAF8F4] leading-snug line-clamp-1">
                  {template.name}
                </p>
              </div>
              <span className="font-ui text-[10px] font-semibold text-[#FAF8F4] bg-[#4A5F5C]/95 px-2 py-1 rounded-md shrink-0">
                Preview
              </span>
            </div>
          </motion.button>

          {/* Favourite Heart Button */}
          <TactileButton
            type="button"
            tapScale={0.86}
            hoverScale={1.06}
            rippleTone="lavender"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(template.id);
            }}
            aria-label={
              isSaved
                ? `Remove ${template.name} from saved frames`
                : `Save ${template.name} to favourites`
            }
            className={`absolute top-4 right-4 z-20 h-8 px-2.5 rounded-xl inline-flex items-center gap-1.5 font-ui text-[11px] font-semibold backdrop-blur-md shadow-xs transition-colors cursor-pointer ${
              isSaved
                ? 'bg-[#E7DFE9] text-[#5D4F63]'
                : 'bg-[#FFFEFA]/92 text-[#302C2A] hover:bg-[#FFFEFA]'
            }`}
          >
            <motion.span
              animate={isSaved ? { scale: [1, 1.26, 1] } : { scale: 1 }}
              transition={{ duration: 0.28 }}
              className="inline-flex"
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  isSaved ? 'fill-[#6D4C5D] text-[#6D4C5D]' : 'text-[#4A5F5C]'
                }`}
              />
            </motion.span>
            <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
          </TactileButton>
        </div>

        {/* Clean Metadata + Select Frame Action */}
        <div className="p-3 sm:p-3.5 relative z-20">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-ui text-[11px] text-[#6C635E] truncate">
                {template.categories[0]} · {template.subMood}
              </p>
              <motion.button
                type="button"
                whileTap={prefersReduced ? undefined : { scale: 0.985, transition: TACTILE_SPRING }}
                onClick={() => onPreview(template)}
                className="text-left w-full cursor-pointer touch-manipulation"
              >
                <h3 className="font-display text-sm sm:text-base leading-snug text-[#302C2A] group-hover:text-[#4A5F5C] transition-colors mt-0.5 line-clamp-2">
                  {template.name}
                </h3>
              </motion.button>
              {template.featuredCaption && (
                <p className="font-decorative italic text-xs text-[#6C635E] truncate mt-0.5">
                  “{template.featuredCaption}”
                </p>
              )}
            </div>

            {/* More Menu */}
            <div className="relative shrink-0" ref={menuRef}>
              <TactileButton
                type="button"
                tapScale={0.88}
                rippleTone="dark"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setMenuOpen((o) => !o)}
                aria-label={`More actions for ${template.name}`}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6C635E] hover:bg-[#F3EFE6] hover:text-[#302C2A] cursor-pointer"
              >
                <MoreVertical className="w-4 h-4" />
              </TactileButton>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.95 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute right-0 bottom-9 z-30 w-44 bg-[#FFFEFA] rounded-xl border border-[#DDD5C7] shadow-xl py-1.5 text-xs font-ui text-[#302C2A]"
                  >
                    <TactileButton
                      type="button"
                      tapScale={0.97}
                      rippleTone="dark"
                      onClick={() => {
                        setMenuOpen(false);
                        onPreview(template);
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-[#F3EFE6] flex items-center justify-start gap-2 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#4A5F5C]" />
                      <span>Preview Frame</span>
                    </TactileButton>
                    <TactileButton
                      type="button"
                      tapScale={0.97}
                      rippleTone="dark"
                      onClick={() => {
                        setMenuOpen(false);
                        onUseFrame(template);
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-[#F3EFE6] flex items-center justify-start gap-2 font-semibold text-[#4A5F5C] cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Use This Frame</span>
                    </TactileButton>
                    <TactileButton
                      type="button"
                      tapScale={0.97}
                      rippleTone="dark"
                      onClick={() => {
                        setMenuOpen(false);
                        onToggleSave(template.id);
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-[#F3EFE6] flex items-center justify-start gap-2 cursor-pointer"
                    >
                      <Heart className="w-3.5 h-3.5 text-[#6D4C5D]" />
                      <span>{isSaved ? 'Remove Saved' : 'Save Frame'}</span>
                    </TactileButton>
                    <TactileButton
                      type="button"
                      tapScale={0.97}
                      rippleTone="dark"
                      onClick={() => {
                        setMenuOpen(false);
                        onFindSimilar(template);
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-[#F3EFE6] flex items-center justify-start cursor-pointer"
                    >
                      More Like This
                    </TactileButton>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="mt-2.5 pt-2.5 border-t border-[#DDD5C7]/75 flex items-center justify-between gap-2">
            <span className="font-ui text-[11px] text-[#6C635E] tabular-nums whitespace-nowrap">
              {template.photoSlotsCount} {template.photoSlotsCount === 1 ? 'photo' : 'photos'}
            </span>
            <TactileButton
              type="button"
              tapScale={0.93}
              hoverScale={1.03}
              rippleTone="light"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => onUseFrame(template)}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#4A5F5C] hover:bg-[#3A4D4A] text-[#FAF8F4] font-ui text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>Use This Frame</span>
            </TactileButton>
          </div>
        </div>
      </motion.div>
    </motion.article>
  );
};
