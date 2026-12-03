import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Camera,
  Check,
  FolderPlus,
  Heart,
  Layers,
  Plus,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { getRelatedFrames } from '../data/discoverFrames';
import { DiscoverFrameTemplate, PersonalCollection } from '../types/cutscene';
import { FrameTemplateBlueprint } from './FrameTemplateBlueprint';
import { fileToDataUrl } from '../utils/canvasExport';
import { TactileButton } from './InteractiveMotion';

interface FramePreviewModalProps {
  template: DiscoverFrameTemplate | null;
  isSaved: boolean;
  collections?: PersonalCollection[];
  onClose: () => void;
  onSelectTemplate: (template: DiscoverFrameTemplate) => void;
  onToggleSave: (id: string) => void;
  onUseFrame: (template: DiscoverFrameTemplate, initialPhotoUrl?: string) => void;
  onToggleFrameInCollection?: (collectionId: string, frameId: string) => void;
  onCreateCollection?: (name: string, initialFrameId?: string) => void;
}

export const FramePreviewModal: React.FC<FramePreviewModalProps> = ({
  template,
  isSaved,
  collections = [],
  onClose,
  onSelectTemplate,
  onToggleSave,
  onUseFrame,
  onToggleFrameInCollection,
  onCreateCollection,
}) => {
  const prefersReduced = useReducedMotion();
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const [uploadedPhotoPreview, setUploadedPhotoPreview] = useState<string | null>(
    null
  );
  const [collectionPickerOpen, setCollectionPickerOpen] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');

  useEffect(() => {
    setUploadedPhotoPreview(null);
    setCollectionPickerOpen(false);
    setNewCollectionName('');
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
    return getRelatedFrames(template, 4);
  }, [template]);

  const handleDirectUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !template) return;
    const dataUrl = await fileToDataUrl(file);
    setUploadedPhotoPreview(dataUrl);
    e.target.value = '';
  };

  const handleCreateCol = (e: React.FormEvent) => {
    e.preventDefault();
    if (!template || !newCollectionName.trim() || !onCreateCollection) return;
    onCreateCollection(newCollectionName, template.id);
    setNewCollectionName('');
  };

  return (
    <AnimatePresence>
      {template && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 bg-[#302C2A]/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 20, scale: 0.94, filter: 'blur(10px)' }
            }
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.95, filter: 'blur(8px)' }
            }
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#F8F6F0] text-[#302C2A] rounded-3xl max-w-5xl w-full max-h-[92vh] overflow-y-auto shadow-[0_28px_80px_rgba(48,44,42,0.26)] border border-[#DDD5C7]"
          >
            <input
              ref={uploadInputRef}
              type="file"
              accept="image/*"
              onChange={handleDirectUpload}
              className="hidden"
            />

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left: Large Frame Preview with smooth template crossfade */}
              <div className="lg:col-span-6 bg-[#FFFEFA] p-5 sm:p-8 flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-[#DDD5C7]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={template.id}
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.96, filter: 'blur(6px)' }
                    }
                    animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.97, filter: 'blur(4px)' }
                    }
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full max-w-[380px] rounded-2xl overflow-hidden shadow-[0_0_30px_rgba(168,185,171,0.22),0_18px_42px_rgba(48,44,42,0.12)] border border-[#DDD5C7]/80"
                  >
                    <FrameTemplateBlueprint
                      template={template}
                      compact={false}
                      showSlotHints={!uploadedPhotoPreview}
                      overrideFirstPhoto={uploadedPhotoPreview || undefined}
                    />
                  </motion.div>
                </AnimatePresence>

                {uploadedPhotoPreview && (
                  <div className="mt-3 flex items-center gap-3 text-xs font-ui">
                    <span className="text-[#4A5F5C] font-semibold">
                      Your photo preview is ready
                    </span>
                    <TactileButton
                      type="button"
                      tapScale={0.94}
                      rippleTone="dark"
                      onClick={() => setUploadedPhotoPreview(null)}
                      className="text-[#6C635E] hover:text-[#302C2A] underline cursor-pointer px-1.5 py-0.5 rounded"
                    >
                      Reset
                    </TactileButton>
                  </div>
                )}
              </div>

              {/* Right: Frame Metadata, Actions, Collections & More Like This */}
              <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="text-xs font-ui text-[#6C635E] flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-[#5D4F63]">
                        {template.categories[0]} · {template.subMood}
                      </span>
                    </div>
                    <TactileButton
                      type="button"
                      tapScale={0.86}
                      rippleTone="dark"
                      onClick={onClose}
                      aria-label="Close frame preview"
                      className="w-8 h-8 rounded-full bg-[#FFFEFA] border border-[#DDD5C7] hover:bg-[#EFE9DC] text-[#302C2A] flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </TactileButton>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl text-[#302C2A] leading-tight text-balance">
                    {template.name}
                  </h2>

                  {template.featuredCaption && (
                    <p className="font-decorative italic text-lg text-[#5D4F63] mt-1.5">
                      “{template.featuredCaption}”
                    </p>
                  )}

                  <p className="font-body text-sm text-[#6C635E] mt-2.5 leading-relaxed">
                    {template.description}
                  </p>

                  {/* Specifications */}
                  <div className="grid grid-cols-2 gap-4 py-4 my-5 border-y border-[#DDD5C7] text-xs font-ui">
                    <div className="flex items-center gap-2 text-[#302C2A]/85">
                      <Camera className="w-4 h-4 text-[#4A5F5C]" />
                      <span className="tabular-nums">
                        {template.photoSlotsCount}{' '}
                        {template.photoSlotsCount === 1 ? 'Photo Slot' : 'Photo Slots'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[#302C2A]/85">
                      <Layers className="w-4 h-4 text-[#4A5F5C]" />
                      <span className="capitalize">{template.layoutType.replace('-', ' ')}</span>
                    </div>
                    <div className="col-span-2 text-[#6C635E]">
                      <span className="font-semibold text-[#302C2A]">Finish: </span>
                      {template.decorativeStyle}
                    </div>
                  </div>

                  {/* Primary Actions */}
                  <div className="space-y-2.5">
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <TactileButton
                        type="button"
                        rippleTone="light"
                        hoverScale={1.015}
                        onClick={() => {
                          onUseFrame(template, uploadedPhotoPreview || undefined);
                          onClose();
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#4A5F5C] hover:bg-[#3A4D4A] text-[#FAF8F4] font-ui text-sm font-semibold transition-colors cursor-pointer shadow-sm whitespace-nowrap shrink-0"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>
                          {uploadedPhotoPreview ? 'Open with Your Photo' : 'Select Frame'}
                        </span>
                      </TactileButton>

                      <TactileButton
                        type="button"
                        rippleTone="sage"
                        onClick={() => uploadInputRef.current?.click()}
                        className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#EFE9DC] hover:bg-[#E7DFE9]/65 text-[#302C2A] font-ui text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Upload className="w-4 h-4 text-[#4A5F5C]" />
                        <span>Upload Photo</span>
                      </TactileButton>
                    </div>

                    <div className="flex gap-2">
                      <TactileButton
                        type="button"
                        rippleTone="lavender"
                        onClick={() => onToggleSave(template.id)}
                        className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-ui text-xs font-semibold transition-colors cursor-pointer ${
                          isSaved
                            ? 'bg-[#E7DFE9] text-[#5D4F63]'
                            : 'bg-[#FFFEFA] border border-[#DDD5C7] text-[#302C2A] hover:bg-[#EFE9DC]/65'
                        }`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            isSaved ? 'fill-[#6D4C5D] text-[#6D4C5D]' : ''
                          }`}
                        />
                        <span>{isSaved ? 'Saved to Favourites' : 'Save Favourite'}</span>
                      </TactileButton>

                      {onToggleFrameInCollection && (
                        <TactileButton
                          type="button"
                          rippleTone="sage"
                          onClick={() => setCollectionPickerOpen((o) => !o)}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FFFEFA] border border-[#DDD5C7] hover:border-[#4A5F5C]/45 text-[#302C2A] font-ui text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <FolderPlus className="w-3.5 h-3.5 text-[#4A5F5C]" />
                          <span>Add to Collection</span>
                        </TactileButton>
                      )}
                    </div>

                    <AnimatePresence>
                      {collectionPickerOpen && onToggleFrameInCollection && (
                        <motion.div
                          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
                          transition={{ duration: 0.18 }}
                          className="p-3.5 rounded-2xl bg-[#FFFEFA] border border-[#DDD5C7] space-y-2.5"
                        >
                          <p className="font-ui text-[11px] font-semibold text-[#5D4F63]">
                            Save to Personal Collection
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {collections.map((col) => {
                              const inside = col.frameIds.includes(template.id);
                              return (
                                <TactileButton
                                  key={col.id}
                                  type="button"
                                  tapScale={0.94}
                                  rippleTone={inside ? 'light' : 'sage'}
                                  onClick={() =>
                                    onToggleFrameInCollection(col.id, template.id)
                                  }
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-ui text-[11px] font-semibold cursor-pointer transition-colors ${
                                    inside
                                      ? 'bg-[#4A5F5C] text-[#FAF8F4]'
                                      : 'bg-[#F8F6F0] border border-[#DDD5C7] text-[#302C2A]'
                                  }`}
                                >
                                  {inside && <Check className="w-3 h-3" />}
                                  <span>{col.name}</span>
                                </TactileButton>
                              );
                            })}
                          </div>
                          {onCreateCollection && (
                            <form onSubmit={handleCreateCol} className="flex gap-1.5 pt-1">
                              <input
                                type="text"
                                value={newCollectionName}
                                onChange={(e) => setNewCollectionName(e.target.value)}
                                placeholder="New collection name..."
                                className="flex-1 h-8 px-2.5 rounded-lg bg-[#F8F6F0] border border-[#DDD5C7] font-body text-xs text-[#302C2A] focus:outline-none focus:ring-1 focus:ring-[#4A5F5C]/40"
                              />
                              <TactileButton
                                type="submit"
                                rippleTone="lavender"
                                className="h-8 px-3 rounded-lg bg-[#E7DFE9] text-[#5D4F63] font-ui text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                                <span>Create</span>
                              </TactileButton>
                            </form>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* More Like This Recommendations */}
                {similarTemplates.length > 0 && (
                  <div className="pt-4 border-t border-[#DDD5C7]">
                    <h3 className="font-ui text-xs font-semibold text-[#5D4F63] mb-3">
                      More Like This
                    </h3>
                    <div className="grid grid-cols-4 gap-2.5">
                      {similarTemplates.map((sim) => (
                        <TactileButton
                          key={sim.id}
                          type="button"
                          tapScale={0.94}
                          rippleTone="sage"
                          onClick={() => onSelectTemplate(sim)}
                          className="text-left group cursor-pointer rounded-xl p-1 -m-1"
                        >
                          <div className="rounded-xl overflow-hidden border border-[#DDD5C7] group-hover:border-[#4A5F5C]/50 transition-all group-hover:-translate-y-0.5">
                            <FrameTemplateBlueprint
                              template={sim}
                              compact={true}
                              showSlotHints={false}
                            />
                          </div>
                          <p className="font-ui text-[11px] text-[#302C2A] truncate mt-1.5">
                            {sim.name}
                          </p>
                        </TactileButton>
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
