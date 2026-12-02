import React, { useState } from 'react';
import { Download, Eye, Image as ImageIcon, Music, Sparkles, Trash2, X } from 'lucide-react';
import { NavPage, StudioCreation } from '../types/cutscene';
import { triggerDownload } from '../utils/canvasExport';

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
  const [previewItem, setPreviewItem] = useState<StudioCreation | null>(null);

  return (
    <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-8 pt-8 pb-24 md:pb-16">
      <div className="pb-6 border-b border-[#E8D7C9] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-decorative italic text-lg text-[#572632] mb-1">
            Your Finished Pictures
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-[#261B1D]">
            My Creations
          </h1>
          <p className="font-body text-sm sm:text-base text-[#261B1D]/70 mt-2">
            Framed photographs saved from your studio, ready to download anytime.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('explore')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer self-start sm:self-auto hover:bg-[#572632]/90"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Create Another Frame</span>
        </button>
      </div>

      <div className="pt-8">
        {creations.length === 0 ? (
          <div className="bg-[#FFFFFF] rounded-3xl border border-[#E8D7C9] p-12 text-center max-w-xl mx-auto">
            <ImageIcon className="w-8 h-8 text-[#C58D98] mx-auto mb-3" />
            <h2 className="font-display text-2xl text-[#261B1D] mb-2">
              No saved creations yet
            </h2>
            <p className="font-body text-sm text-[#261B1D]/65 mb-6">
              Pick a frame, add your photograph, generate a caption & song, and tap Save Creation to keep it here.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="px-5 py-2.5 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer"
            >
              Explore Pretty Frames
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {creations.map((cr) => (
              <div
                key={cr.id}
                className="bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#E8D7C9] shadow-[0_6px_22px_rgba(38,27,29,0.05)] flex flex-col justify-between"
              >
                <button
                  type="button"
                  onClick={() => setPreviewItem(cr)}
                  className="aspect-[4/5] bg-[#FAF4F0] overflow-hidden relative group cursor-pointer"
                >
                  <img
                    src={cr.dataUrl}
                    alt={cr.title}
                    className="w-full h-full object-contain p-3 transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-[#261B1D]/75 text-[#FAF4F0] font-ui text-[10px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    <span>Preview</span>
                  </span>
                </button>

                <div className="p-4 border-t border-[#E8D7C9]/70 space-y-2.5">
                  <div>
                    <p className="font-ui text-[11px] text-[#572632]/75">
                      {cr.category} · {cr.createdAt}
                    </p>
                    <h3 className="font-display text-lg text-[#261B1D] truncate">
                      {cr.title}
                    </h3>
                    {cr.selectedCaption && (
                      <p className="font-decorative italic text-sm text-[#261B1D]/75 truncate mt-0.5">
                        “{cr.selectedCaption}”
                      </p>
                    )}
                    {cr.selectedSong && (
                      <p className="font-ui text-[11px] text-[#261B1D]/60 truncate mt-1 flex items-center gap-1">
                        <Music className="w-3 h-3 text-[#572632] shrink-0" />
                        <span className="truncate">{cr.selectedSong}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        triggerDownload(cr.dataUrl, `cutscene-${cr.frameId}.png`)
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer hover:bg-[#572632]/90"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PNG</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCreation(cr.id)}
                      aria-label="Delete creation"
                      className="p-2 rounded-xl bg-[#FAF4F0] hover:bg-[#EBC9CD] text-[#572632] cursor-pointer border border-[#E8D7C9]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* High-res Creation Preview Modal */}
      {previewItem && (
        <div
          onClick={() => setPreviewItem(null)}
          className="fixed inset-0 z-50 bg-[#261B1D]/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FAF4F0] rounded-3xl max-w-lg w-full p-5 sm:p-6 border border-[#E8D7C9] shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="min-w-0">
                <p className="font-ui text-[11px] text-[#572632]">
                  {previewItem.category} · {previewItem.createdAt}
                </p>
                <h2 className="font-display text-xl text-[#261B1D] truncate">
                  {previewItem.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Close preview"
                className="w-8 h-8 rounded-full bg-[#FFFFFF] border border-[#E8D7C9] flex items-center justify-center text-[#261B1D] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#FFFFFF] rounded-2xl p-3 border border-[#E8D7C9] max-h-[62vh] flex items-center justify-center overflow-hidden">
              <img
                src={previewItem.dataUrl}
                alt={previewItem.title}
                className="max-h-[56vh] w-auto object-contain rounded-lg"
              />
            </div>

            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() =>
                  triggerDownload(
                    previewItem.dataUrl,
                    `cutscene-${previewItem.frameId}.png`
                  )
                }
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download High-Quality PNG</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
