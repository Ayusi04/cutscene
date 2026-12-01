import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Bookmark, Eye, MoreVertical, Sparkles } from 'lucide-react';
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
  const menuRef = useRef<HTMLDivElement>(null);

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

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        delay: Math.min(index * 0.03, 0.24),
        ease: [0.16, 1, 0.3, 1],
      }}
      className="break-inside-avoid mb-4 sm:mb-5 group"
    >
      <div className="bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#352C2A]/10 shadow-[0_2px_12px_rgba(53,44,42,0.04)] hover:shadow-[0_12px_28px_rgba(53,44,42,0.1)] transition-shadow duration-200">
        {/* Interactive Frame Preview Canvas */}
        <div className="relative p-2.5 sm:p-3 bg-[#FAF7F0]/55">
          <button
            type="button"
            onClick={() => onPreview(template)}
            className="w-full block rounded-xl overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#352C2A]/50 transition-transform duration-300 group-hover:scale-[1.015]"
          >
            <FrameTemplateBlueprint template={template} compact={true} showSlotHints={true} />
          </button>

          {/* Animated Save Button */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.86 }}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(template.id);
            }}
            aria-label={isSaved ? `Unsave ${template.name}` : `Save ${template.name}`}
            className={`absolute top-4 right-4 h-9 px-2.5 rounded-xl inline-flex items-center gap-1 font-ui text-[11px] font-semibold backdrop-blur-md shadow-sm transition-colors cursor-pointer ${
              isSaved
                ? 'bg-[#E8C9CC] text-[#352C2A]'
                : 'bg-[#FAF7F0]/92 text-[#352C2A] hover:bg-[#FFFFFF]'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#352C2A]' : ''}`} />
            <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
          </motion.button>
        </div>

        {/* Clean Metadata + Actions */}
        <div className="p-3 sm:p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-ui text-[11px] text-[#352C2A]/60 truncate">
                {template.occasionTags[0]} · {template.aestheticTags[0]}
              </p>
              <button
                type="button"
                onClick={() => onPreview(template)}
                className="text-left w-full cursor-pointer"
              >
                <h3 className="font-display text-sm sm:text-base leading-snug text-[#352C2A] group-hover:text-[#352C2A]/80 mt-0.5 line-clamp-2">
                  {template.name}
                </h3>
              </button>
            </div>

            {/* Three-dot Menu */}
            <div className="relative shrink-0" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label={`More actions for ${template.name}`}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#352C2A]/65 hover:bg-[#FAF7F0] hover:text-[#352C2A] cursor-pointer"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 bottom-9 z-30 w-44 bg-[#FFFFFF] rounded-xl border border-[#352C2A]/12 shadow-lg py-1.5 text-xs font-ui text-[#352C2A]">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onPreview(template);
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-[#FAF7F0] flex items-center gap-2 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Open Preview</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onUseFrame(template);
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-[#FAF7F0] flex items-center gap-2 font-semibold cursor-pointer"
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
                    className="w-full text-left px-3.5 py-2 hover:bg-[#FAF7F0] flex items-center gap-2 cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{isSaved ? 'Remove Favourite' : 'Save to Favourites'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onFindSimilar(template);
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-[#FAF7F0] cursor-pointer"
                  >
                    Similar Style
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="mt-2.5 pt-2.5 border-t border-[#352C2A]/8 flex items-center justify-between gap-2">
            <span className="font-ui text-[11px] text-[#352C2A]/55 tabular-nums whitespace-nowrap">
              {template.photoSlotsCount} {template.photoSlotsCount === 1 ? 'slot' : 'slots'}
            </span>
            <button
              type="button"
              onClick={() => onUseFrame(template)}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#352C2A] hover:bg-[#352C2A]/90 text-[#FAF7F0] font-ui text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>Use This Frame</span>
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
};
