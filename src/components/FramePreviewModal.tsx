import React, { useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bookmark, Camera, Layers, Sparkles, X } from 'lucide-react';
import { DISCOVER_FRAME_TEMPLATES } from '../data/discoverFrames';
import { DiscoverFrameTemplate } from '../types/cutscene';
import { FrameTemplateBlueprint } from './FrameTemplateBlueprint';

interface FramePreviewModalProps {
  template: DiscoverFrameTemplate | null;
  isSaved: boolean;
  onClose: () => void;
  onSelectTemplate: (template: DiscoverFrameTemplate) => void;
  onToggleSave: (id: string) => void;
  onUseFrame: (template: DiscoverFrameTemplate) => void;
}

export const FramePreviewModal: React.FC<FramePreviewModalProps> = ({
  template,
  isSaved,
  onClose,
  onSelectTemplate,
  onToggleSave,
  onUseFrame,
}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const similarTemplates = useMemo(() => {
    if (!template) return [];
    return DISCOVER_FRAME_TEMPLATES.filter((t) => {
      if (t.id === template.id) return false;
      const sameOccasion = t.occasionGroup === template.occasionGroup;
      const sharedAesthetic = t.aestheticTags.some((a) =>
        template.aestheticTags.includes(a)
      );
      return sameOccasion || sharedAesthetic;
    }).slice(0, 4);
  }, [template]);

  return (
    <AnimatePresence>
      {template && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-[#352C2A]/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FAF7F0] text-[#352C2A] rounded-2xl max-w-5xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-[#352C2A]/12"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left: Large Frame Blueprint Preview */}
              <div className="lg:col-span-6 bg-[#FFFFFF] p-5 sm:p-8 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-[#352C2A]/10">
                <div className="w-full max-w-[380px] rounded-xl overflow-hidden shadow-[0_14px_34px_rgba(53,44,42,0.12)]">
                  <FrameTemplateBlueprint
                    template={template}
                    compact={false}
                    showSlotHints={true}
                  />
                </div>
              </div>

              {/* Right: Template Metadata & Actions */}
              <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="text-xs font-ui text-[#352C2A]/65 flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-[#352C2A]">
                        {template.occasionTags[0]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{template.aestheticTags.join(' / ')}</span>
                    </div>
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Close frame preview"
                      className="p-2 rounded-lg hover:bg-[#352C2A]/8 text-[#352C2A]/75 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl text-[#352C2A] leading-tight">
                    {template.name}
                  </h2>

                  <p className="font-body text-sm text-[#352C2A]/75 mt-3 leading-relaxed">
                    {template.description}
                  </p>

                  {/* Template Specifications (clean unboxed text) */}
                  <div className="grid grid-cols-2 gap-4 py-4 my-5 border-y border-[#352C2A]/10 text-xs font-ui">
                    <div className="flex items-center gap-2 text-[#352C2A]/80">
                      <Camera className="w-4 h-4 text-[#352C2A]/60" />
                      <span className="tabular-nums">
                        {template.photoSlotsCount}{' '}
                        {template.photoSlotsCount === 1 ? 'Photo Slot' : 'Photo Slots'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[#352C2A]/80">
                      <Layers className="w-4 h-4 text-[#352C2A]/60" />
                      <span className="capitalize">{template.layoutType.replace('-', ' ')}</span>
                    </div>
                    <div className="col-span-2 text-[#352C2A]/70">
                      <span className="font-semibold text-[#352C2A]">Occasions: </span>
                      {template.occasionTags.join(' · ')}
                    </div>
                    <div className="col-span-2 text-[#352C2A]/70">
                      <span className="font-semibold text-[#352C2A]">Style: </span>
                      {template.decorativeStyle}
                    </div>
                  </div>

                  {/* Primary & Save Actions */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onUseFrame(template);
                        onClose();
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#352C2A] hover:bg-[#352C2A]/90 text-[#FAF7F0] font-ui text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Use This Frame</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleSave(template.id)}
                      className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-ui text-sm font-semibold transition-colors cursor-pointer ${
                        isSaved
                          ? 'bg-[#E8C9CC] text-[#352C2A]'
                          : 'bg-[#FFFFFF] border border-[#352C2A]/15 text-[#352C2A] hover:bg-[#FAF7F0]'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#352C2A]' : ''}`} />
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>
                </div>

                {/* Similar Frames */}
                {similarTemplates.length > 0 && (
                  <div className="pt-4 border-t border-[#352C2A]/10">
                    <h3 className="font-ui text-xs font-semibold text-[#352C2A]/70 mb-3">
                      Similar Frames You May Like
                    </h3>
                    <div className="grid grid-cols-4 gap-2.5">
                      {similarTemplates.map((sim) => (
                        <button
                          key={sim.id}
                          type="button"
                          onClick={() => onSelectTemplate(sim)}
                          className="text-left group cursor-pointer"
                        >
                          <div className="rounded-lg overflow-hidden border border-[#352C2A]/10 group-hover:border-[#352C2A]/40 transition-colors">
                            <FrameTemplateBlueprint
                              template={sim}
                              compact={true}
                              showSlotHints={false}
                            />
                          </div>
                          <p className="font-ui text-[11px] text-[#352C2A] truncate mt-1">
                            {sim.name}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
