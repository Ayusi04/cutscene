import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Copy, Heart, Music, Sparkles, X } from 'lucide-react';
import { InspirationItem, Moodboard } from '../types/cutscene';
import { EditorialPhoto } from './EditorialArtwork';

interface InspirationModalProps {
  item: InspirationItem | null;
  isSaved: boolean;
  moodboards: Moodboard[];
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onAssignMoodboard: (moodboardId: string, itemId: string) => void;
  onRecreate: (item: InspirationItem) => void;
}

export const InspirationModal: React.FC<InspirationModalProps> = ({
  item,
  isSaved,
  moodboards,
  onClose,
  onToggleSave,
  onAssignMoodboard,
  onRecreate,
}) => {
  const [copiedValue, setCopiedValue] = useState<string | null>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const copyText = (value: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedValue(value);
    setTimeout(() => setCopiedValue(null), 1600);
  };

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-[#261B1D]/65 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FAF4F0] text-[#261B1D] rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-[#E8D7C9] grid grid-cols-1 md:grid-cols-12"
          >
            {/* Left media viewer */}
            <div className="md:col-span-7 bg-[#FFFFFF] p-4 sm:p-6 flex items-center justify-center border-b md:border-b-0 md:border-r border-[#E8D7C9]">
              <div className="w-full max-h-[65vh] overflow-hidden rounded-2xl bg-[#FAF4F0]">
                <EditorialPhoto
                  src={item.imageUrl}
                  alt={item.title}
                  className={`w-full h-full max-h-[65vh] object-cover ${item.imageFilterClass || ''} ${item.cropPosition || 'object-center'}`}
                />
              </div>
            </div>

            {/* Right editorial metadata & actions */}
            <div className="md:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="text-xs font-ui text-[#261B1D]/65 flex items-center gap-2">
                    <span className="font-semibold text-[#572632]">{item.aesthetic}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.secondaryTag}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close detail"
                    className="w-8 h-8 rounded-full bg-[#FFFFFF] border border-[#E8D7C9] hover:bg-[#EBC9CD]/40 text-[#261B1D] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <h2 className="font-display text-2xl sm:text-3xl leading-tight text-[#261B1D] mb-2">
                  {item.title}
                </h2>
                <p className="font-decorative italic text-lg text-[#572632]/85 mb-5">
                  “{item.captionPrompt}”
                </p>

                <div className="py-3.5 border-y border-[#E8D7C9] flex items-center justify-between text-xs font-ui text-[#261B1D]/75 mb-5">
                  <div>
                    <span className="font-semibold text-[#261B1D]">{item.creatorName}</span>
                    <span className="mx-1.5 text-[#261B1D]/40">·</span>
                    <span>{item.creatorHandle}</span>
                  </div>
                  {item.location && <span>{item.location}</span>}
                </div>

                {/* Colour Palette */}
                <div className="mb-5">
                  <p className="font-ui text-xs font-semibold text-[#261B1D]/70 mb-2.5">
                    Scene Palette
                  </p>
                  <div className="flex items-center gap-2.5">
                    {item.palette.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => copyText(hex)}
                        title={`Copy ${hex}`}
                        className="group flex flex-col items-center gap-1 cursor-pointer"
                      >
                        <span
                          className="w-8 h-8 rounded-lg border border-[#261B1D]/15 shadow-xs transition-transform group-hover:scale-105"
                          style={{ backgroundColor: hex }}
                        />
                        <span className="font-mono text-[10px] text-[#261B1D]/65 tabular-nums">
                          {copiedValue === hex ? 'Copied' : hex}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Song pairing */}
                <div className="p-3.5 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[#EBC9CD]/60 flex items-center justify-center shrink-0">
                      <Music className="w-4 h-4 text-[#572632]" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-ui text-xs font-semibold text-[#261B1D] truncate">
                        {item.songPairing.title}
                      </p>
                      <p className="font-body text-xs text-[#261B1D]/65 truncate">
                        {item.songPairing.artist}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(`${item.songPairing.title} — ${item.songPairing.artist}`)}
                    className="p-2 rounded-lg hover:bg-[#FAF4F0] text-[#261B1D]/70 cursor-pointer shrink-0"
                    title="Copy track title"
                  >
                    {copiedValue?.includes(item.songPairing.title) ? (
                      <Check className="w-3.5 h-3.5 text-[#572632]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {/* Add to Moodboard */}
                {moodboards.length > 0 && (
                  <div className="mb-4">
                    <p className="font-ui text-xs font-semibold text-[#261B1D]/70 mb-2">
                      Add to Moodboard
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {moodboards.map((mb) => {
                        const inBoard = mb.inspirationIds.includes(item.id);
                        return (
                          <button
                            key={mb.id}
                            type="button"
                            onClick={() => onAssignMoodboard(mb.id, item.id)}
                            className={`px-3 py-1.5 rounded-lg font-ui text-xs font-medium transition-colors cursor-pointer ${
                              inBoard
                                ? 'bg-[#EBC9CD] text-[#572632] font-semibold'
                                : 'bg-[#FFFFFF] border border-[#E8D7C9] text-[#261B1D]/75 hover:border-[#C58D98]'
                            }`}
                          >
                            {inBoard ? `✓ ${mb.name}` : `+ ${mb.name}`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onToggleSave(item.id)}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-ui text-xs font-semibold transition-colors cursor-pointer ${
                    isSaved
                      ? 'bg-[#EBC9CD] text-[#572632]'
                      : 'bg-[#FFFFFF] border border-[#E8D7C9] text-[#261B1D] hover:bg-[#EBC9CD]/25'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#572632] text-[#572632]' : 'text-[#572632]'}`} />
                  <span>{isSaved ? 'Saved' : 'Save Inspiration'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onRecreate(item);
                    onClose();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold hover:bg-[#572632]/90 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Recreate This Look</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
