import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Heart, Sparkles } from 'lucide-react';
import { AspectShape, InspirationItem } from '../types/cutscene';
import { EditorialPhoto } from './EditorialArtwork';

interface InspirationCardProps {
  item: InspirationItem;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onOpenDetail: (item: InspirationItem) => void;
  onRecreate: (item: InspirationItem) => void;
  ctaLabel?: string;
  index?: number;
}

const ASPECT_CLASSES: Record<AspectShape, string> = {
  tall: 'aspect-[2/3]',
  portrait: 'aspect-[3/4]',
  square: 'aspect-square',
  landscape: 'aspect-[4/3]',
  wide: 'aspect-[16/10]',
};

export const InspirationCard: React.FC<InspirationCardProps> = ({
  item,
  isSaved,
  onToggleSave,
  onOpenDetail,
  onRecreate,
  ctaLabel = 'Create Similar',
  index = 0,
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      whileHover={prefersReduced ? undefined : { y: -4 }}
      transition={{
        duration: 0.35,
        delay: Math.min(index * 0.035, 0.25),
        ease: [0.16, 1, 0.3, 1],
      }}
      className="break-inside-avoid mb-5 sm:mb-6 group"
    >
      <div className="bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#E8D7C9]/90 shadow-[0_4px_18px_rgba(38,27,29,0.04)] hover:shadow-[0_14px_32px_rgba(87,38,50,0.11)] transition-shadow duration-300">
        {/* Image Container */}
        <div className={`relative w-full overflow-hidden bg-[#FAF4F0] ${ASPECT_CLASSES[item.aspect]}`}>
          <button
            type="button"
            onClick={() => onOpenDetail(item)}
            className="w-full h-full block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#572632]/50"
          >
            <EditorialPhoto
              src={item.imageUrl}
              alt={item.title}
              fallbackTitle={item.title}
              className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] ${item.imageFilterClass || ''} ${item.cropPosition || 'object-center'}`}
            />
          </button>

          {/* Animated Save Button */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.84 }}
            whileHover={{ scale: 1.06 }}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(item.id);
            }}
            aria-label={isSaved ? `Remove ${item.title} from saved` : `Save ${item.title}`}
            className={`absolute top-3 right-3 h-9 px-2.5 rounded-xl inline-flex items-center gap-1.5 font-ui text-[11px] font-semibold backdrop-blur-md transition-colors duration-150 cursor-pointer shadow-sm ${
              isSaved
                ? 'bg-[#EBC9CD] text-[#572632]'
                : 'bg-[#FAF4F0]/90 text-[#261B1D] hover:bg-[#FFFFFF]'
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                isSaved ? 'fill-[#572632] text-[#572632]' : 'text-[#572632]'
              }`}
            />
            <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
          </motion.button>
        </div>

        {/* Clean Unboxed Metadata & Action Footer */}
        <div className="p-3.5 sm:p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-ui text-[#261B1D]/60 mb-1">
            <span className="font-semibold text-[#572632]">{item.aesthetic}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{item.secondaryTag}</span>
          </div>

          <button
            type="button"
            onClick={() => onOpenDetail(item)}
            className="text-left w-full cursor-pointer"
          >
            <h3 className="font-display text-base sm:text-lg leading-snug text-[#261B1D] group-hover:text-[#572632] transition-colors line-clamp-2">
              {item.title}
            </h3>
          </button>

          <div className="mt-3 pt-2.5 border-t border-[#E8D7C9]/70 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-ui text-xs font-medium text-[#261B1D]/75 truncate">
                {item.creatorName}
              </p>
              <p className="font-body text-[11px] text-[#261B1D]/50 truncate">
                {item.creatorHandle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onRecreate(item)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FAF4F0] hover:bg-[#EBC9CD]/45 text-[#572632] border border-[#E8D7C9] font-ui text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>{ctaLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
};
