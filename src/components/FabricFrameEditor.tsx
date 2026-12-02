import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Canvas,
  FabricImage,
  FabricObject,
  IText,
  Pattern,
  Rect,
  loadSVGFromString,
  util,
} from 'fabric';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  ImagePlus,
  Loader2,
  Music,
  Redo2,
  RefreshCw,
  RotateCw,
  Save,
  Sparkles,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import {
  DiscoverFrameTemplate,
  FrameBackgroundPattern,
  StickerId,
  StoryAssistResult,
  StudioCreation,
} from '../types/cutscene';
import { fetchFrameStoryAssist } from '../services/sceneApi';
import { fileToDataUrl, triggerDownload } from '../utils/canvasExport';

interface FabricFrameEditorProps {
  template: DiscoverFrameTemplate;
  initialPhotoUrl?: string;
  backLabel?: string;
  onBack: () => void;
  onSaveCreation: (creation: StudioCreation) => void;
}

type EditorTab = 'photo' | 'captions' | 'songs';

interface SlotTransformState {
  imageUrl: string;
  offsetX: number;
  offsetY: number;
  zoom: number;
  angle: number;
}

interface OverlayTextItem {
  id: string;
  text: string;
  x: number;
  y: number;
  fontFamily: string;
  fontSize: number;
  color: string;
}

interface OverlayStickerItem {
  id: string;
  stickerId: StickerId;
  x: number;
  y: number;
  scale: number;
  angle: number;
}

interface EditorSnapshot {
  slots: Record<string, SlotTransformState>;
  texts: OverlayTextItem[];
  stickers: OverlayStickerItem[];
}

const STICKER_SVGS: Record<StickerId, string> = {
  bow: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 48"><path d="M32 24C22 10 8 10 8 20C8 29 22 28 32 24ZM32 24C42 10 56 10 56 20C56 29 42 28 32 24Z" fill="#EBC9CD" stroke="#572632" stroke-width="2"/><path d="M29 26L20 43M35 26L44 43" stroke="#572632" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="24" r="4" fill="#FAF4F0" stroke="#572632" stroke-width="2"/></svg>`,
  flower: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><circle cx="28" cy="14" r="7" fill="#EBC9CD" stroke="#261B1D" stroke-width="1.6"/><circle cx="40" cy="24" r="7" fill="#E8D7C9" stroke="#261B1D" stroke-width="1.6"/><circle cx="35" cy="38" r="7" fill="#EBC9CD" stroke="#261B1D" stroke-width="1.6"/><circle cx="21" cy="38" r="7" fill="#E8D7C9" stroke="#261B1D" stroke-width="1.6"/><circle cx="16" cy="24" r="7" fill="#EBC9CD" stroke="#261B1D" stroke-width="1.6"/><circle cx="28" cy="27" r="5" fill="#C58D98" stroke="#261B1D" stroke-width="1.6"/></svg>`,
  stamp: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 52"><rect x="4" y="4" width="56" height="44" rx="2" fill="#FAF4F0" stroke="#572632" stroke-width="1.6" stroke-dasharray="4 2"/><rect x="9" y="9" width="46" height="34" fill="#E8D7C9"/><path d="M14 33C20 26 26 26 32 33C38 24 44 24 50 31" stroke="#572632" stroke-width="1.5" stroke-linecap="round"/><circle cx="43" cy="18" r="3.5" fill="#EBC9CD" stroke="#572632" stroke-width="1.3"/></svg>`,
  'film-date': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 28"><rect x="1" y="1" width="108" height="26" rx="4" fill="#261B1D" fill-opacity="0.88"/><text x="55" y="18" text-anchor="middle" font-family="monospace" font-size="13" fill="#E8D7C9">’26 12 02</text></svg>`,
  'wax-seal': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><circle cx="28" cy="28" r="20" fill="#C58D98" stroke="#572632" stroke-width="1.6"/><circle cx="28" cy="28" r="12" fill="none" stroke="#FAF4F0" stroke-width="1.3"/><path d="M28 21V35M23 28H33" stroke="#FAF4F0" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  starlight: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M24 4L27.5 20.5L44 24L27.5 27.5L24 44L20.5 27.5L4 24L20.5 20.5L24 4Z" fill="#E8D7C9" stroke="#572632" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
};

function createInitialSnapshot(
  template: DiscoverFrameTemplate,
  initialPhotoUrl?: string
): EditorSnapshot {
  const slots: Record<string, SlotTransformState> = {};
  template.slots.forEach((s, idx) => {
    slots[s.id] = {
      imageUrl:
        idx === 0 && initialPhotoUrl
          ? initialPhotoUrl
          : s.sampleImage || template.previewImage,
      offsetX: 0,
      offsetY: 0,
      zoom: 1,
      angle: s.rotation || 0,
    };
  });

  const texts: OverlayTextItem[] = template.textPlaceholders.map((tp) => ({
    id: tp.id,
    text: tp.text,
    x: tp.x,
    y: tp.y,
    fontFamily:
      tp.fontFamily === 'decorative'
        ? 'Cormorant Garamond'
        : tp.fontFamily === 'display'
        ? 'Playfair Display'
        : tp.fontFamily === 'ui'
        ? 'Manrope'
        : 'DM Sans',
    fontSize: tp.fontSize,
    color: tp.color,
  }));

  const stickers: OverlayStickerItem[] = template.decorations
    .filter((d): d is typeof d & { type: StickerId } =>
      ['bow', 'flower', 'stamp', 'film-date', 'wax-seal', 'starlight'].includes(
        d.type
      )
    )
    .map((d, idx) => ({
      id: `st-${idx}`,
      stickerId: d.type,
      x: d.x,
      y: d.y,
      scale: d.scale || 1,
      angle: d.rotation || 0,
    }));

  return { slots, texts, stickers };
}

function createPatternTile(
  pattern: FrameBackgroundPattern,
  baseColor: string
): Pattern | string {
  if (pattern === 'solid' || pattern === 'film-dark') {
    return pattern === 'film-dark' ? '#261B1D' : baseColor;
  }

  const tile = document.createElement('canvas');
  tile.width = 40;
  tile.height = 40;
  const ctx = tile.getContext('2d');
  if (!ctx) return baseColor;

  ctx.fillStyle = pattern === 'kraft' ? '#E8D7C9' : baseColor;
  ctx.fillRect(0, 0, 40, 40);

  if (pattern === 'gingham-rose') {
    ctx.fillStyle = 'rgba(235, 201, 205, 0.44)';
    ctx.fillRect(0, 0, 20, 40);
    ctx.fillRect(0, 0, 40, 20);
  } else if (pattern === 'gingham-sage') {
    ctx.fillStyle = 'rgba(201, 213, 194, 0.48)';
    ctx.fillRect(0, 0, 20, 40);
    ctx.fillRect(0, 0, 40, 20);
  } else if (pattern === 'checker-y2k') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fillRect(0, 0, 20, 20);
    ctx.fillRect(20, 20, 20, 20);
  } else if (pattern === 'paper-grain' || pattern === 'kraft') {
    ctx.fillStyle = 'rgba(38, 27, 29, 0.06)';
    for (let x = 4; x < 40; x += 10) {
      for (let y = 4; y < 40; y += 10) {
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    }
  } else if (pattern === 'floral-wash') {
    ctx.fillStyle = 'rgba(235, 201, 205, 0.25)';
    ctx.beginPath();
    ctx.arc(20, 20, 14, 0, Math.PI * 2);
    ctx.fill();
  }

  return new Pattern({ source: tile, repeat: 'repeat' });
}

export const FabricFrameEditor: React.FC<FabricFrameEditorProps> = ({
  template,
  initialPhotoUrl,
  backLabel = 'Back to Explore',
  onBack,
  onSaveCreation,
}) => {
  const canvasDomRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<Canvas | null>(null);
  const isRenderingRef = useRef<boolean>(false);

  const logicalW = template.canvasDimensions.width;
  const logicalH = template.canvasDimensions.height;

  // Responsive display scale so mobile and desktop stay crisp without overflow
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const displayScale = useMemo(() => {
    const maxW = viewportWidth < 640 ? Math.min(320, viewportWidth - 72) : 410;
    const maxH = viewportWidth < 640 ? 440 : 530;
    return Math.min(maxW / logicalW, maxH / logicalH);
  }, [logicalW, logicalH, viewportWidth]);

  const [history, setHistory] = useState<EditorSnapshot[]>(() => [
    createInitialSnapshot(template, initialPhotoUrl),
  ]);
  const [historyIdx, setHistoryIdx] = useState<number>(0);
  const currentState = history[historyIdx];

  const [activeTab, setActiveTab] = useState<EditorTab>('photo');
  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    template.slots[0]?.id || ''
  );

  // Auto-fetched AI Captions & Songs
  const [storyAssist, setStoryAssist] = useState<StoryAssistResult | null>(null);
  const [assistLoading, setAssistLoading] = useState<boolean>(false);
  const [assistError, setAssistError] = useState<string | null>(null);
  const [selectedSong, setSelectedSong] = useState<{
    title: string;
    artist: string;
  } | null>(null);
  const [selectedCaption, setSelectedCaption] = useState<string>('');
  const [copiedCaption, setCopiedCaption] = useState<string | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  const singleFileInputRef = useRef<HTMLInputElement>(null);
  const multiFileInputRef = useRef<HTMLInputElement>(null);

  const commitState = useCallback(
    (updater: (prev: EditorSnapshot) => EditorSnapshot) => {
      setHistory((prevHist) => {
        const base = prevHist[historyIdx] || prevHist[0];
        const next = updater(base);
        const sliced = prevHist.slice(0, historyIdx + 1);
        const updated = [...sliced, next].slice(-20);
        setHistoryIdx(updated.length - 1);
        return updated;
      });
    },
    [historyIdx]
  );

  const canUndo = historyIdx > 0;
  const canRedo = historyIdx < history.length - 1;

  // Automatically fetch AI captions & songs from the selected frame aesthetic
  const loadCaptionsAndSongs = useCallback(async () => {
    setAssistLoading(true);
    setAssistError(null);
    try {
      const data = await fetchFrameStoryAssist({
        frameName: template.name,
        category: template.categories.join(', '),
        aesthetic: `${template.decorativeStyle} (${template.tags.join(', ')})`,
        description: template.description,
      });
      setStoryAssist(data);
      if (data.songs[0]) {
        setSelectedSong({
          title: data.songs[0].title,
          artist: data.songs[0].artist,
        });
      }
      if (data.captions[0]) {
        setSelectedCaption(data.captions[0].text);
      }
    } catch (err) {
      setAssistError(
        err instanceof Error
          ? err.message
          : 'Could not generate AI captions and song pairings.'
      );
    } finally {
      setAssistLoading(false);
    }
  }, [template]);

  useEffect(() => {
    loadCaptionsAndSongs();
  }, [loadCaptionsAndSongs]);

  // Initialize Fabric.js Canvas
  useEffect(() => {
    if (!canvasDomRef.current) return;
    const canvas = new Canvas(canvasDomRef.current, {
      width: logicalW,
      height: logicalH,
      preserveObjectStacking: true,
      selection: true,
    });
    fabricRef.current = canvas;
    return () => {
      canvas.dispose();
      fabricRef.current = null;
    };
  }, [logicalW, logicalH]);

  // Sync EditorSnapshot -> Fabric.js Canvas
  useEffect(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    let cancelled = false;

    const renderScene = async () => {
      isRenderingRef.current = true;
      canvas.clear();

      canvas.backgroundColor = createPatternTile(
        template.background.pattern,
        template.background.color
      ) as string;

      if (template.background.borderWidth > 0) {
        const bw = template.background.borderWidth;
        canvas.add(
          new Rect({
            left: bw,
            top: bw,
            width: logicalW - bw * 2,
            height: logicalH - bw * 2,
            fill: 'transparent',
            stroke: template.background.borderColor,
            strokeWidth: bw * 2,
            selectable: false,
            evented: false,
          })
        );
      }

      if (
        template.layoutType === 'film-strip' ||
        template.background.pattern === 'film-dark'
      ) {
        for (let i = 0; i < 12; i++) {
          const y = 32 + i * ((logicalH - 64) / 11);
          canvas.add(
            new Rect({
              left: 16,
              top: y,
              width: 14,
              height: 22,
              rx: 2,
              ry: 2,
              fill: 'rgba(250, 244, 240, 0.35)',
              selectable: false,
              evented: false,
            })
          );
          canvas.add(
            new Rect({
              left: logicalW - 30,
              top: y,
              width: 14,
              height: 22,
              rx: 2,
              ry: 2,
              fill: 'rgba(250, 244, 240, 0.35)',
              selectable: false,
              evented: false,
            })
          );
        }
      }

      for (const slot of template.slots) {
        if (cancelled) return;
        const slotState = currentState.slots[slot.id];
        if (!slotState) continue;

        const sw = slot.width * logicalW;
        const sh = slot.height * logicalH;
        const cx = slot.x * logicalW + sw / 2;
        const cy = slot.y * logicalH + sh / 2;
        const matPad = template.background.innerSpacing;

        canvas.add(
          new Rect({
            left: cx,
            top: cy,
            width: sw,
            height: sh,
            originX: 'center',
            originY: 'center',
            angle: slot.rotation || 0,
            fill: '#FFFFFF',
            stroke: 'rgba(38, 27, 29, 0.12)',
            strokeWidth: 1,
            selectable: false,
            evented: false,
          })
        );

        const innerW = Math.max(20, sw - matPad * 2);
        const innerH = Math.max(20, sh - matPad * 2);

        const clipRect = new Rect({
          left: cx,
          top: cy,
          width: innerW,
          height: innerH,
          originX: 'center',
          originY: 'center',
          angle: slot.rotation || 0,
          absolutePositioned: true,
        });

        try {
          const img = await FabricImage.fromURL(slotState.imageUrl, {
            crossOrigin: 'anonymous',
          });
          if (cancelled) return;

          const baseScale = Math.max(
            innerW / (img.width || 1),
            innerH / (img.height || 1)
          );

          img.set({
            left: cx + slotState.offsetX,
            top: cy + slotState.offsetY,
            originX: 'center',
            originY: 'center',
            scaleX: baseScale * slotState.zoom,
            scaleY: baseScale * slotState.zoom,
            angle: slotState.angle,
            clipPath: clipRect,
            hasRotatingPoint: true,
            cornerColor: '#572632',
            cornerStrokeColor: '#FAF4F0',
            borderColor: '#572632',
            transparentCorners: false,
          });
          (img as FabricObject & { data?: Record<string, unknown> }).data = {
            kind: 'slot-photo',
            slotId: slot.id,
            cx,
            cy,
            baseScale,
          };

          canvas.add(img);
        } catch {
          canvas.add(
            new Rect({
              left: cx,
              top: cy,
              width: innerW,
              height: innerH,
              originX: 'center',
              originY: 'center',
              fill: '#EBC9CD',
              selectable: false,
            })
          );
        }
      }

      for (const st of currentState.stickers) {
        if (cancelled) return;
        const svgStr = STICKER_SVGS[st.stickerId];
        try {
          const parsed = await loadSVGFromString(svgStr);
          if (cancelled) return;
          const validObjects = parsed.objects.filter(
            (o): o is FabricObject => o !== null
          );
          const group = util.groupSVGElements(validObjects, parsed.options);
          group.set({
            left: st.x * logicalW,
            top: st.y * logicalH,
            originX: 'center',
            originY: 'center',
            scaleX: (st.scale || 1) * 1.45,
            scaleY: (st.scale || 1) * 1.45,
            angle: st.angle || 0,
            selectable: false,
            evented: false,
          });
          canvas.add(group);
        } catch {
          // Ignore SVG load failure
        }
      }

      for (const txt of currentState.texts) {
        const textObj = new IText(txt.text, {
          left: txt.x * logicalW,
          top: txt.y * logicalH,
          originX: 'center',
          originY: 'center',
          fontFamily: txt.fontFamily,
          fontSize: txt.fontSize,
          fill: txt.color,
          fontStyle: txt.fontFamily === 'Cormorant Garamond' ? 'italic' : 'normal',
          textAlign: 'center',
          cornerColor: '#572632',
          borderColor: '#572632',
        });
        (textObj as FabricObject & { data?: Record<string, unknown> }).data = {
          kind: 'text',
          textItemId: txt.id,
        };
        canvas.add(textObj);
      }

      canvas.renderAll();
      isRenderingRef.current = false;
    };

    renderScene();
    return () => {
      cancelled = true;
    };
  }, [currentState, logicalW, logicalH, template]);

  // Listen to direct interactive Fabric drag / zoom / text edit
  useEffect(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    const handleModified = (e: { target?: FabricObject }) => {
      if (isRenderingRef.current || !e.target) return;
      const target = e.target as FabricObject & { data?: Record<string, unknown> };
      const data = target.data;
      if (!data) return;

      if (data.kind === 'slot-photo' && typeof data.slotId === 'string') {
        const slotId = data.slotId;
        const cx = Number(data.cx || 0);
        const cy = Number(data.cy || 0);
        const baseScale = Number(data.baseScale || 1);
        const newZoom = Number(((target.scaleX || baseScale) / baseScale).toFixed(2));
        setSelectedSlotId(slotId);
        commitState((prev) => ({
          ...prev,
          slots: {
            ...prev.slots,
            [slotId]: {
              ...prev.slots[slotId],
              offsetX: Math.round((target.left || cx) - cx),
              offsetY: Math.round((target.top || cy) - cy),
              zoom: Math.max(0.5, Math.min(3, newZoom)),
              angle: Math.round(target.angle || 0),
            },
          },
        }));
      } else if (data.kind === 'text' && typeof data.textItemId === 'string') {
        const textId = data.textItemId;
        const itext = target as IText;
        commitState((prev) => ({
          ...prev,
          texts: prev.texts.map((t) =>
            t.id === textId
              ? {
                  ...t,
                  text: itext.text || t.text,
                  x: (target.left || 0) / logicalW,
                  y: (target.top || 0) / logicalH,
                }
              : t
          ),
        }));
      }
    };

    const handleSelection = (e: { selected?: FabricObject[] }) => {
      const first = e.selected?.[0] as
        | (FabricObject & { data?: Record<string, unknown> })
        | undefined;
      if (
        first?.data?.kind === 'slot-photo' &&
        typeof first.data.slotId === 'string'
      ) {
        setSelectedSlotId(first.data.slotId);
      }
    };

    canvas.on('object:modified', handleModified);
    canvas.on('text:changed', handleModified);
    canvas.on('selection:created', handleSelection);
    canvas.on('selection:updated', handleSelection);

    return () => {
      canvas.off('object:modified', handleModified);
      canvas.off('text:changed', handleModified);
      canvas.off('selection:created', handleSelection);
      canvas.off('selection:updated', handleSelection);
    };
  }, [commitState, logicalW, logicalH]);

  const activeSlotState = currentState.slots[selectedSlotId];

  const handleUploadSingleSlot = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedSlotId) return;
    const dataUrl = await fileToDataUrl(file);
    commitState((prev) => ({
      ...prev,
      slots: {
        ...prev.slots,
        [selectedSlotId]: {
          ...prev.slots[selectedSlotId],
          imageUrl: dataUrl,
          offsetX: 0,
          offsetY: 0,
          zoom: 1,
        },
      },
    }));
    e.target.value = '';
  };

  const handleUploadMultipleSlots = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const dataUrls = await Promise.all(files.map(fileToDataUrl));
    commitState((prev) => {
      const nextSlots = { ...prev.slots };
      template.slots.forEach((slot, idx) => {
        const url = dataUrls[idx];
        if (url && nextSlots[slot.id]) {
          nextSlots[slot.id] = {
            ...nextSlots[slot.id],
            imageUrl: url,
            offsetX: 0,
            offsetY: 0,
            zoom: 1,
          };
        }
      });
      return { ...prev, slots: nextSlots };
    });
    e.target.value = '';
  };

  const exportCanvasDataUrl = (): string => {
    const canvas = fabricRef.current;
    if (!canvas) return '';
    canvas.discardActiveObject();
    canvas.renderAll();
    return canvas.toDataURL({ format: 'png', multiplier: 2 });
  };

  const handleExportPng = () => {
    const dataUrl = exportCanvasDataUrl();
    if (dataUrl) {
      triggerDownload(dataUrl, `cutscene-${template.id}.png`);
    }
  };

  const handleSaveCreation = () => {
    const dataUrl = exportCanvasDataUrl();
    if (!dataUrl) return;
    onSaveCreation({
      id: `creation-${Date.now()}`,
      title: currentState.texts[0]?.text || template.name,
      frameId: template.id,
      frameName: template.name,
      category: template.categories[0],
      dataUrl,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      selectedCaption: selectedCaption || undefined,
      selectedSong: selectedSong
        ? `${selectedSong.title} · ${selectedSong.artist}`
        : undefined,
    });
    setSaveToast('Saved to My Creations');
    setTimeout(() => setSaveToast(null), 2200);
  };

  const handleOpenLivePreview = () => {
    const dataUrl = exportCanvasDataUrl();
    if (dataUrl) {
      setPreviewUrl(dataUrl);
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-8 pt-6 pb-24 md:pb-16">
      <input
        ref={singleFileInputRef}
        type="file"
        accept="image/*"
        onChange={handleUploadSingleSlot}
        className="hidden"
      />
      <input
        ref={multiFileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleUploadMultipleSlots}
        className="hidden"
      />

      {/* Top Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#E8D7C9]">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] font-ui text-xs font-semibold text-[#261B1D] hover:bg-[#FAF4F0] cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#572632]" />
            <span>{backLabel}</span>
          </button>
          <div className="min-w-0">
            <p className="font-ui text-[11px] text-[#572632]/80 truncate">
              {template.categories.join(' · ')}
            </p>
            <h1 className="font-display text-xl sm:text-2xl text-[#261B1D] truncate">
              {template.name}
            </h1>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!canUndo}
            onClick={() => canUndo && setHistoryIdx((i) => i - 1)}
            aria-label="Undo edit"
            className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] text-[#261B1D] disabled:opacity-35 hover:bg-[#FAF4F0] cursor-pointer"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={() => canRedo && setHistoryIdx((i) => i + 1)}
            aria-label="Redo edit"
            className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] text-[#261B1D] disabled:opacity-35 hover:bg-[#FAF4F0] cursor-pointer"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleOpenLivePreview}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E8D7C9]/75 text-[#261B1D] font-ui text-xs font-semibold hover:bg-[#E8D7C9] cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[#572632]" />
            <span>Live Preview</span>
          </button>
          <button
            type="button"
            onClick={handleSaveCreation}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EBC9CD] text-[#572632] font-ui text-xs font-semibold hover:bg-[#EBC9CD]/85 cursor-pointer"
          >
            {saveToast ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>{saveToast || 'Save'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportPng}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold hover:bg-[#572632]/90 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PNG</span>
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 pt-6 items-start">
        {/* Left: Live Frame Canvas */}
        <div className="lg:col-span-6 bg-[#FFFFFF] rounded-3xl border border-[#E8D7C9] p-4 sm:p-6 flex flex-col items-center shadow-[0_8px_28px_rgba(38,27,29,0.05)]">
          <div
            className="overflow-hidden rounded-xl shadow-[0_14px_34px_rgba(38,27,29,0.14)] border border-[#E8D7C9]/80"
            style={{
              width: `${Math.round(logicalW * displayScale)}px`,
              height: `${Math.round(logicalH * displayScale)}px`,
            }}
          >
            <div
              style={{
                width: `${logicalW}px`,
                height: `${logicalH}px`,
                transform: `scale(${displayScale})`,
                transformOrigin: 'top left',
              }}
            >
              <canvas ref={canvasDomRef} />
            </div>
          </div>

          <p className="font-ui text-[11px] text-[#261B1D]/60 mt-3 text-center">
            Drag your photo directly inside the frame to reposition it, or double-click any label to edit.
          </p>
        </div>

        {/* Right: Focused 3-Tab Studio (Your Photo · AI Captions · Song Matches) */}
        <div className="lg:col-span-6 bg-[#FFFFFF] rounded-3xl border border-[#E8D7C9] p-5 sm:p-6 space-y-5 shadow-[0_8px_28px_rgba(38,27,29,0.04)]">
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#FAF4F0] border border-[#E8D7C9]">
            {[
              { id: 'photo' as const, label: '1. Your Photo' },
              { id: 'captions' as const, label: '2. AI Captions' },
              { id: 'songs' as const, label: '3. Song Matches' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`py-2 px-2 rounded-lg font-ui text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-[#572632] text-[#FAF4F0]'
                    : 'text-[#261B1D]/70 hover:text-[#261B1D]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* TAB 1: UPLOAD, REPOSITION, RESIZE & REPLACE PHOTO */}
          {activeTab === 'photo' && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => singleFileInputRef.current?.click()}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#572632] hover:bg-[#572632]/90 text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {template.slots.length > 1
                      ? `Upload Photo (${
                          template.slots.find((s) => s.id === selectedSlotId)?.label ||
                          'Slot'
                        })`
                      : 'Upload Your Photo'}
                  </span>
                </button>
                {template.slots.length > 1 && (
                  <button
                    type="button"
                    onClick={() => multiFileInputRef.current?.click()}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#EBC9CD] text-[#572632] font-ui text-xs font-semibold cursor-pointer"
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>Upload All ({template.slots.length})</span>
                  </button>
                )}
              </div>

              {template.slots.length > 1 && (
                <div>
                  <p className="font-ui text-xs font-semibold text-[#261B1D]/75 mb-2">
                    Select Photo Slot
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {template.slots.map((slot, idx) => {
                      const active = selectedSlotId === slot.id;
                      const thumb = currentState.slots[slot.id]?.imageUrl;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setSelectedSlotId(slot.id)}
                          className={`p-2 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#FAF4F0] border-[#572632]'
                              : 'bg-[#FFFFFF] border-[#E8D7C9] hover:bg-[#FAF4F0]'
                          }`}
                        >
                          <img
                            src={thumb}
                            alt={slot.label}
                            className="w-9 h-9 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-ui text-[11px] font-semibold text-[#261B1D] truncate">
                              Photo {idx + 1}
                            </p>
                            <p className="font-body text-[10px] text-[#261B1D]/60 truncate">
                              {slot.label}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeSlotState && (
                <div className="space-y-4 pt-3 border-t border-[#E8D7C9]">
                  <label className="block">
                    <div className="flex justify-between text-xs font-ui text-[#261B1D]/75 mb-1">
                      <span>Resize / Zoom</span>
                      <span className="tabular-nums">
                        {activeSlotState.zoom.toFixed(2)}x
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.65}
                      max={2.4}
                      step={0.05}
                      value={activeSlotState.zoom}
                      onChange={(e) => {
                        const z = Number(e.target.value);
                        commitState((prev) => ({
                          ...prev,
                          slots: {
                            ...prev.slots,
                            [selectedSlotId]: {
                              ...prev.slots[selectedSlotId],
                              zoom: z,
                            },
                          },
                        }));
                      }}
                      className="w-full accent-[#572632]"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-4">
                    <label className="block">
                      <div className="flex justify-between text-xs font-ui text-[#261B1D]/75 mb-1">
                        <span>Move Horizontal</span>
                        <span className="tabular-nums">{activeSlotState.offsetX}px</span>
                      </div>
                      <input
                        type="range"
                        min={-220}
                        max={220}
                        step={4}
                        value={activeSlotState.offsetX}
                        onChange={(e) => {
                          const ox = Number(e.target.value);
                          commitState((prev) => ({
                            ...prev,
                            slots: {
                              ...prev.slots,
                              [selectedSlotId]: {
                                ...prev.slots[selectedSlotId],
                                offsetX: ox,
                              },
                            },
                          }));
                        }}
                        className="w-full accent-[#572632]"
                      />
                    </label>

                    <label className="block">
                      <div className="flex justify-between text-xs font-ui text-[#261B1D]/75 mb-1">
                        <span>Move Vertical</span>
                        <span className="tabular-nums">{activeSlotState.offsetY}px</span>
                      </div>
                      <input
                        type="range"
                        min={-220}
                        max={220}
                        step={4}
                        value={activeSlotState.offsetY}
                        onChange={(e) => {
                          const oy = Number(e.target.value);
                          commitState((prev) => ({
                            ...prev,
                            slots: {
                              ...prev.slots,
                              [selectedSlotId]: {
                                ...prev.slots[selectedSlotId],
                                offsetY: oy,
                              },
                            },
                          }));
                        }}
                        className="w-full accent-[#572632]"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        commitState((prev) => ({
                          ...prev,
                          slots: {
                            ...prev.slots,
                            [selectedSlotId]: {
                              ...prev.slots[selectedSlotId],
                              angle: (prev.slots[selectedSlotId].angle + 90) % 360,
                            },
                          },
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF4F0] border border-[#E8D7C9] font-ui text-xs font-medium text-[#261B1D] cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Rotate 90°</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        commitState((prev) => ({
                          ...prev,
                          slots: {
                            ...prev.slots,
                            [selectedSlotId]: {
                              ...prev.slots[selectedSlotId],
                              offsetX: 0,
                              offsetY: 0,
                              zoom: 1,
                              angle: 0,
                            },
                          },
                        }))
                      }
                      className="px-3 py-2 rounded-xl bg-[#FAF4F0] border border-[#E8D7C9] font-ui text-xs font-medium text-[#261B1D] cursor-pointer"
                    >
                      Center & Reset
                    </button>

                    <button
                      type="button"
                      onClick={() => singleFileInputRef.current?.click()}
                      className="px-3 py-2 rounded-xl bg-[#EBC9CD]/65 font-ui text-xs font-semibold text-[#572632] cursor-pointer"
                    >
                      Replace Photo
                    </button>
                  </div>
                </div>
              )}

              {/* Quick Edit for Frame Margin Text */}
              {currentState.texts.length > 0 && (
                <div className="space-y-2.5 pt-4 border-t border-[#E8D7C9]">
                  <p className="font-ui text-xs font-semibold text-[#261B1D]/75">
                    Frame Label Text
                  </p>
                  {currentState.texts.map((txt, idx) => (
                    <input
                      key={txt.id}
                      type="text"
                      value={txt.text}
                      onChange={(e) => {
                        const val = e.target.value;
                        commitState((prev) => ({
                          ...prev,
                          texts: prev.texts.map((t, i) =>
                            i === idx ? { ...t, text: val } : t
                          ),
                        }));
                      }}
                      aria-label={`Frame label ${idx + 1}`}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FAF4F0] border border-[#E8D7C9] font-body text-sm text-[#261B1D] focus:outline-none focus:ring-2 focus:ring-[#572632]/25"
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: AUTO-GENERATED AI CAPTIONS (7 STYLES, ZERO PROMPT NEEDED) */}
          {activeTab === 'captions' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl text-[#261B1D]">
                    Captions for this frame
                  </h2>
                  <p className="font-body text-xs text-[#261B1D]/65">
                    Auto-written from the {template.categories[0]} aesthetic—no prompt needed.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={assistLoading}
                  onClick={loadCaptionsAndSongs}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF4F0] border border-[#E8D7C9] hover:border-[#C58D98] font-ui text-xs font-semibold text-[#572632] cursor-pointer shrink-0 disabled:opacity-50"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${assistLoading ? 'animate-spin' : ''}`}
                  />
                  <span>Refresh</span>
                </button>
              </div>

              {assistLoading && !storyAssist && (
                <div className="py-10 flex flex-col items-center justify-center gap-2 text-center">
                  <Loader2 className="w-5 h-5 animate-spin text-[#572632]" />
                  <p className="font-body text-xs text-[#261B1D]/70">
                    Writing 7 caption styles for your frame...
                  </p>
                </div>
              )}

              {assistError && (
                <div className="p-4 rounded-2xl bg-[#EBC9CD]/40 border border-[#572632]/20 space-y-2.5">
                  <div className="flex items-start gap-2 text-xs font-body text-[#261B1D]">
                    <AlertCircle className="w-4 h-4 text-[#572632] shrink-0 mt-0.5" />
                    <span>{assistError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={loadCaptionsAndSongs}
                    className="px-3 py-1.5 rounded-lg bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer"
                  >
                    Try Again
                  </button>
                </div>
              )}

              {storyAssist && (
                <div className="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
                  {storyAssist.captions.map((cap, idx) => {
                    const isSelected = selectedCaption === cap.text;
                    const isCopied = copiedCaption === cap.text;
                    return (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-2xl border flex items-start justify-between gap-3 transition-colors ${
                          isSelected
                            ? 'bg-[#EBC9CD]/30 border-[#572632]'
                            : 'bg-[#FAF4F0]/75 border-[#E8D7C9]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedCaption(cap.text)}
                          className="text-left flex-1 cursor-pointer"
                        >
                          <p className="font-ui text-[10px] font-semibold tracking-wider uppercase text-[#572632]">
                            {cap.style}
                          </p>
                          <p className="font-decorative italic text-lg text-[#261B1D] mt-0.5 leading-snug">
                            “{cap.text}”
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(cap.text);
                            setCopiedCaption(cap.text);
                            setTimeout(() => setCopiedCaption(null), 1500);
                          }}
                          aria-label={`Copy ${cap.style} caption`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#E8D7C9] hover:border-[#572632]/40 font-ui text-[11px] font-semibold text-[#261B1D] cursor-pointer shrink-0"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3 text-[#572632]" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: MATCHING SONG SUGGESTIONS (INDIAN & INTERNATIONAL) */}
          {activeTab === 'songs' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl text-[#261B1D]">
                    Soundtrack Pairings
                  </h2>
                  <p className="font-body text-xs text-[#261B1D]/65">
                    Curated Indian & international songs matching this frame’s mood.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={assistLoading}
                  onClick={loadCaptionsAndSongs}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF4F0] border border-[#E8D7C9] hover:border-[#C58D98] font-ui text-xs font-semibold text-[#572632] cursor-pointer shrink-0 disabled:opacity-50"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${assistLoading ? 'animate-spin' : ''}`}
                  />
                  <span>Refresh</span>
                </button>
              </div>

              {assistLoading && !storyAssist && (
                <div className="py-10 flex flex-col items-center justify-center gap-2 text-center">
                  <Loader2 className="w-5 h-5 animate-spin text-[#572632]" />
                  <p className="font-body text-xs text-[#261B1D]/70">
                    Matching Indian & international tracks...
                  </p>
                </div>
              )}

              {assistError && (
                <div className="p-4 rounded-2xl bg-[#EBC9CD]/40 border border-[#572632]/20 space-y-2.5">
                  <div className="flex items-start gap-2 text-xs font-body text-[#261B1D]">
                    <AlertCircle className="w-4 h-4 text-[#572632] shrink-0 mt-0.5" />
                    <span>{assistError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={loadCaptionsAndSongs}
                    className="px-3 py-1.5 rounded-lg bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer"
                  >
                    Try Again
                  </button>
                </div>
              )}

              {storyAssist && (
                <div className="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
                  {storyAssist.songs.map((song, idx) => {
                    const active = selectedSong?.title === song.title;
                    return (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-2xl border transition-colors ${
                          active
                            ? 'bg-[#EBC9CD]/30 border-[#572632]'
                            : 'bg-[#FAF4F0]/75 border-[#E8D7C9]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedSong({
                                title: song.title,
                                artist: song.artist,
                              })
                            }
                            className="text-left flex-1 cursor-pointer min-w-0"
                          >
                            <p className="font-ui text-[10px] font-semibold tracking-wider uppercase text-[#572632]">
                              {song.origin} · {song.mood}
                            </p>
                            <p className="font-display text-base text-[#261B1D] mt-0.5 truncate">
                              {song.title}
                            </p>
                            <p className="font-body text-xs text-[#261B1D]/70 truncate">
                              {song.artist}
                            </p>
                          </button>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <a
                              href={song.spotifyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#E8D7C9] hover:border-[#572632]/45 font-ui text-[11px] font-semibold text-[#261B1D]"
                            >
                              <span>Spotify</span>
                              <ExternalLink className="w-3 h-3 text-[#572632]" />
                            </a>
                            <a
                              href={song.youtubeMusicUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#E8D7C9] hover:border-[#572632]/45 font-ui text-[11px] font-semibold text-[#261B1D]"
                            >
                              <span>YT Music</span>
                              <ExternalLink className="w-3 h-3 text-[#572632]" />
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Live Preview Modal */}
      {previewUrl && (
        <div
          className="fixed inset-0 z-50 bg-[#261B1D]/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewUrl(null)}
        >
          <div
            className="bg-[#FAF4F0] rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-[#E8D7C9]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="font-ui text-[11px] text-[#572632]">Live Frame Preview</p>
                <h3 className="font-display text-xl text-[#261B1D]">{template.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewUrl(null)}
                aria-label="Close live preview"
                className="w-8 h-8 rounded-full bg-[#FFFFFF] border border-[#E8D7C9] flex items-center justify-center text-[#261B1D] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mx-auto w-full max-w-[290px] rounded-2xl bg-[#EBC9CD]/35 p-4 flex flex-col gap-3 border border-[#E8D7C9]">
              {selectedSong && (
                <div className="bg-[#FFFFFF]/90 rounded-xl px-3 py-2 flex items-center gap-2 text-[#261B1D] shadow-xs">
                  <Music className="w-3.5 h-3.5 text-[#572632] shrink-0" />
                  <p className="font-ui text-[11px] font-semibold truncate">
                    {selectedSong.title} · {selectedSong.artist}
                  </p>
                </div>
              )}

              <img
                src={previewUrl}
                alt="Final framed picture preview"
                className="w-full max-h-[400px] object-contain rounded-lg shadow-md"
              />

              {selectedCaption && (
                <p className="font-decorative italic text-base text-center text-[#261B1D] line-clamp-2">
                  “{selectedCaption}”
                </p>
              )}
            </div>

            <div className="flex gap-2.5 mt-5">
              <button
                type="button"
                onClick={() => {
                  handleSaveCreation();
                  setPreviewUrl(null);
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EBC9CD] text-[#572632] font-ui text-xs font-semibold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Save Creation</span>
              </button>
              <button
                type="button"
                onClick={() => triggerDownload(previewUrl, `cutscene-${template.id}.png`)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PNG</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
