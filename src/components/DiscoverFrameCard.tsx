import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Eye, Heart, MoreVertical, Sparkles } from 'lucide-react';
import { DiscoverFrameTemplate } from '../types/cutscene';
import { FrameTemplateBlueprint } from './FrameTemplateBlueprint';

interface DiscoverFrameCardProps {
  template: DiscoverFrameTemplate;
  isSaved: boolean;
  onPreview: (template: DiscoverFrameTemplate) => void;
  onUseFrame: (template: DiscoverFrameTemplate) => void;
  onToggleSave: (id: string) => void;
  onFindSimilar: (template: DiscoverFrameTemplate) => void;
  index?: number;
}

export const DiscoverFrameCard: React.FC<DiscoverFrameCardProps> = ({
  template,
  isSaved,
  onPreview,
  onUseFrame,
  onToggleSave,
  onFindSimilar,
  index = 0,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const menuRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-py * 1.5).toFixed(2)),
      rotateY: Number((px * 1.5).toFixed(2)),
    });
  };

  const resetTilt = () => {
    if (tilt.rotateX !== 0 || tilt.rotateY !== 0) {
      setTilt({ rotateX: 0, rotateY: 0 });
    }
  };

  return (
    <motion.article
      initial={prefersReduced ? false : { opacity: 0, y: 14, filter: 'blur(5px)' }}
      whileInView={prefersReduced ? undefined : { opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.36,
        delay: Math.min((index % 10) * 0.035, 0.28),
        ease: [0.16, 1, 0.3, 1],
      }}
      className="break-inside-avoid mb-4 sm:mb-5 group [perspective:900px]"
    >
      <motion.div
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        animate={{
          rotateX: tilt.rotateX,
          rotateY: tilt.rotateY,
        }}
        whileHover={prefersReduced ? undefined : { y: -1.5 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        className="bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#E8D7C9]/90 shadow-[0_4px_18px_rgba(38,27,29,0.05)] hover:shadow-[0_16px_38px_rgba(87,38,50,0.12)] transition-shadow duration-300"
      >
        {/* Interactive Frame Preview Canvas */}
        <div className="relative p-2.5 sm:p-3 bg-[#FAF4F0]/70">
          <button
            type="button"
            onClick={() => onPreview(template)}
            className="relative w-full block rounded-xl overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#572632]/50"
          >
            <div className="transition-transform duration-500 ease-out group-hover:scale-[1.03]">
              <FrameTemplateBlueprint
                template={template}
                compact={true}
                showSlotHints={false}
              />
            </div>

            {/* Subtle hover title reveal */}
            <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-[#261B1D]/80 via-[#261B1D]/35 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-left pointer-events-none">
              <p className="font-ui text-[10px] tracking-wider uppercase text-[#EBC9CD]">
                {template.subMood}
              </p>
              <p className="font-display text-sm text-[#FAF4F0] leading-snug line-clamp-1">
                {template.name}
              </p>
            </div>
          </button>

          {/* Favourite Heart Button */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.82 }}
            whileHover={{ scale: 1.06 }}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(template.id);
            }}
            aria-label={
              isSaved
                ? `Remove ${template.name} from favourites`
                : `Save ${template.name} to favourites`
            }
            className={`absolute top-4 right-4 h-9 px-2.5 rounded-xl inline-flex items-center gap-1.5 font-ui text-[11px] font-semibold backdrop-blur-md shadow-sm transition-colors cursor-pointer ${
              isSaved
                ? 'bg-[#EBC9CD] text-[#572632]'
                : 'bg-[#FAF4F0]/90 text-[#261B1D] hover:bg-[#FFFFFF]'
            }`}
          >
            <motion.span
              animate={isSaved ? { scale: [1, 1.25, 1] } : { scale: 1 }}
              transition={{ duration: 0.25 }}
              className="inline-flex"
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  isSaved ? 'fill-[#572632] text-[#572632]' : 'text-[#572632]'
                }`}
              />
            </motion.span>
            <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
          </motion.button>
        </div>

        {/* Clean Unboxed Metadata + Use Frame Action */}
        <div className="p-3 sm:p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-ui text-[11px] text-[#261B1D]/60 truncate">
                {template.categories[0]} · {template.subMood}
              </p>
              <button
                type="button"
                onClick={() => onPreview(template)}
                className="text-left w-full cursor-pointer"
              >
                <h3 className="font-display text-sm sm:text-base leading-snug text-[#261B1D] group-hover:text-[#572632] transition-colors mt-0.5 line-clamp-2">
                  {template.name}
                </h3>
              </button>
              {template.featuredCaption && (
                <p className="font-decorative italic text-xs text-[#572632]/75 truncate mt-0.5">
                  “{template.featuredCaption}”
                </p>
              )}
            </div>

            {/* More Menu */}
            <div className="relative shrink-0" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label={`More actions for ${template.name}`}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#261B1D]/60 hover:bg-[#FAF4F0] hover:text-[#261B1D] cursor-pointer"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 bottom-9 z-30 w-44 bg-[#FFFFFF] rounded-xl border border-[#E8D7C9] shadow-xl py-1.5 text-xs font-ui text-[#261B1D]">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onPreview(template);
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-[#FAF4F0] flex items-center gap-2 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#572632]" />
                    <span>Preview Frame</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onUseFrame(template);
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-[#FAF4F0] flex items-center gap-2 font-semibold text-[#572632] cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Use This Frame</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onToggleSave(template.id);
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-[#FAF4F0] flex items-center gap-2 cursor-pointer"
                  >
                    <Heart className="w-3.5 h-3.5 text-[#572632]" />
                    <span>{isSaved ? 'Remove Favourite' : 'Save Favourite'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onFindSimilar(template);
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-[#FAF4F0] cursor-pointer"
                  >
                    More Like This
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="mt-2.5 pt-2.5 border-t border-[#E8D7C9]/70 flex items-center justify-between gap-2">
            <span className="font-ui text-[11px] text-[#261B1D]/55 tabular-nums whitespace-nowrap">
              {template.photoSlotsCount} {template.photoSlotsCount === 1 ? 'photo' : 'photos'}
            </span>
            <button
              type="button"
              onClick={() => onUseFrame(template)}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#572632] hover:bg-[#572632]/90 text-[#FAF4F0] font-ui text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>Use This Frame</span>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.article>
  );
};
