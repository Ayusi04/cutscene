import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Download, Eye, Image as ImageIcon, Music, Sparkles, Trash2, X } from 'lucide-react';
import { NavPage, StudioCreation } from '../types/cutscene';
import { triggerDownload } from '../utils/canvasExport';
import { TactileButton } from '../components/InteractiveMotion';

interface CreationsPageProps {
  creations: StudioCreation[];
  onDeleteCreation: (id: string) => void;
  onNavigate: (page: NavPage) => void;
}

export const CreationsPage: React.FC<CreationsPageProps> = ({
  creations,
  onDeleteCreation,
  onNavigate,
}) => {
  const prefersReduced = useReducedMotion();
  const [previewItem, setPreviewItem] = useState<StudioCreation | null>(null);

  return (
    <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-8 pt-8 pb-24 md:pb-16">
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, x: -18, y: 8 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="pb-6 border-b border-[#E4D7DD] flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div>
          <p className="font-decorative italic text-lg text-[#4E2D58] mb-1">
            Your Finished Pictures
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-[#2B1D30]">
            My Creations
          </h1>
          <p className="font-body text-sm sm:text-base text-[#6C586E] mt-2">
            Framed photographs saved from your studio, ready to download anytime.
          </p>
        </div>

        <TactileButton
          type="button"
          rippleTone="light"
          onClick={() => onNavigate('explore')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4E2D58] hover:bg-[#3B2044] text-[#FAF6F2] font-ui text-xs font-semibold cursor-pointer self-start sm:self-auto"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Create Another Frame</span>
        </TactileButton>
      </motion.div>

      <div className="pt-8">
        {creations.length === 0 ? (
          <div className="bg-[#FFFDFA] rounded-3xl border border-[#E4D7DD] p-12 text-center max-w-xl mx-auto">
            <ImageIcon className="w-8 h-8 text-[#B87386] mx-auto mb-3" />
            <h2 className="font-display text-2xl text-[#2B1D30] mb-2">
              No saved creations yet
            </h2>
            <p className="font-body text-sm text-[#6C586E] mb-6">
              Pick a frame, add your photograph, match a caption &amp; song, and tap Save to keep it here.
            </p>
            <TactileButton
              type="button"
              rippleTone="light"
              onClick={() => onNavigate('explore')}
              className="px-5 py-2.5 rounded-xl bg-[#4E2D58] hover:bg-[#3B2044] text-[#FAF6F2] font-ui text-xs font-semibold cursor-pointer"
            >
              Explore Pretty Frames
            </TactileButton>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {creations.map((cr, idx) => (
              <motion.div
                key={cr.id}
                initial={
                  prefersReduced
                    ? false
                    : { opacity: 0, x: idx % 2 === 0 ? -18 : 18, y: 22 }
                }
                whileInView={prefersReduced ? undefined : { opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                whileHover={prefersReduced ? undefined : { y: -3 }}
                transition={{
                  duration: 0.46,
                  delay: Math.min((idx % 3) * 0.06, 0.18),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="bg-[#FFFDFA] rounded-2xl overflow-hidden border border-[#E4D7DD] shadow-[0_6px_22px_rgba(43,29,48,0.045)] hover:shadow-[0_14px_32px_rgba(78,45,88,0.14)] transition-shadow flex flex-col justify-between"
              >
                <TactileButton
                  type="button"
                  tapScale={0.975}
                  rippleTone="sage"
                  onClick={() => setPreviewItem(cr)}
                  className="aspect-[4/5] w-full bg-[#F5ECE9] overflow-hidden relative group cursor-pointer block"
                >
                  <img
                    src={cr.dataUrl}
                    alt={cr.title}
                    className="w-full h-full object-contain p-3 transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-[#2B1D30]/85 text-[#FAF6F2] font-ui text-[10px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    <span>Preview</span>
                  </span>
                </TactileButton>

                <div className="p-4 border-t border-[#E4D7DD]/75 space-y-2.5">
                  <div>
                    <p className="font-ui text-[11px] text-[#4E2D58]">
                      {cr.category} · {cr.createdAt}
                    </p>
                    <h3 className="font-display text-lg text-[#2B1D30] truncate">
                      {cr.title}
                    </h3>
                    {cr.selectedCaption && (
                      <p className="font-decorative italic text-sm text-[#6C586E] truncate mt-0.5">
                        “{cr.selectedCaption}”
                      </p>
                    )}
                    {cr.selectedSong && (
                      <p className="font-ui text-[11px] text-[#6C586E] truncate mt-1 flex items-center gap-1">
                        <Music className="w-3 h-3 text-[#4E2D58] shrink-0" />
                        <span className="truncate">{cr.selectedSong}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <TactileButton
                      type="button"
                      rippleTone="light"
                      onClick={() =>
                        triggerDownload(cr.dataUrl, `cutscene-${cr.frameId}.png`)
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#4E2D58] hover:bg-[#3B2044] text-[#FAF6F2] font-ui text-xs font-semibold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PNG</span>
                    </TactileButton>
                    <TactileButton
                      type="button"
                      tapScale={0.9}
                      rippleTone="lavender"
                      onClick={() => onDeleteCreation(cr.id)}
                      aria-label="Delete creation"
                      className="p-2 rounded-xl bg-[#FAF6F2] hover:bg-[#EAE0EF] text-[#68436E] cursor-pointer border border-[#E4D7DD]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </TactileButton>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* High-res Creation Preview Modal */}
      <AnimatePresence>
        {previewItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setPreviewItem(null)}
            className="fixed inset-0 z-50 bg-[#2B1D30]/65 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: 18, scale: 0.94, filter: 'blur(10px)' }
              }
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: 12, scale: 0.95, filter: 'blur(8px)' }
              }
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#FAF6F2] rounded-3xl max-w-lg w-full p-5 sm:p-6 border border-[#E4D7DD] shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="min-w-0">
                  <p className="font-ui text-[11px] text-[#4E2D58]">
                    {previewItem.category} · {previewItem.createdAt}
                  </p>
                  <h2 className="font-display text-xl text-[#2B1D30] truncate">
                    {previewItem.title}
                  </h2>
                </div>
                <TactileButton
                  type="button"
                  tapScale={0.88}
                  rippleTone="dark"
                  onClick={() => setPreviewItem(null)}
                  aria-label="Close preview"
                  className="w-8 h-8 rounded-full bg-[#FFFDFA] border border-[#E4D7DD] flex items-center justify-center text-[#2B1D30] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </TactileButton>
              </div>

              <div className="bg-[#FFFDFA] rounded-2xl p-3 border border-[#E4D7DD] max-h-[62vh] flex items-center justify-center overflow-hidden">
                <img
                  src={previewItem.dataUrl}
                  alt={previewItem.title}
                  className="max-h-[56vh] w-auto object-contain rounded-lg"
                />
              </div>

              <div className="mt-4 flex gap-2.5">
                <TactileButton
                  type="button"
                  rippleTone="light"
                  onClick={() =>
                    triggerDownload(
                      previewItem.dataUrl,
                      `cutscene-${previewItem.frameId}.png`
                    )
                  }
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4E2D58] hover:bg-[#3B2044] text-[#FAF6F2] font-ui text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download High-Quality PNG</span>
                </TactileButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
