import React from 'react';
import { motion } from 'motion/react';
import { Bookmark, Sparkles } from 'lucide-react';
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
  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.35,
        delay: Math.min(index * 0.035, 0.25),
        ease: [0.16, 1, 0.3, 1],
      }}
      className="break-inside-avoid mb-6 group"
    >
      <div className="bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#352C2A]/8 shadow-[0_2px_14px_rgba(53,44,42,0.04)] hover:shadow-[0_10px_28px_rgba(53,44,42,0.09)] transition-shadow duration-200">
        {/* Image Container */}
        <div className={`relative w-full overflow-hidden bg-[#FAF7F0] ${ASPECT_CLASSES[item.aspect]}`}>
          <button
            type="button"
            onClick={() => onOpenDetail(item)}
            className="w-full h-full block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#352C2A]/50"
          >
            <EditorialPhoto
              src={item.imageUrl}
              alt={item.title}
              fallbackTitle={item.title}
              className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${item.imageFilterClass || ''} ${item.cropPosition || 'object-center'}`}
            />
          </button>

          {/* Animated Save Button */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.86 }}
            whileHover={{ scale: 1.06 }}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(item.id);
            }}
            aria-label={isSaved ? `Remove ${item.title} from saved` : `Save ${item.title}`}
            className={`absolute top-3 right-3 h-10 px-3 rounded-xl inline-flex items-center gap-1.5 font-ui text-xs font-semibold backdrop-blur-md transition-colors duration-150 cursor-pointer shadow-sm ${
              isSaved
                ? 'bg-[#E8C9CC] text-[#352C2A]'
                : 'bg-[#FAF7F0]/90 text-[#352C2A] hover:bg-[#FFFFFF]'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#352C2A]' : ''}`} />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </motion.button>
        </div>

        {/* Clean Unboxed Metadata & Action Footer */}
        <div className="p-4">
          <div className="flex items-center gap-1.5 text-xs font-ui text-[#352C2A]/60 mb-1.5">
            <span className="font-semibold text-[#352C2A]/85">{item.aesthetic}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{item.secondaryTag}</span>
          </div>

          <button
            type="button"
            onClick={() => onOpenDetail(item)}
            className="text-left w-full cursor-pointer"
          >
            <h3 className="font-display text-lg leading-snug text-[#352C2A] group-hover:text-[#352C2A]/80 transition-colors">
              {item.title}
            </h3>
          </button>

          <div className="mt-3 pt-3 border-t border-[#352C2A]/8 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-ui text-xs font-medium text-[#352C2A]/75 truncate">
                {item.creatorName}
              </p>
              <p className="font-body text-[11px] text-[#352C2A]/50 truncate">
                {item.creatorHandle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onRecreate(item)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF7F0] hover:bg-[#F2E6B9] text-[#352C2A] border border-[#352C2A]/12 font-ui text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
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
