import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Save,
  Smartphone,
  Upload,
} from 'lucide-react';
import {
  FRAME_BACKGROUND_SWATCHES,
  PHOTO_FILTER_PRESETS,
  STICKER_OPTIONS,
} from '../data/frames';
import { GENERATED_SCENES } from '../data/inspirations';
import {
  CreateWorkspaceSeed,
  NavPage,
  PhotoFilterPreset,
  StickerId,
  StudioCreation,
} from '../types/cutscene';
import { StickerGraphic } from '../components/EditorialArtwork';
import { StudioSubNav } from '../components/StudioSubNav';
import { fileToDataUrl, loadImageElement, triggerDownload } from '../utils/canvasExport';

interface CreatePageProps {
  seed?: CreateWorkspaceSeed | null;
  onSaveCreation: (creation: StudioCreation) => void;
  onNavigate: (page: NavPage) => void;
}

type CreateMode = 'edit' | 'collage' | 'story';
type CollageLayout = '2-up' | '3-strip' | '4-grid';

export const CreatePage: React.FC<CreatePageProps> = ({
  seed,
  onSaveCreation,
  onNavigate,
}) => {
  const [mode, setMode] = useState<CreateMode>(seed?.mode || 'edit');

  // Photo Editor State
  const [editPhoto, setEditPhoto] = useState<string>(
    seed?.imageUrl || GENERATED_SCENES.amalfiTravel
  );
  const [activePresetId, setActivePresetId] = useState<string>(
    seed?.filterId || 'portra-warm'
  );
  const initialPreset =
    PHOTO_FILTER_PRESETS.find((p) => p.id === (seed?.filterId || 'portra-warm')) ||
    PHOTO_FILTER_PRESETS[1];

  const [adjustments, setAdjustments] = useState<Omit<PhotoFilterPreset, 'id' | 'name' | 'aesthetic' | 'description'>>({
    brightness: initialPreset.brightness,
    contrast: initialPreset.contrast,
    saturate: initialPreset.saturate,
    sepia: initialPreset.sepia,
    hueRotate: initialPreset.hueRotate,
    warmth: initialPreset.warmth,
    fade: initialPreset.fade,
    grain: initialPreset.grain,
  });

  // Collage State
  const [collageLayout, setCollageLayout] = useState<CollageLayout>('4-grid');
  const [collagePhotos, setCollagePhotos] = useState<string[]>([
    GENERATED_SCENES.heroParis,
    GENERATED_SCENES.coquetteTea,
    GENERATED_SCENES.amalfiTravel,
    GENERATED_SCENES.minimalArch,
  ]);
  const [collageBg, setCollageBg] = useState<string>('#FAF7F0');
  const [collageGap, setCollageGap] = useState<number>(12);
  const [collageTitle, setCollageTitle] = useState<string>('Weekend Film Contact Sheet');

  // Instagram Story State
  const [storyPhoto, setStoryPhoto] = useState<string>(
    seed?.imageUrl || GENERATED_SCENES.heroParis
  );
  const [storyBg, setStoryBg] = useState<string>(seed?.palette?.[1] || '#E8C9CC');
  const [storyHeadline, setStoryHeadline] = useState<string>(
    seed?.caption || 'Slow afternoon light in Paris'
  );
  const [storyTag, setStoryTag] = useState<string>('35MM DIARY · SCENE 04');
  const [storyStickers, setStoryStickers] = useState<StickerId[]>(['bow', 'film-date']);

  const [feedback, setFeedback] = useState<string | null>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const [uploadTargetSlot, setUploadTargetSlot] = useState<number | null>(null);

  useEffect(() => {
    if (!seed) return;
    if (seed.mode) setMode(seed.mode);
    if (seed.imageUrl) {
      setEditPhoto(seed.imageUrl);
      setStoryPhoto(seed.imageUrl);
    }
    if (seed.filterId) {
      const preset = PHOTO_FILTER_PRESETS.find((p) => p.id === seed.filterId);
      if (preset) {
        setActivePresetId(preset.id);
        setAdjustments({
          brightness: preset.brightness,
          contrast: preset.contrast,
          saturate: preset.saturate,
          sepia: preset.sepia,
          hueRotate: preset.hueRotate,
          warmth: preset.warmth,
          fade: preset.fade,
          grain: preset.grain,
        });
      }
    }
    if (seed.caption) setStoryHeadline(seed.caption);
    if (seed.palette?.[1]) setStoryBg(seed.palette[1]);
  }, [seed]);

  const applyPreset = (preset: PhotoFilterPreset) => {
    setActivePresetId(preset.id);
    setAdjustments({
      brightness: preset.brightness,
      contrast: preset.contrast,
      saturate: preset.saturate,
      sepia: preset.sepia,
      hueRotate: preset.hueRotate,
      warmth: preset.warmth,
      fade: preset.fade,
      grain: preset.grain,
    });
  };

  const cssFilterString = useMemo(() => {
    return `brightness(${adjustments.brightness}%) contrast(${adjustments.contrast}%) saturate(${adjustments.saturate}%) sepia(${adjustments.sepia + adjustments.warmth * 0.4}%) hue-rotate(${adjustments.hueRotate}deg)`;
  }, [adjustments]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    if (mode === 'edit') {
      setEditPhoto(dataUrl);
    } else if (mode === 'story') {
      setStoryPhoto(dataUrl);
    } else if (mode === 'collage') {
      const idx = uploadTargetSlot ?? 0;
      setCollagePhotos((prev) => prev.map((p, i) => (i === idx ? dataUrl : p)));
    }
    e.target.value = '';
  };

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 2200);
  };

  const exportEditedPhoto = async (saveAsDraft = false, saveOnly = false) => {
    const canvas = document.createElement('canvas');
    const img = await loadImageElement(editPhoto);
    const maxDim = 1200;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.filter = cssFilterString;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    ctx.filter = 'none';

    if (adjustments.fade > 0) {
      ctx.fillStyle = `rgba(250, 247, 240, ${adjustments.fade / 260})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    const dataUrl = canvas.toDataURL('image/png');
    if (saveOnly) {
      const activeName =
        PHOTO_FILTER_PRESETS.find((p) => p.id === activePresetId)?.name || 'Custom Grade';
      onSaveCreation({
        id: `creation-edit-${Date.now()}`,
        title: `${activeName} Study`,
        type: 'photo-edit',
        aesthetic: 'Film Photography',
        dataUrl,
        isDraft: saveAsDraft,
        createdAt: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      });
      notify(saveAsDraft ? 'Saved to Drafts' : 'Saved to My Studio');
    } else {
      triggerDownload(dataUrl, `cutscene-edit-${activePresetId}.png`);
    }
  };

  const exportStoryOrCollage = async (
    targetMode: 'story' | 'collage',
    saveOnly = false,
    isDraft = false
  ) => {
    const canvas = document.createElement('canvas');
    if (targetMode === 'story') {
      canvas.width = 900;
      canvas.height = 1600;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = storyBg;
      ctx.fillRect(0, 0, 900, 1600);

      // Paper inner card
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(90, 210, 720, 980);
      try {
        const img = await loadImageElement(storyPhoto);
        ctx.drawImage(img, 120, 240, 660, 820);
      } catch {
        ctx.fillStyle = '#FAF7F0';
        ctx.fillRect(120, 240, 660, 820);
      }
      ctx.fillStyle = '#352C2A';
      ctx.textAlign = 'center';
      ctx.font = 'italic 42px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(storyHeadline, 450, 1130);
      ctx.font = '600 20px "Manrope", sans-serif';
      ctx.fillText(storyTag, 450, 1310);

      const dataUrl = canvas.toDataURL('image/png');
      if (saveOnly) {
        onSaveCreation({
          id: `creation-story-${Date.now()}`,
          title: storyHeadline,
          type: 'story',
          aesthetic: 'Editorial',
          dataUrl,
          isDraft,
          createdAt: new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
        });
        notify(isDraft ? 'Story saved to Drafts' : 'Story saved to My Studio');
      } else {
        triggerDownload(dataUrl, 'cutscene-story.png');
      }
    } else {
      canvas.width = 1000;
      canvas.height = 1200;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = collageBg;
      ctx.fillRect(0, 0, 1000, 1200);

      const count = collageLayout === '2-up' ? 2 : collageLayout === '3-strip' ? 3 : 4;
      const pad = 64;
      const gap = collageGap * 1.5;
      const areaW = 1000 - pad * 2;
      const areaH = 980 - pad;

      const drawSlot = async (src: string, x: number, y: number, w: number, h: number) => {
        try {
          const img = await loadImageElement(src);
          ctx.save();
          ctx.beginPath();
          ctx.rect(x, y, w, h);
          ctx.clip();
          const imgRatio = img.width / img.height;
          const boxRatio = w / h;
          let dw = w;
          let dh = h;
          if (imgRatio > boxRatio) {
            dh = h;
            dw = h * imgRatio;
          } else {
            dw = w;
            dh = w / imgRatio;
          }
          ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
          ctx.restore();
        } catch {
          ctx.fillStyle = '#E8C9CC';
          ctx.fillRect(x, y, w, h);
        }
      };

      if (count === 2) {
        const w = (areaW - gap) / 2;
        await drawSlot(collagePhotos[0], pad, pad, w, areaH);
        await drawSlot(collagePhotos[1], pad + w + gap, pad, w, areaH);
      } else if (count === 3) {
        const h = (areaH - gap * 2) / 3;
        for (let i = 0; i < 3; i++) {
          await drawSlot(collagePhotos[i], pad, pad + i * (h + gap), areaW, h);
        }
      } else {
        const w = (areaW - gap) / 2;
        const h = (areaH - gap) / 2;
        await drawSlot(collagePhotos[0], pad, pad, w, h);
        await drawSlot(collagePhotos[1], pad + w + gap, pad, w, h);
        await drawSlot(collagePhotos[2], pad, pad + h + gap, w, h);
        await drawSlot(collagePhotos[3], pad + w + gap, pad + h + gap, w, h);
      }

      ctx.fillStyle = collageBg === '#352C2A' ? '#FAF7F0' : '#352C2A';
      ctx.textAlign = 'center';
      ctx.font = 'italic 36px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(collageTitle, 500, 1110);

      const dataUrl = canvas.toDataURL('image/png');
      if (saveOnly) {
        onSaveCreation({
          id: `creation-collage-${Date.now()}`,
          title: collageTitle,
          type: 'collage',
          aesthetic: 'Photo Dumps',
          dataUrl,
          isDraft,
          createdAt: new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
        });
        notify(isDraft ? 'Collage saved to Drafts' : 'Collage saved to My Studio');
      } else {
        triggerDownload(dataUrl, 'cutscene-collage.png');
      }
    }
  };

  return (
    <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-8 pt-8 pb-24 md:pb-16">
      <StudioSubNav active="create" onNavigate={onNavigate} />

      <input
        ref={uploadRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Header */}
      <div className="pb-6 border-b border-[#E8D7C9] flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <p className="font-decorative italic text-lg text-[#572632] mb-1">
            Creative Workspace
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-[#261B1D]">
            Craft your visual scene.
          </h1>
          <p className="font-body text-sm sm:text-base text-[#261B1D]/70 mt-2 max-w-2xl">
            Upload your own photography to grade film tones, assemble multi-shot collages, or
            design an editorial Instagram Story.
          </p>
        </div>
      </div>

      {/* Three Main Workspace Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-6">
        {[
          {
            id: 'edit' as const,
            title: '1. Edit a Photo',
            desc: 'VSCO-inspired film presets, warmth, fade, and grain grading.',
            icon: ImageIcon,
            accent: 'bg-[#F2E6B9]/55',
          },
          {
            id: 'collage' as const,
            title: '2. Create a Collage',
            desc: 'Compose 2-up spreads, 3-shot film strips, or 4-photo dumps.',
            icon: LayoutGrid,
            accent: 'bg-[#DCD5EE]/55',
          },
          {
            id: 'story' as const,
            title: '3. Design an Instagram Story',
            desc: 'Vertical 9:16 canvas with editorial serif type and stickers.',
            icon: Smartphone,
            accent: 'bg-[#E8C9CC]/55',
          },
        ].map((opt) => {
          const Icon = opt.icon;
          const active = mode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setMode(opt.id)}
              className={`text-left p-5 rounded-2xl border transition-all cursor-pointer flex items-start gap-4 ${
                active
                  ? 'bg-[#FFFFFF] border-[#352C2A] shadow-[0_8px_24px_rgba(53,44,42,0.07)]'
                  : 'bg-[#FFFFFF]/70 border-[#352C2A]/10 hover:bg-[#FFFFFF]'
              }`}
            >
              <div className={`w-11 h-11 rounded-xl ${opt.accent} flex items-center justify-center shrink-0`}>
                <Icon className="w-5 h-5 text-[#352C2A]" />
              </div>
              <div>
                <h2 className="font-display text-lg text-[#352C2A]">{opt.title}</h2>
                <p className="font-body text-xs text-[#352C2A]/70 mt-1 leading-relaxed">
                  {opt.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* MODE 1: PHOTO EDITOR */}
      {mode === 'edit' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-5 sm:p-7">
          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="w-full max-h-[540px] rounded-xl overflow-hidden bg-[#FAF7F0] relative flex items-center justify-center border border-[#352C2A]/10">
              <img
                src={editPhoto}
                alt="Photo being edited"
                referrerPolicy="no-referrer"
                className="max-h-[540px] w-full object-contain transition-all duration-150"
                style={{ filter: cssFilterString }}
              />
              {adjustments.fade > 0 && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{ backgroundColor: `rgba(250, 247, 240, ${adjustments.fade / 260})` }}
                />
              )}
            </div>

            <div className="w-full flex flex-wrap items-center justify-between gap-3 mt-4">
              <button
                type="button"
                onClick={() => uploadRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FAF7F0] border border-[#352C2A]/15 font-ui text-xs font-semibold text-[#352C2A] hover:bg-[#E8C9CC]/25 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photograph</span>
              </button>

              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { label: 'Amalfi', src: GENERATED_SCENES.amalfiTravel },
                  { label: 'Paris', src: GENERATED_SCENES.heroParis },
                  { label: 'Y2K', src: GENERATED_SCENES.y2kFlash },
                  { label: 'Library', src: GENERATED_SCENES.darkAcademia },
                ].map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => setEditPhoto(s.src)}
                    className={`px-2.5 py-1 rounded-lg font-ui text-[11px] cursor-pointer ${
                      editPhoto === s.src
                        ? 'bg-[#352C2A] text-[#FAF7F0]'
                        : 'bg-[#FAF7F0] text-[#352C2A]/75'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div>
              <h3 className="font-display text-xl text-[#352C2A] mb-3">Film Presets</h3>
              <div className="grid grid-cols-2 gap-2">
                {PHOTO_FILTER_PRESETS.map((preset) => {
                  const active = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className={`p-2.5 rounded-xl text-left border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#352C2A] text-[#FAF7F0] border-[#352C2A]'
                          : 'bg-[#FAF7F0] text-[#352C2A] border-[#352C2A]/10 hover:bg-[#F2E6B9]/40'
                      }`}
                    >
                      <p className="font-ui text-xs font-semibold">{preset.name}</p>
                      <p className={`font-body text-[11px] mt-0.5 ${active ? 'opacity-80' : 'text-[#352C2A]/60'}`}>
                        {preset.aesthetic}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-[#352C2A]/10">
              <h3 className="font-ui text-xs font-semibold text-[#352C2A]/75">
                Tone & Emulsion Sliders
              </h3>
              {[
                { key: 'brightness', label: 'Exposure', min: 70, max: 130 },
                { key: 'contrast', label: 'Contrast', min: 70, max: 140 },
                { key: 'saturate', label: 'Saturation', min: 40, max: 150 },
                { key: 'warmth', label: 'Warmth', min: -10, max: 40 },
                { key: 'fade', label: 'Matte Fade', min: 0, max: 45 },
              ].map((slider) => {
                const val = adjustments[slider.key as keyof typeof adjustments];
                return (
                  <label key={slider.key} className="block">
                    <div className="flex justify-between text-xs font-ui text-[#352C2A]/75 mb-1">
                      <span>{slider.label}</span>
                      <span className="tabular-nums">{val}</span>
                    </div>
                    <input
                      type="range"
                      min={slider.min}
                      max={slider.max}
                      value={val}
                      onChange={(e) =>
                        setAdjustments((prev) => ({
                          ...prev,
                          [slider.key]: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-[#352C2A]"
                    />
                  </label>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => exportEditedPhoto(false, true)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E8C9CC] text-[#352C2A] font-ui text-xs font-semibold hover:bg-[#E8C9CC]/85 cursor-pointer"
              >
                {feedback ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                <span>{feedback || 'Save to Studio'}</span>
              </button>
              <button
                type="button"
                onClick={() => exportEditedPhoto(true, true)}
                className="px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-[#352C2A]/15 font-ui text-xs font-semibold text-[#352C2A] cursor-pointer"
              >
                Save Draft
              </button>
              <button
                type="button"
                onClick={() => exportEditedPhoto(false, false)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#352C2A] text-[#FAF7F0] font-ui text-xs font-semibold cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: COLLAGE BUILDER */}
      {mode === 'collage' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-5 sm:p-7">
          <div className="lg:col-span-7 flex justify-center">
            <div
              className="w-full max-w-[440px] aspect-[5/6] rounded-xl p-6 shadow-[0_12px_32px_rgba(53,44,42,0.1)] border border-[#352C2A]/10 flex flex-col justify-between transition-colors"
              style={{ backgroundColor: collageBg }}
            >
              <div
                className={`flex-1 grid ${
                  collageLayout === '2-up'
                    ? 'grid-cols-2 grid-rows-1'
                    : collageLayout === '3-strip'
                    ? 'grid-cols-1 grid-rows-3'
                    : 'grid-cols-2 grid-rows-2'
                }`}
                style={{ gap: `${collageGap}px` }}
              >
                {collagePhotos
                  .slice(0, collageLayout === '2-up' ? 2 : collageLayout === '3-strip' ? 3 : 4)
                  .map((src, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setUploadTargetSlot(idx);
                        uploadRef.current?.click();
                      }}
                      className="relative group overflow-hidden rounded-lg bg-[#FAF7F0] cursor-pointer"
                    >
                      <img
                        src={src}
                        alt={`Collage slot ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute inset-0 bg-[#352C2A]/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[#FAF7F0] font-ui text-xs font-semibold">
                        Replace Photo {idx + 1}
                      </span>
                    </button>
                  ))}
              </div>
              <p
                className={`pt-4 text-center font-decorative italic text-xl ${
                  collageBg === '#352C2A' ? 'text-[#FAF7F0]' : 'text-[#352C2A]'
                }`}
              >
                {collageTitle}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div>
              <h3 className="font-display text-xl text-[#352C2A] mb-3">Collage Layout</h3>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: '2-up' as const, label: '2-Up Spread' },
                  { id: '3-strip' as const, label: '3-Shot Strip' },
                  { id: '4-grid' as const, label: '4-Photo Dump' },
                ].map((lay) => (
                  <button
                    key={lay.id}
                    type="button"
                    onClick={() => setCollageLayout(lay.id)}
                    className={`px-3 py-2.5 rounded-xl font-ui text-xs font-semibold border cursor-pointer ${
                      collageLayout === lay.id
                        ? 'bg-[#352C2A] text-[#FAF7F0] border-[#352C2A]'
                        : 'bg-[#FAF7F0] text-[#352C2A] border-[#352C2A]/12'
                    }`}
                  >
                    {lay.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-ui font-semibold text-[#352C2A]/75 mb-1.5">
                Paper Backdrop
              </label>
              <div className="flex flex-wrap gap-2">
                {FRAME_BACKGROUND_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    onClick={() => setCollageBg(sw.hex)}
                    className={`w-8 h-8 rounded-lg border cursor-pointer ${
                      collageBg === sw.hex
                        ? 'ring-2 ring-[#352C2A] ring-offset-2'
                        : 'border-[#352C2A]/20'
                    }`}
                    style={{ backgroundColor: sw.hex }}
                    title={sw.label}
                  />
                ))}
              </div>
            </div>

            <label className="block">
              <div className="flex justify-between text-xs font-ui text-[#352C2A]/75 mb-1">
                <span>Grid Gutter Spacing</span>
                <span className="tabular-nums">{collageGap}px</span>
              </div>
              <input
                type="range"
                min={4}
                max={24}
                value={collageGap}
                onChange={(e) => setCollageGap(Number(e.target.value))}
                className="w-full accent-[#352C2A]"
              />
            </label>

            <div>
              <label className="block text-xs font-ui font-semibold text-[#352C2A]/75 mb-1.5">
                Collage Title
              </label>
              <input
                type="text"
                value={collageTitle}
                onChange={(e) => setCollageTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-[#352C2A]/15 font-body text-sm text-[#352C2A]"
              />
            </div>

            <p className="font-body text-xs text-[#352C2A]/65 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>Click any photo tile on the left to upload your own shot.</span>
            </p>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => exportStoryOrCollage('collage', true, false)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#DCD5EE] text-[#352C2A] font-ui text-xs font-semibold cursor-pointer"
              >
                {feedback ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                <span>{feedback || 'Save to Studio'}</span>
              </button>
              <button
                type="button"
                onClick={() => exportStoryOrCollage('collage', false, false)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#352C2A] text-[#FAF7F0] font-ui text-xs font-semibold cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download PNG</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: INSTAGRAM STORY DESIGNER */}
      {mode === 'story' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-5 sm:p-7">
          <div className="lg:col-span-6 flex justify-center">
            <div
              className="w-full max-w-[300px] aspect-[9/16] rounded-2xl p-6 shadow-[0_14px_34px_rgba(53,44,42,0.12)] border border-[#352C2A]/10 relative flex flex-col justify-between transition-colors"
              style={{ backgroundColor: storyBg }}
            >
              <p
                className={`font-ui text-[10px] tracking-[0.2em] text-center ${
                  storyBg === '#352C2A' ? 'text-[#FAF7F0]/80' : 'text-[#352C2A]/75'
                }`}
              >
                {storyTag}
              </p>

              <div className="bg-[#FFFFFF] p-3 pb-5 rounded-xl shadow-md relative my-auto">
                <div className="aspect-[3/4] overflow-hidden rounded-lg bg-[#FAF7F0]">
                  <img
                    src={storyPhoto}
                    alt="Story scene"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="font-decorative italic text-lg text-center text-[#352C2A] mt-3 leading-snug">
                  {storyHeadline}
                </p>

                {storyStickers.includes('bow') && (
                  <div className="absolute -top-4 -right-2 pointer-events-none">
                    <StickerGraphic id="bow" className="w-11 h-8" />
                  </div>
                )}
                {storyStickers.includes('flower') && (
                  <div className="absolute -bottom-3 -left-3 pointer-events-none">
                    <StickerGraphic id="flower" className="w-10 h-10" />
                  </div>
                )}
                {storyStickers.includes('film-date') && (
                  <div className="absolute bottom-14 right-4 pointer-events-none">
                    <StickerGraphic id="film-date" />
                  </div>
                )}
                {storyStickers.includes('starlight') && (
                  <div className="absolute top-3 left-3 pointer-events-none">
                    <StickerGraphic id="starlight" className="w-6 h-6" />
                  </div>
                )}
              </div>

              <p
                className={`font-display text-xs text-center ${
                  storyBg === '#352C2A' ? 'text-[#FAF7F0]/75' : 'text-[#352C2A]/70'
                }`}
              >
                CUTSCENE
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl text-[#352C2A]">9:16 Story Canvas</h3>
              <button
                type="button"
                onClick={() => uploadRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF7F0] border border-[#352C2A]/15 font-ui text-xs font-semibold text-[#352C2A] cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photo</span>
              </button>
            </div>

            <div>
              <label className="block text-xs font-ui font-semibold text-[#352C2A]/75 mb-1.5">
                Story Backdrop Tone
              </label>
              <div className="flex flex-wrap gap-2">
                {FRAME_BACKGROUND_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    onClick={() => setStoryBg(sw.hex)}
                    className={`w-8 h-8 rounded-lg border cursor-pointer ${
                      storyBg === sw.hex
                        ? 'ring-2 ring-[#352C2A] ring-offset-2'
                        : 'border-[#352C2A]/20'
                    }`}
                    style={{ backgroundColor: sw.hex }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-ui font-semibold text-[#352C2A]/75 mb-1.5">
                Story Headline
              </label>
              <input
                type="text"
                value={storyHeadline}
                onChange={(e) => setStoryHeadline(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-[#352C2A]/15 font-body text-sm text-[#352C2A]"
              />
            </div>

            <div>
              <label className="block text-xs font-ui font-semibold text-[#352C2A]/75 mb-1.5">
                Top Editorial Header
              </label>
              <input
                type="text"
                value={storyTag}
                onChange={(e) => setStoryTag(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-[#352C2A]/15 font-ui text-xs text-[#352C2A]"
              />
            </div>

            <div>
              <p className="font-ui text-xs font-semibold text-[#352C2A]/75 mb-2">
                Stickers
              </p>
              <div className="flex flex-wrap gap-1.5">
                {STICKER_OPTIONS.filter((s) =>
                  ['bow', 'flower', 'film-date', 'starlight'].includes(s.id)
                ).map((st) => {
                  const active = storyStickers.includes(st.id);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() =>
                        setStoryStickers((prev) =>
                          prev.includes(st.id)
                            ? prev.filter((x) => x !== st.id)
                            : [...prev, st.id]
                        )
                      }
                      className={`px-3 py-1.5 rounded-lg font-ui text-xs cursor-pointer ${
                        active
                          ? 'bg-[#E8C9CC] text-[#352C2A] font-semibold'
                          : 'bg-[#FAF7F0] text-[#352C2A]/75 border border-[#352C2A]/10'
                      }`}
                    >
                      {active ? `✓ ${st.label}` : `+ ${st.label}`}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => exportStoryOrCollage('story', true, false)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E8C9CC] text-[#352C2A] font-ui text-xs font-semibold cursor-pointer"
              >
                {feedback ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                <span>{feedback || 'Save to Studio'}</span>
              </button>
              <button
                type="button"
                onClick={() => exportStoryOrCollage('story', false, false)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#352C2A] text-[#FAF7F0] font-ui text-xs font-semibold cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Export Story PNG</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
