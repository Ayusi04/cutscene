import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Download,
  RotateCcw,
  SlidersHorizontal,
  Upload,
} from 'lucide-react';
import {
  FRAME_BACKGROUND_SWATCHES,
  FRAME_CATEGORIES,
  FRAME_TEMPLATES,
  STICKER_OPTIONS,
} from '../data/frames';
import { GENERATED_SCENES } from '../data/inspirations';
import {
  FrameCategory,
  FrameConfig,
  FrameTemplate,
  NavPage,
  StickerId,
  StudioCreation,
} from '../types/cutscene';
import { EditorialPhoto, StickerGraphic } from '../components/EditorialArtwork';
import { StudioSubNav } from '../components/StudioSubNav';
import { fileToDataUrl, loadImageElement, triggerDownload } from '../utils/canvasExport';

interface FrameLabPageProps {
  initialFrameId?: string;
  initialImageUrl?: string;
  favouriteFrameIds: string[];
  onToggleFavouriteFrame: (id: string) => void;
  onSaveCreation: (creation: StudioCreation) => void;
  onNavigate: (page: NavPage) => void;
}

const FONT_CLASS_MAP: Record<FrameConfig['fontFamily'], string> = {
  display: 'font-display',
  decorative: 'font-decorative italic',
  body: 'font-body',
  ui: 'font-ui tracking-wider uppercase',
};

const ASPECT_STYLE_MAP: Record<FrameTemplate['aspectRatio'], string> = {
  '3:4': 'aspect-[3/4]',
  '1:1': 'aspect-square',
  '4:5': 'aspect-[4/5]',
  '9:16': 'aspect-[9/16]',
  '4:3': 'aspect-[4/3]',
};

export const FrameLabPage: React.FC<FrameLabPageProps> = ({
  initialFrameId,
  initialImageUrl,
  favouriteFrameIds,
  onToggleFavouriteFrame,
  onSaveCreation,
  onNavigate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<FrameCategory>('All');
  const [activeTemplateId, setActiveTemplateId] = useState<string>(
    initialFrameId || FRAME_TEMPLATES[0].id
  );
  const activeTemplate = useMemo(
    () => FRAME_TEMPLATES.find((f) => f.id === activeTemplateId) || FRAME_TEMPLATES[0],
    [activeTemplateId]
  );

  const [config, setConfig] = useState<FrameConfig>(activeTemplate.defaultConfig);
  const [photoSrc, setPhotoSrc] = useState<string>(
    initialImageUrl || GENERATED_SCENES.heroParis
  );
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialFrameId) {
      const found = FRAME_TEMPLATES.find((t) => t.id === initialFrameId);
      if (found) {
        setActiveTemplateId(found.id);
        setConfig(found.defaultConfig);
      }
    }
  }, [initialFrameId]);

  useEffect(() => {
    if (initialImageUrl) {
      setPhotoSrc(initialImageUrl);
    }
  }, [initialImageUrl]);

  const handleSelectTemplate = (template: FrameTemplate) => {
    setActiveTemplateId(template.id);
    setConfig(template.defaultConfig);
  };

  const filteredTemplates = useMemo(() => {
    if (selectedCategory === 'All') return FRAME_TEMPLATES;
    return FRAME_TEMPLATES.filter((t) => t.category === selectedCategory);
  }, [selectedCategory]);

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    setPhotoSrc(dataUrl);
  };

  const toggleSticker = (id: StickerId) => {
    setConfig((prev) => ({
      ...prev,
      stickers: prev.stickers.includes(id)
        ? prev.stickers.filter((s) => s !== id)
        : [...prev.stickers, id],
    }));
  };

  const renderFrameToDataUrl = async (): Promise<string> => {
    const canvas = document.createElement('canvas');
    const width = 900;
    const ratioMap: Record<FrameTemplate['aspectRatio'], number> = {
      '3:4': 1200,
      '1:1': 900,
      '4:5': 1125,
      '9:16': 1600,
      '4:3': 675,
    };
    const height = ratioMap[activeTemplate.aspectRatio];
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    // Background
    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, width, height);

    const pad = config.thickness * 2.2 + config.spacing * 1.4;
    const footerSpace = 150;
    const innerW = width - pad * 2;
    const innerH = height - pad - footerSpace;

    // Border around image frame
    if (config.borderWidth > 0) {
      ctx.strokeStyle = config.borderColor;
      ctx.lineWidth = config.borderWidth * 2;
      ctx.strokeRect(pad - 2, pad - 2, innerW + 4, innerH + 4);
    }

    try {
      const img = await loadImageElement(photoSrc);
      ctx.save();
      ctx.beginPath();
      ctx.rect(pad, pad, innerW, innerH);
      ctx.clip();

      const imgAspect = img.width / img.height;
      const boxAspect = innerW / innerH;
      let drawW = innerW;
      let drawH = innerH;
      if (imgAspect > boxAspect) {
        drawH = innerH * config.imageScale;
        drawW = drawH * imgAspect;
      } else {
        drawW = innerW * config.imageScale;
        drawH = drawW / imgAspect;
      }
      const offsetX = pad + ((innerW - drawW) * config.imagePositionX) / 100;
      const offsetY = pad + ((innerH - drawH) * config.imagePositionY) / 100;
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
      ctx.restore();
    } catch {
      // Fallback paper tone if image fails
      ctx.fillStyle = '#E8C9CC';
      ctx.fillRect(pad, pad, innerW, innerH);
    }

    // Caption Typography
    ctx.fillStyle = config.textColor;
    ctx.textAlign = 'center';
    ctx.font =
      config.fontFamily === 'decorative'
        ? 'italic 36px "Cormorant Garamond", Georgia, serif'
        : config.fontFamily === 'display'
        ? '600 32px "Playfair Display", Georgia, serif'
        : '600 26px "DM Sans", sans-serif';
    ctx.fillText(config.caption, width / 2, height - 88);

    ctx.globalAlpha = 0.72;
    ctx.font = '500 18px "Manrope", sans-serif';
    ctx.fillText(
      config.showDateStamp ? `${config.subCaption} · 26.12.01` : config.subCaption,
      width / 2,
      height - 50
    );
    ctx.globalAlpha = 1;

    return canvas.toDataURL('image/png');
  };

  const handleDownload = async () => {
    const dataUrl = await renderFrameToDataUrl();
    if (dataUrl) {
      triggerDownload(dataUrl, `cutscene-${activeTemplate.id}.png`);
    }
  };

  const handleSaveToStudio = async () => {
    const dataUrl = await renderFrameToDataUrl();
    onSaveCreation({
      id: `creation-frame-${Date.now()}`,
      title: config.caption || activeTemplate.name,
      type: 'frame',
      aesthetic: activeTemplate.category,
      dataUrl: dataUrl || photoSrc,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      notes: `${activeTemplate.name} custom frame`,
    });
    setSavedNotice('Saved to My Studio');
    setTimeout(() => setSavedNotice(null), 2200);
  };

  const isFav = favouriteFrameIds.includes(activeTemplate.id);

  return (
    <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-8 pt-8 pb-24 md:pb-16">
      <StudioSubNav active="frame-lab" onNavigate={onNavigate} />

      {/* Header */}
      <div className="pb-6 border-b border-[#E8D7C9] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-decorative italic text-lg text-[#572632] mb-1">
            Collections · Tactile Borders & Mats
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-[#261B1D]">
            Frame Collections Lab
          </h1>
          <p className="font-body text-sm sm:text-base text-[#261B1D]/70 mt-2 max-w-2xl">
            Select a Polaroid, 35mm sprocket negative, magazine spread, or scrapbook plate—then
            tune border thickness, paper tone, stickers, and typography live.
          </p>
        </div>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold hover:bg-[#572632]/90 transition-colors cursor-pointer self-start md:self-auto shrink-0"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Your Photo</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleUploadPhoto}
          className="hidden"
        />
      </div>

      {/* Category Filter Strip */}
      <div className="py-4 flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[#352C2A]/8">
        {FRAME_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl font-ui text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#352C2A] text-[#FAF7F0]'
                  : 'bg-[#FFFFFF] text-[#352C2A]/75 border border-[#352C2A]/12 hover:bg-[#E8C9CC]/25'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Workspace Split: Library Cards + Live Customizer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 items-start">
        {/* Left: Template Previews */}
        <div className="lg:col-span-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl text-[#352C2A]">Frame Templates</h2>
            <span className="font-ui text-xs text-[#352C2A]/55 tabular-nums">
              {filteredTemplates.length} styles
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
            {filteredTemplates.map((tpl) => {
              const selected = tpl.id === activeTemplate.id;
              const fav = favouriteFrameIds.includes(tpl.id);
              return (
                <div
                  key={tpl.id}
                  onClick={() => handleSelectTemplate(tpl)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') handleSelectTemplate(tpl);
                  }}
                  className={`rounded-2xl p-3.5 border transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#FFFFFF] border-[#352C2A] shadow-[0_8px_24px_rgba(53,44,42,0.09)]'
                      : 'bg-[#FFFFFF]/80 border-[#352C2A]/10 hover:border-[#352C2A]/35'
                  }`}
                >
                  {/* Mini Frame Preview */}
                  <div
                    className="rounded-xl p-3 mb-3 relative overflow-hidden aspect-[4/3] flex flex-col justify-between"
                    style={{
                      backgroundColor: tpl.defaultConfig.backgroundColor,
                      border: `1px solid ${tpl.defaultConfig.borderColor}`,
                    }}
                  >
                    {tpl.previewStyle === 'film' && (
                      <div className="flex justify-between px-1 mb-1">
                        {Array.from({ length: 6 }).map((_, i) => (
                          <span
                            key={i}
                            className="w-2.5 h-1.5 rounded-[1px] bg-[#FAF7F0]/35"
                          />
                        ))}
                      </div>
                    )}

                    <div className="flex-1 overflow-hidden rounded-md bg-[#FAF7F0] relative">
                      {tpl.slots && tpl.slots >= 3 ? (
                        <div className="grid grid-cols-2 gap-1 w-full h-full p-0.5 bg-[#FFFFFF]">
                          <EditorialPhoto
                            src={GENERATED_SCENES.heroParis}
                            alt={tpl.name}
                            className="w-full h-full object-cover rounded-[2px]"
                          />
                          <EditorialPhoto
                            src={GENERATED_SCENES.amalfiTravel}
                            alt={tpl.name}
                            className="w-full h-full object-cover rounded-[2px]"
                          />
                          <EditorialPhoto
                            src={GENERATED_SCENES.coquetteTea}
                            alt={tpl.name}
                            className="w-full h-full object-cover rounded-[2px]"
                          />
                          <EditorialPhoto
                            src={GENERATED_SCENES.y2kFlash}
                            alt={tpl.name}
                            className="w-full h-full object-cover rounded-[2px]"
                          />
                        </div>
                      ) : (
                        <EditorialPhoto
                          src={photoSrc}
                          alt={tpl.name}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>

                    <div className="pt-1.5 flex items-center justify-between gap-2">
                      <span
                        className="text-[10px] truncate font-decorative italic"
                        style={{ color: tpl.defaultConfig.textColor }}
                      >
                        {tpl.defaultConfig.caption}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-ui text-[11px] text-[#352C2A]/55">{tpl.category}</p>
                      <h3 className="font-display text-base text-[#352C2A] truncate">
                        {tpl.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavouriteFrame(tpl.id);
                      }}
                      aria-label={`Favourite ${tpl.name}`}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        fav ? 'bg-[#E8C9CC] text-[#352C2A]' : 'text-[#352C2A]/45 hover:bg-[#FAF7F0]'
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${fav ? 'fill-[#352C2A]' : ''}`} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Live Frame Customizer & Canvas Preview */}
        <div className="lg:col-span-7 bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-5 sm:p-7 shadow-[0_6px_24px_rgba(53,44,42,0.05)]">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#352C2A]/10">
            <div>
              <p className="font-ui text-xs text-[#352C2A]/60">
                Customizing · {activeTemplate.category}
              </p>
              <h2 className="font-display text-2xl text-[#352C2A]">{activeTemplate.name}</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleFavouriteFrame(activeTemplate.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-ui text-xs font-semibold border transition-colors cursor-pointer ${
                  isFav
                    ? 'bg-[#E8C9CC] border-[#E8C9CC] text-[#352C2A]'
                    : 'bg-[#FAF7F0] border-[#352C2A]/12 text-[#352C2A]'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isFav ? 'fill-[#352C2A]' : ''}`} />
                <span>{isFav ? 'Favourited' : 'Favourite'}</span>
              </button>

              <button
                type="button"
                onClick={() => setConfig(activeTemplate.defaultConfig)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF7F0] border border-[#352C2A]/12 font-ui text-xs font-semibold text-[#352C2A] hover:bg-[#F2E6B9] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-7 pt-6 items-start">
            {/* Live Interactive Frame Preview */}
            <div className="md:col-span-6 flex flex-col items-center">
              <div
                className={`w-full max-w-[340px] shadow-[0_14px_34px_rgba(53,44,42,0.12)] relative transition-all duration-200 flex flex-col ${ASPECT_STYLE_MAP[activeTemplate.aspectRatio]}`}
                style={{
                  backgroundColor: config.backgroundColor,
                  padding: `${config.thickness}px`,
                  border: `${config.borderWidth}px solid ${config.borderColor}`,
                  borderRadius: '10px',
                }}
              >
                {/* Film sprocket perforation decoration for film frames */}
                {activeTemplate.previewStyle === 'film' && (
                  <div className="flex justify-between px-1 pb-2">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <span
                        key={i}
                        className="w-3 h-2 rounded-[1px] bg-[#FAF7F0]/35"
                      />
                    ))}
                  </div>
                )}

                <div
                  className="flex-1 overflow-hidden relative bg-[#FAF7F0]"
                  style={{
                    padding: `${config.spacing}px`,
                    border:
                      config.borderWidth > 0
                        ? `${config.borderWidth}px solid ${config.borderColor}`
                        : 'none',
                  }}
                >
                  <div className="w-full h-full overflow-hidden relative">
                    <img
                      src={photoSrc}
                      alt={config.caption || 'Framed scene'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-150"
                      style={{
                        transform: `scale(${config.imageScale})`,
                        objectPosition: `${config.imagePositionX}% ${config.imagePositionY}%`,
                      }}
                    />

                    {/* Magazine Masthead Overlay */}
                    {activeTemplate.previewStyle === 'magazine' && (
                      <div className="absolute inset-x-0 top-3 text-center pointer-events-none">
                        <span className="font-display text-2xl tracking-[0.14em] text-[#FAF7F0] drop-shadow">
                          CUTSCENE
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Stickers layer */}
                {config.stickers.includes('bow') && (
                  <div className="absolute -top-3 right-4 pointer-events-none">
                    <StickerGraphic id="bow" className="w-12 h-9" />
                  </div>
                )}
                {config.stickers.includes('flower') && (
                  <div className="absolute bottom-14 -left-3 pointer-events-none">
                    <StickerGraphic id="flower" className="w-10 h-10" />
                  </div>
                )}
                {config.stickers.includes('stamp') && (
                  <div className="absolute top-4 left-4 pointer-events-none rotate-[-6deg]">
                    <StickerGraphic id="stamp" className="w-12 h-10" />
                  </div>
                )}
                {config.stickers.includes('wax-seal') && (
                  <div className="absolute bottom-12 right-4 pointer-events-none">
                    <StickerGraphic id="wax-seal" className="w-10 h-10" />
                  </div>
                )}
                {config.stickers.includes('starlight') && (
                  <div className="absolute top-3 left-3 pointer-events-none">
                    <StickerGraphic id="starlight" className="w-7 h-7" />
                  </div>
                )}
                {(config.stickers.includes('film-date') || config.showDateStamp) && (
                  <div className="absolute bottom-16 right-6 pointer-events-none">
                    <StickerGraphic id="film-date" />
                  </div>
                )}

                {/* Caption Area */}
                <div className="pt-4 pb-1 text-center px-2">
                  <p
                    className={`text-base sm:text-lg leading-snug ${FONT_CLASS_MAP[config.fontFamily]}`}
                    style={{ color: config.textColor }}
                  >
                    {config.caption || 'Untitled Scene'}
                  </p>
                  <p
                    className="font-ui text-[11px] opacity-70 mt-0.5"
                    style={{ color: config.textColor }}
                  >
                    {config.subCaption}
                  </p>
                </div>
              </div>

              {/* Sample Quick Switcher */}
              <div className="mt-4 flex items-center gap-2 flex-wrap justify-center">
                <span className="font-ui text-[11px] text-[#352C2A]/60">Quick scene:</span>
                {[
                  { label: 'Paris', src: GENERATED_SCENES.heroParis },
                  { label: 'Coquette', src: GENERATED_SCENES.coquetteTea },
                  { label: 'Amalfi', src: GENERATED_SCENES.amalfiTravel },
                  { label: 'Study', src: GENERATED_SCENES.darkAcademia },
                ].map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => setPhotoSrc(sample.src)}
                    className={`px-2.5 py-1 rounded-lg font-ui text-[11px] cursor-pointer transition-colors ${
                      photoSrc === sample.src
                        ? 'bg-[#352C2A] text-[#FAF7F0]'
                        : 'bg-[#FAF7F0] text-[#352C2A]/75 hover:bg-[#E8C9CC]/30'
                    }`}
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Frame Controls Panel */}
            <div className="md:col-span-6 space-y-5">
              <div className="flex items-center gap-2 text-xs font-ui font-semibold text-[#352C2A]">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Frame & Paper Controls</span>
              </div>

              {/* Sliders */}
              <div className="space-y-3">
                <label className="block">
                  <div className="flex justify-between text-xs font-ui text-[#352C2A]/75 mb-1">
                    <span>Frame Thickness</span>
                    <span className="tabular-nums">{config.thickness}px</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={36}
                    value={config.thickness}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, thickness: Number(e.target.value) }))
                    }
                    className="w-full accent-[#352C2A]"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs font-ui text-[#352C2A]/75 mb-1">
                    <span>Inner Mat Spacing</span>
                    <span className="tabular-nums">{config.spacing}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={24}
                    value={config.spacing}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, spacing: Number(e.target.value) }))
                    }
                    className="w-full accent-[#352C2A]"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs font-ui text-[#352C2A]/75 mb-1">
                    <span>Border Line Width</span>
                    <span className="tabular-nums">{config.borderWidth}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={4}
                    value={config.borderWidth}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, borderWidth: Number(e.target.value) }))
                    }
                    className="w-full accent-[#352C2A]"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <div className="flex justify-between text-xs font-ui text-[#352C2A]/75 mb-1">
                      <span>Zoom</span>
                      <span className="tabular-nums">{config.imageScale.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={1.6}
                      step={0.05}
                      value={config.imageScale}
                      onChange={(e) =>
                        setConfig((c) => ({ ...c, imageScale: Number(e.target.value) }))
                      }
                      className="w-full accent-[#352C2A]"
                    />
                  </label>
                  <label className="block">
                    <div className="flex justify-between text-xs font-ui text-[#352C2A]/75 mb-1">
                      <span>Vertical Pos</span>
                      <span className="tabular-nums">{config.imagePositionY}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={config.imagePositionY}
                      onChange={(e) =>
                        setConfig((c) => ({ ...c, imagePositionY: Number(e.target.value) }))
                      }
                      className="w-full accent-[#352C2A]"
                    />
                  </label>
                </div>
              </div>

              {/* Background Paper Color */}
              <div>
                <p className="font-ui text-xs font-semibold text-[#352C2A]/75 mb-2">
                  Paper Background
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {FRAME_BACKGROUND_SWATCHES.map((sw) => {
                    const active = config.backgroundColor === sw.hex;
                    const isDark = sw.hex === '#352C2A';
                    return (
                      <button
                        key={sw.hex}
                        type="button"
                        title={sw.label}
                        onClick={() =>
                          setConfig((c) => ({
                            ...c,
                            backgroundColor: sw.hex,
                            textColor: isDark ? '#F2E6B9' : '#352C2A',
                          }))
                        }
                        className={`w-8 h-8 rounded-lg border transition-transform cursor-pointer ${
                          active
                            ? 'ring-2 ring-[#352C2A] ring-offset-2 scale-105'
                            : 'border-[#352C2A]/20'
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Stickers */}
              <div>
                <p className="font-ui text-xs font-semibold text-[#352C2A]/75 mb-2">
                  Stickers & Stamps
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {STICKER_OPTIONS.map((st) => {
                    const active = config.stickers.includes(st.id);
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => toggleSticker(st.id)}
                        className={`px-2.5 py-1.5 rounded-lg font-ui text-xs transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#DCD5EE] text-[#352C2A] font-semibold'
                            : 'bg-[#FAF7F0] text-[#352C2A]/75 border border-[#352C2A]/10 hover:bg-[#FAF7F0]'
                        }`}
                      >
                        {active ? `✓ ${st.label}` : `+ ${st.label}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Typography */}
              <div className="space-y-2.5">
                <p className="font-ui text-xs font-semibold text-[#352C2A]/75">
                  Typography
                </p>
                <input
                  type="text"
                  value={config.caption}
                  onChange={(e) => setConfig((c) => ({ ...c, caption: e.target.value }))}
                  placeholder="Frame title..."
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF7F0] border border-[#352C2A]/15 font-body text-sm text-[#352C2A]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={config.subCaption}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, subCaption: e.target.value }))
                    }
                    placeholder="Subtitle or roll..."
                    className="px-3 py-2 rounded-xl bg-[#FAF7F0] border border-[#352C2A]/15 font-body text-xs text-[#352C2A]"
                  />
                  <select
                    value={config.fontFamily}
                    onChange={(e) =>
                      setConfig((c) => ({
                        ...c,
                        fontFamily: e.target.value as FrameConfig['fontFamily'],
                      }))
                    }
                    className="px-3 py-2 rounded-xl bg-[#FAF7F0] border border-[#352C2A]/15 font-ui text-xs text-[#352C2A]"
                  >
                    <option value="decorative">Cormorant Italic</option>
                    <option value="display">Playfair Serif</option>
                    <option value="body">DM Sans Clean</option>
                    <option value="ui">Manrope Editorial</option>
                  </select>
                </div>
              </div>

              {/* Export & Save Actions */}
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleSaveToStudio}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#EBC9CD] hover:bg-[#EBC9CD]/85 text-[#572632] font-ui text-xs font-semibold transition-colors cursor-pointer"
                >
                  {savedNotice ? <Check className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  <span>{savedNotice || 'Save to Studio'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#572632] hover:bg-[#572632]/90 text-[#FAF4F0] font-ui text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Export PNG</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
