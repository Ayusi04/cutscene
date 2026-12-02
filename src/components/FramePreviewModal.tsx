import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Camera, Heart, Layers, Sparkles, Upload, X } from 'lucide-react';
import { DISCOVER_FRAME_TEMPLATES } from '../data/discoverFrames';
import { DiscoverFrameTemplate } from '../types/cutscene';
import { FrameTemplateBlueprint } from './FrameTemplateBlueprint';
import { fileToDataUrl } from '../utils/canvasExport';

interface FramePreviewModalProps {
  template: DiscoverFrameTemplate | null;
  isSaved: boolean;
  onClose: () => void;
  onSelectTemplate: (template: DiscoverFrameTemplate) => void;
  onToggleSave: (id: string) => void;
  onUseFrame: (template: DiscoverFrameTemplate, initialPhotoUrl?: string) => void;
}

export const FramePreviewModal: React.FC<FramePreviewModalProps> = ({
  template,
  isSaved,
  onClose,
  onSelectTemplate,
  onToggleSave,
  onUseFrame,
}) => {
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const [uploadedPhotoPreview, setUploadedPhotoPreview] = useState<string | null>(null);

  useEffect(() => {
    setUploadedPhotoPreview(null);
  }, [template?.id]);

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
      const sharedCollection = t.collectionCategories.some((c) =>
        template.collectionCategories.includes(c)
      );
      const sameOccasion = t.occasionGroup === template.occasionGroup;
      const sharedAesthetic = t.aestheticTags.some((a) =>
        template.aestheticTags.includes(a)
      );
      return sharedCollection || sameOccasion || sharedAesthetic;
    }).slice(0, 4);
  }, [template]);

  const handleDirectUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !template) return;
    const dataUrl = await fileToDataUrl(file);
    setUploadedPhotoPreview(dataUrl);
    e.target.value = '';
  };

  return (
    <AnimatePresence>
      {template && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-[#261B1D]/65 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FAF4F0] text-[#261B1D] rounded-3xl max-w-5xl w-full max-h-[92vh] overflow-y-auto shadow-[0_28px_80px_rgba(38,27,29,0.28)] border border-[#E8D7C9]"
          >
            <input
              ref={uploadInputRef}
              type="file"
              accept="image/*"
              onChange={handleDirectUpload}
              className="hidden"
            />

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left: Large Frame Preview (with instant uploaded photo preview if selected) */}
              <div className="lg:col-span-6 bg-[#FFFFFF] p-5 sm:p-8 flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-[#E8D7C9]">
                <div className="w-full max-w-[380px] rounded-2xl overflow-hidden shadow-[0_18px_42px_rgba(38,27,29,0.13)] border border-[#E8D7C9]/70">
                  <FrameTemplateBlueprint
                    template={template}
                    compact={false}
                    showSlotHints={!uploadedPhotoPreview}
                    overrideFirstPhoto={uploadedPhotoPreview || undefined}
                  />
                </div>

                {uploadedPhotoPreview && (
                  <div className="mt-3 flex items-center gap-3 text-xs font-ui">
                    <span className="text-[#572632] font-semibold">
                      Your photo is previewed in Slot 1
                    </span>
                    <button
                      type="button"
                      onClick={() => setUploadedPhotoPreview(null)}
                      className="text-[#261B1D]/60 hover:text-[#261B1D] underline cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                )}
              </div>

              {/* Right: Template Metadata, Upload & Actions */}
              <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="text-xs font-ui text-[#261B1D]/65 flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-[#572632]">
                        {template.collectionCategories[0] || template.occasionTags[0]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{template.aestheticTags.join(' / ')}</span>
                    </div>
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Close frame preview"
                      className="w-8 h-8 rounded-full bg-[#FFFFFF] border border-[#E8D7C9] hover:bg-[#EBC9CD]/40 text-[#261B1D] flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl text-[#261B1D] leading-tight">
                    {template.name}
                  </h2>

                  <p className="font-body text-sm text-[#261B1D]/75 mt-3 leading-relaxed">
                    {template.description}
                  </p>

                  {/* Template Specifications (clean unboxed text) */}
                  <div className="grid grid-cols-2 gap-4 py-4 my-5 border-y border-[#E8D7C9] text-xs font-ui">
                    <div className="flex items-center gap-2 text-[#261B1D]/80">
                      <Camera className="w-4 h-4 text-[#572632]" />
                      <span className="tabular-nums">
                        {template.photoSlotsCount}{' '}
                        {template.photoSlotsCount === 1 ? 'Photo Slot' : 'Photo Slots'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[#261B1D]/80">
                      <Layers className="w-4 h-4 text-[#572632]" />
                      <span className="capitalize">{template.layoutType.replace('-', ' ')}</span>
                    </div>
                    <div className="col-span-2 text-[#261B1D]/75">
                      <span className="font-semibold text-[#261B1D]">Moments: </span>
                      {template.occasionTags.join(' · ')}
                    </div>
                    <div className="col-span-2 text-[#261B1D]/75">
                      <span className="font-semibold text-[#261B1D]">Finish: </span>
                      {template.decorativeStyle}
                    </div>
                  </div>

                  {/* Direct Photo Upload + Use Frame + Favourite Actions */}
                  <div className="space-y-2.5">
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          onUseFrame(template, uploadedPhotoPreview || undefined);
                          onClose();
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#572632] hover:bg-[#572632]/90 text-[#FAF4F0] font-ui text-sm font-semibold transition-colors cursor-pointer shadow-sm"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>
                          {uploadedPhotoPreview ? 'Open with Your Photo' : 'Use This Frame'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => uploadInputRef.current?.click()}
                        className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#E8D7C9]/65 hover:bg-[#E8D7C9] text-[#261B1D] font-ui text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <Upload className="w-4 h-4 text-[#572632]" />
                        <span>Upload Photo</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleSave(template.id)}
                      className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-ui text-xs font-semibold transition-colors cursor-pointer ${
                        isSaved
                          ? 'bg-[#EBC9CD] text-[#572632]'
                          : 'bg-[#FFFFFF] border border-[#E8D7C9] text-[#261B1D] hover:bg-[#EBC9CD]/25'
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          isSaved ? 'fill-[#572632] text-[#572632]' : ''
                        }`}
                      />
                      <span>{isSaved ? 'Saved to Favourites' : 'Save to Favourites'}</span>
                    </button>
                  </div>
                </div>

                {/* Related Designs */}
                {similarTemplates.length > 0 && (
                  <div className="pt-4 border-t border-[#E8D7C9]">
                    <h3 className="font-ui text-xs font-semibold text-[#572632]/80 mb-3">
                      Related Frame Designs
                    </h3>
                    <div className="grid grid-cols-4 gap-2.5">
                      {similarTemplates.map((sim) => (
                        <button
                          key={sim.id}
                          type="button"
                          onClick={() => onSelectTemplate(sim)}
                          className="text-left group cursor-pointer"
                        >
                          <div className="rounded-xl overflow-hidden border border-[#E8D7C9] group-hover:border-[#572632]/50 transition-all group-hover:-translate-y-0.5">
                            <FrameTemplateBlueprint
                              template={sim}
                              compact={true}
                              showSlotHints={false}
                            />
                          </div>
                          <p className="font-ui text-[11px] text-[#261B1D] truncate mt-1.5">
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
