import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Canvas,
  FabricImage,
  FabricObject,
  IText,
  Pattern,
  Rect,
  filters,
  loadSVGFromString,
  util,
} from 'fabric';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  ImagePlus,
  Loader2,
  Music,
  Redo2,
  RotateCw,
  Save,
  Smartphone,
  Sparkles,
  Sticker,
  Type as TypeIcon,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { FRAME_BACKGROUND_SWATCHES, STICKER_OPTIONS } from '../data/frames';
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

type EditorTab = 'photos' | 'design' | 'story';
type FabricFilterId =
  | 'natural'
  | 'portra'
  | 'vintage'
  | 'kodachrome'
  | 'polaroid'
  | 'sepia'
  | 'bw';

interface SlotTransformState {
  imageUrl: string;
  offsetX: number;
  offsetY: number;
  zoom: number;
  angle: number;
  filterId: FabricFilterId;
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
  bgColor: string;
  bgPattern: FrameBackgroundPattern;
  borderWidth: number;
  borderColor: string;
  slotSpacing: number;
  texts: OverlayTextItem[];
  stickers: OverlayStickerItem[];
}

const FABRIC_FILTER_OPTIONS: { id: FabricFilterId; label: string }[] = [
  { id: 'natural', label: 'Natural' },
  { id: 'portra', label: 'Portra Warm' },
  { id: 'vintage', label: 'Vintage 74' },
  { id: 'kodachrome', label: 'Kodachrome' },
  { id: 'polaroid', label: 'Instant 600' },
  { id: 'sepia', label: 'Archival Sepia' },
  { id: 'bw', label: 'Ilford B&W' },
];

const PATTERN_OPTIONS: { id: FrameBackgroundPattern; label: string }[] = [
  { id: 'solid', label: 'Solid Paper' },
  { id: 'gingham-rose', label: 'Rose Gingham' },
  { id: 'gingham-sage', label: 'Sage Gingham' },
  { id: 'paper-grain', label: 'Textured Paper' },
  { id: 'kraft', label: 'Kraft Board' },
  { id: 'checker-y2k', label: 'Y2K Checker' },
  { id: 'film-dark', label: 'Darkroom Film' },
];

const STICKER_SVGS: Record<StickerId, string> = {
  bow: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 48"><path d="M32 24C22 10 8 10 8 20C8 29 22 28 32 24ZM32 24C42 10 56 10 56 20C56 29 42 28 32 24Z" fill="#E8C9CC" stroke="#352C2A" stroke-width="2"/><path d="M29 26L20 43M35 26L44 43" stroke="#352C2A" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="24" r="4" fill="#FAF7F0" stroke="#352C2A" stroke-width="2"/></svg>`,
  flower: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><circle cx="28" cy="14" r="7" fill="#E8C9CC" stroke="#352C2A" stroke-width="1.6"/><circle cx="40" cy="24" r="7" fill="#DCD5EE" stroke="#352C2A" stroke-width="1.6"/><circle cx="35" cy="38" r="7" fill="#E8C9CC" stroke="#352C2A" stroke-width="1.6"/><circle cx="21" cy="38" r="7" fill="#DCD5EE" stroke="#352C2A" stroke-width="1.6"/><circle cx="16" cy="24" r="7" fill="#E8C9CC" stroke="#352C2A" stroke-width="1.6"/><circle cx="28" cy="27" r="5" fill="#F2E6B9" stroke="#352C2A" stroke-width="1.6"/></svg>`,
  stamp: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 52"><rect x="4" y="4" width="56" height="44" rx="2" fill="#FAF7F0" stroke="#352C2A" stroke-width="1.6" stroke-dasharray="4 2"/><rect x="9" y="9" width="46" height="34" fill="#F2E6B9"/><path d="M14 33C20 26 26 26 32 33C38 24 44 24 50 31" stroke="#352C2A" stroke-width="1.5" stroke-linecap="round"/><circle cx="43" cy="18" r="3.5" fill="#E8C9CC" stroke="#352C2A" stroke-width="1.3"/></svg>`,
  'film-date': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 28"><rect x="1" y="1" width="108" height="26" rx="4" fill="#352C2A" fill-opacity="0.88"/><text x="55" y="18" text-anchor="middle" font-family="monospace" font-size="13" fill="#E89B4C">’26 12 01</text></svg>`,
  'wax-seal': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><circle cx="28" cy="28" r="20" fill="#E8C9CC" stroke="#352C2A" stroke-width="1.6"/><circle cx="28" cy="28" r="12" fill="none" stroke="#352C2A" stroke-width="1.3"/><path d="M28 21V35M23 28H33" stroke="#352C2A" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  starlight: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M24 4L27.5 20.5L44 24L27.5 27.5L24 44L20.5 27.5L4 24L20.5 20.5L24 4Z" fill="#F2E6B9" stroke="#352C2A" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
};

function createInitialSnapshot(
  template: DiscoverFrameTemplate,
  initialPhotoUrl?: string
): EditorSnapshot {
  const slots: Record<string, SlotTransformState> = {};
  template.slots.forEach((s, idx) => {
    slots[s.id] = {
      imageUrl: idx === 0 && initialPhotoUrl ? initialPhotoUrl : s.sampleImage || template.previewImage,
      offsetX: 0,
      offsetY: 0,
      zoom: 1,
      angle: s.rotation || 0,
      filterId: 'natural',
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

  return {
    slots,
    bgColor: template.background.color,
    bgPattern: template.background.pattern,
    borderWidth: template.background.borderWidth,
    borderColor: template.background.borderColor,
    slotSpacing: template.background.innerSpacing,
    texts,
    stickers,
  };
}

function createPatternTile(
  pattern: FrameBackgroundPattern,
  baseColor: string
): Pattern | string {
  if (pattern === 'solid' || pattern === 'film-dark') {
    return pattern === 'film-dark' ? '#352C2A' : baseColor;
  }

  const tile = document.createElement('canvas');
  tile.width = 40;
  tile.height = 40;
  const ctx = tile.getContext('2d');
  if (!ctx) return baseColor;

  ctx.fillStyle = pattern === 'kraft' ? '#EAE0D0' : baseColor;
  ctx.fillRect(0, 0, 40, 40);

  if (pattern === 'gingham-rose') {
    ctx.fillStyle = 'rgba(232, 201, 204, 0.42)';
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
    ctx.fillStyle = 'rgba(53, 44, 42, 0.06)';
    for (let x = 4; x < 40; x += 10) {
      for (let y = 4; y < 40; y += 10) {
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    }
  } else if (pattern === 'floral-wash') {
    ctx.fillStyle = 'rgba(232, 201, 204, 0.25)';
    ctx.beginPath();
    ctx.arc(20, 20, 14, 0, Math.PI * 2);
    ctx.fill();
  }

  return new Pattern({ source: tile, repeat: 'repeat' });
}

function buildFabricFilters(filterId: FabricFilterId) {
  switch (filterId) {
    case 'portra':
      return [
        new filters.Brightness({ brightness: 0.05 }),
        new filters.Contrast({ contrast: 0.06 }),
        new filters.Saturation({ saturation: 0.14 }),
      ];
    case 'vintage':
      return [new filters.Vintage(), new filters.Contrast({ contrast: -0.06 })];
    case 'kodachrome':
      return [new filters.Kodachrome()];
    case 'polaroid':
      return [new filters.Polaroid()];
    case 'sepia':
      return [new filters.Sepia(), new filters.Brightness({ brightness: 0.03 })];
    case 'bw':
      return [new filters.Grayscale(), new filters.Contrast({ contrast: 0.14 })];
    default:
      return [];
  }
}

export const FabricFrameEditor: React.FC<FabricFrameEditorProps> = ({
  template,
  initialPhotoUrl,
  backLabel = 'Back',
  onBack,
  onSaveCreation,
}) => {
  const canvasDomRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<Canvas | null>(null);
  const slotImgMapRef = useRef<Record<string, FabricImage>>({});
  const isRenderingRef = useRef<boolean>(false);

  // Display scale so a 900x1200 logical canvas fits neatly inside the editor column
  const logicalW = template.canvasDimensions.width;
  const logicalH = template.canvasDimensions.height;
  const displayScale = useMemo(() => {
    const maxW = 430;
    const maxH = 540;
    return Math.min(maxW / logicalW, maxH / logicalH);
  }, [logicalW, logicalH]);

  const [history, setHistory] = useState<EditorSnapshot[]>(() => [
    createInitialSnapshot(template, initialPhotoUrl),
  ]);
  const [historyIdx, setHistoryIdx] = useState<number>(0);
  const currentState = history[historyIdx];

  const [activeTab, setActiveTab] = useState<EditorTab>('photos');
  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    template.slots[0]?.id || ''
  );
  const [newTextValue, setNewTextValue] = useState<string>('Golden hour memory');
  const [newTextFont, setNewTextFont] = useState<string>('Cormorant Garamond');

  // Step 11: Song & Caption AI Assistant inside Editor
  const [storyNotes, setStoryNotes] = useState<string>('');
  const [storyAssist, setStoryAssist] = useState<StoryAssistResult | null>(null);
  const [assistLoading, setAssistLoading] = useState<boolean>(false);
  const [assistError, setAssistError] = useState<string | null>(null);
  const [selectedSong, setSelectedSong] = useState<{ title: string; artist: string } | null>(
    null
  );
  const [selectedCaption, setSelectedCaption] = useState<string>('');
  const [copiedCaption, setCopiedCaption] = useState<string | null>(null);

  // Story Preview modal
  const [storyPreviewUrl, setStoryPreviewUrl] = useState<string | null>(null);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  const singleFileInputRef = useRef<HTMLInputElement>(null);
  const multiFileInputRef = useRef<HTMLInputElement>(null);

  const commitState = useCallback(
    (updater: (prev: EditorSnapshot) => EditorSnapshot) => {
      setHistory((prevHist) => {
        const base = prevHist[historyIdx] || prevHist[0];
        const next = updater(base);
        const sliced = prevHist.slice(0, historyIdx + 1);
        const updated = [...sliced, next].slice(-25);
        setHistoryIdx(updated.length - 1);
        return updated;
      });
    },
    [historyIdx]
  );

  const canUndo = historyIdx > 0;
  const canRedo = historyIdx < history.length - 1;

  const handleUndo = () => {
    if (canUndo) setHistoryIdx((i) => i - 1);
  };

  const handleRedo = () => {
    if (canRedo) setHistoryIdx((i) => i + 1);
  };

  // Initialize Fabric.js Canvas once per template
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

  // Synchronize current EditorSnapshot -> Fabric.js Canvas
  useEffect(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    let cancelled = false;

    const renderScene = async () => {
      isRenderingRef.current = true;
      canvas.clear();
      slotImgMapRef.current = {};

      // 1. Background pattern or color
      const bgFill = createPatternTile(currentState.bgPattern, currentState.bgColor);
      canvas.backgroundColor = bgFill as string;

      // Outer frame border
      if (currentState.borderWidth > 0) {
        const frameBorder = new Rect({
          left: currentState.borderWidth,
          top: currentState.borderWidth,
          width: logicalW - currentState.borderWidth * 2,
          height: logicalH - currentState.borderWidth * 2,
          fill: 'transparent',
          stroke: currentState.borderColor,
          strokeWidth: currentState.borderWidth * 2,
          selectable: false,
          evented: false,
        });
        canvas.add(frameBorder);
      }

      // Film sprocket holes if darkroom film
      if (
        template.layoutType === 'film-strip' ||
        currentState.bgPattern === 'film-dark'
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
              fill: 'rgba(250, 247, 240, 0.35)',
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
              fill: 'rgba(250, 247, 240, 0.35)',
              selectable: false,
              evented: false,
            })
          );
        }
      }

      // 2. Render each Slot Mat + Clipped Interactive Photo
      for (const slot of template.slots) {
        if (cancelled) return;
        const slotState = currentState.slots[slot.id];
        if (!slotState) continue;

        const sw = slot.width * logicalW;
        const sh = slot.height * logicalH;
        const cx = slot.x * logicalW + sw / 2;
        const cy = slot.y * logicalH + sh / 2;

        // White paper slot mat
        const matPad = currentState.slotSpacing;
        const matRect = new Rect({
          left: cx,
          top: cy,
          width: sw,
          height: sh,
          originX: 'center',
          originY: 'center',
          angle: slot.rotation || 0,
          fill: '#FFFFFF',
          stroke: 'rgba(53, 44, 42, 0.12)',
          strokeWidth: 1,
          selectable: false,
          evented: false,
        });
        canvas.add(matRect);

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
            cornerColor: '#352C2A',
            cornerStrokeColor: '#FAF7F0',
            borderColor: '#352C2A',
            transparentCorners: false,
          });
          (img as FabricObject & { data?: Record<string, unknown> }).data = {
            kind: 'slot-photo',
            slotId: slot.id,
            cx,
            cy,
            baseScale,
          };

          const applied = buildFabricFilters(slotState.filterId);
          if (applied.length > 0) {
            img.filters = applied;
            img.applyFilters();
          }

          slotImgMapRef.current[slot.id] = img;
          canvas.add(img);
        } catch {
          // Fallback tinted slot rect
          canvas.add(
            new Rect({
              left: cx,
              top: cy,
              width: innerW,
              height: innerH,
              originX: 'center',
              originY: 'center',
              fill: '#E8C9CC',
              selectable: false,
            })
          );
        }
      }

      // 3. Render Stickers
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
            cornerColor: '#352C2A',
            borderColor: '#352C2A',
          });
          (group as FabricObject & { data?: Record<string, unknown> }).data = {
            kind: 'sticker',
            stickerItemId: st.id,
          };
          canvas.add(group);
        } catch {
          // Ignore malformed sticker
        }
      }

      // 4. Render Editable Texts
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
          cornerColor: '#352C2A',
          borderColor: '#352C2A',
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

  // Listen to direct interactive Fabric canvas modifications (drag, scale, rotate, text edit)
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
                  fontSize: Math.round(
                    (itext.fontSize || t.fontSize) * (target.scaleX || 1)
                  ),
                }
              : t
          ),
        }));
      } else if (data.kind === 'sticker' && typeof data.stickerItemId === 'string') {
        const stickerItemId = data.stickerItemId;
        commitState((prev) => ({
          ...prev,
          stickers: prev.stickers.map((s) =>
            s.id === stickerItemId
              ? {
                  ...s,
                  x: (target.left || 0) / logicalW,
                  y: (target.top || 0) / logicalH,
                  scale: Number(((target.scaleX || 1.45) / 1.45).toFixed(2)),
                  angle: Math.round(target.angle || 0),
                }
              : s
          ),
        }));
      }
    };

    const handleSelection = (e: { selected?: FabricObject[] }) => {
      const first = e.selected?.[0] as (FabricObject & { data?: Record<string, unknown> }) | undefined;
      if (first?.data?.kind === 'slot-photo' && typeof first.data.slotId === 'string') {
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

  const handleAddText = () => {
    if (!newTextValue.trim()) return;
    const id = `txt-${Date.now()}`;
    commitState((prev) => ({
      ...prev,
      texts: [
        ...prev.texts,
        {
          id,
          text: newTextValue.trim(),
          x: 0.5,
          y: 0.5,
          fontFamily: newTextFont,
          fontSize: 36,
          color: currentState.bgPattern === 'film-dark' ? '#FAF7F0' : '#352C2A',
        },
      ],
    }));
  };

  const handleAddSticker = (stickerId: StickerId) => {
    commitState((prev) => ({
      ...prev,
      stickers: [
        ...prev.stickers,
        {
          id: `st-${Date.now()}`,
          stickerId,
          x: 0.5,
          y: 0.5,
          scale: 1,
          angle: 0,
        },
      ],
    }));
  };

  const handleGetStorySuggestions = async () => {
    setAssistLoading(true);
    setAssistError(null);
    try {
      const data = await fetchFrameStoryAssist({
        frameName: template.name,
        occasion: template.occasionTags.join(', '),
        aesthetic: template.aestheticTags.join(', '),
        customNotes: storyNotes,
      });
      setStoryAssist(data);
      if (data.songs[0]) {
        setSelectedSong({ title: data.songs[0].title, artist: data.songs[0].artist });
      }
      if (data.captions[0]) {
        setSelectedCaption(data.captions[0].text);
      }
    } catch (err) {
      setAssistError(
        err instanceof Error
          ? err.message
          : 'Could not fetch song & caption suggestions.'
      );
    } finally {
      setAssistLoading(false);
    }
  };

  const exportCanvasDataUrl = (): string => {
    const canvas = fabricRef.current;
    if (!canvas) return '';
    canvas.discardActiveObject();
    canvas.renderAll();
    return canvas.toDataURL({ format: 'png', multiplier: 1.5 });
  };

  const handleExportPng = () => {
    const dataUrl = exportCanvasDataUrl();
    if (dataUrl) {
      triggerDownload(dataUrl, `cutscene-${template.id}.png`);
    }
  };

  const handleSaveToStudio = () => {
    const dataUrl = exportCanvasDataUrl();
    if (!dataUrl) return;
    onSaveCreation({
      id: `creation-discover-${Date.now()}`,
      title: currentState.texts[0]?.text || template.name,
      type: 'frame',
      aesthetic: template.aestheticTags[0] || 'Editorial',
      dataUrl,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      notes: `${template.occasionTags[0]} · ${template.name}`,
    });
    setSaveToast('Saved to My Studio');
    setTimeout(() => setSaveToast(null), 2200);
  };

  const handleOpenStoryPreview = () => {
    const dataUrl = exportCanvasDataUrl();
    if (dataUrl) {
      setStoryPreviewUrl(dataUrl);
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-8 pt-6 pb-24 md:pb-16">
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

      {/* Top Editor Header */}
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
              {template.occasionTags[0]} · {template.aestheticTags.join(' / ')}
            </p>
            <h1 className="font-display text-xl sm:text-2xl text-[#261B1D] truncate">
              {template.name}
            </h1>
          </div>
        </div>

        {/* Undo / Redo / Preview Story / Export */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!canUndo}
            onClick={handleUndo}
            aria-label="Undo edit"
            className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] text-[#261B1D] disabled:opacity-35 hover:bg-[#FAF4F0] cursor-pointer"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={handleRedo}
            aria-label="Redo edit"
            className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] text-[#261B1D] disabled:opacity-35 hover:bg-[#FAF4F0] cursor-pointer"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleOpenStoryPreview}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E8D7C9]/75 text-[#261B1D] font-ui text-xs font-semibold hover:bg-[#E8D7C9] cursor-pointer"
          >
            <Smartphone className="w-3.5 h-3.5 text-[#572632]" />
            <span>Preview Story</span>
          </button>
          <button
            type="button"
            onClick={handleSaveToStudio}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EBC9CD] text-[#572632] font-ui text-xs font-semibold hover:bg-[#EBC9CD]/85 cursor-pointer"
          >
            {saveToast ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            <span>{saveToast || 'Save'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportPng}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold hover:bg-[#572632]/90 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Creation</span>
          </button>
        </div>
      </div>

      {/* Main Editor Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 pt-6 items-start">
        {/* Left: Interactive Fabric.js Canvas */}
        <div className="lg:col-span-6 bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-4 sm:p-6 flex flex-col items-center shadow-[0_6px_24px_rgba(53,44,42,0.05)]">
          <div
            className="overflow-hidden rounded-xl shadow-[0_14px_34px_rgba(53,44,42,0.14)] border border-[#352C2A]/10"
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

          <p className="font-ui text-[11px] text-[#352C2A]/60 mt-3 text-center">
            Tip: Drag photos directly inside any slot, double-click text to edit inline, or
            drag stickers anywhere on the frame.
          </p>
        </div>

        {/* Right: Modular Tool Controls */}
        <div className="lg:col-span-6 bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-5 sm:p-6 space-y-5">
          {/* Tool Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#FAF7F0] border border-[#352C2A]/10">
            {[
              { id: 'photos' as const, label: 'Photos & Slots' },
              { id: 'design' as const, label: 'Style & Stickers' },
              { id: 'story' as const, label: 'Songs & Captions' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`py-2 px-2 rounded-lg font-ui text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-[#352C2A] text-[#FAF7F0]'
                    : 'text-[#352C2A]/70 hover:text-[#352C2A]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* TAB 1: PHOTOS & SLOTS */}
          {activeTab === 'photos' && (
            <div className="space-y-5">
              {/* Upload actions */}
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => singleFileInputRef.current?.click()}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#352C2A] text-[#FAF7F0] font-ui text-xs font-semibold cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    Upload Photo ({template.slots.find((s) => s.id === selectedSlotId)?.label || 'Slot'})
                  </span>
                </button>
                {template.slots.length > 1 && (
                  <button
                    type="button"
                    onClick={() => multiFileInputRef.current?.click()}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F2E6B9] text-[#352C2A] font-ui text-xs font-semibold cursor-pointer"
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>Add Multiple Photos</span>
                  </button>
                )}
              </div>

              {/* Slot Selector */}
              <div>
                <p className="font-ui text-xs font-semibold text-[#352C2A]/75 mb-2">
                  Select Frame Slot ({template.slots.length} total)
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {template.slots.map((slot, idx) => {
                    const active = selectedSlotId === slot.id;
                    const slotThumb = currentState.slots[slot.id]?.imageUrl;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setSelectedSlotId(slot.id)}
                        className={`p-2 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#FAF7F0] border-[#352C2A]'
                            : 'bg-[#FFFFFF] border-[#352C2A]/12 hover:bg-[#FAF7F0]'
                        }`}
                      >
                        <img
                          src={slotThumb}
                          alt={slot.label}
                          className="w-9 h-9 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-ui text-[11px] font-semibold text-[#352C2A] truncate">
                            Slot {idx + 1}
                          </p>
                          <p className="font-body text-[10px] text-[#352C2A]/60 truncate">
                            {slot.label}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Slot Transform & Filter Controls */}
              {activeSlotState && (
                <div className="space-y-4 pt-3 border-t border-[#352C2A]/10">
                  <div className="grid grid-cols-2 gap-4">
                    <label className="block">
                      <div className="flex justify-between text-xs font-ui text-[#352C2A]/75 mb-1">
                        <span>Zoom / Crop</span>
                        <span className="tabular-nums">{activeSlotState.zoom.toFixed(2)}x</span>
                      </div>
                      <input
                        type="range"
                        min={0.7}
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
                        className="w-full accent-[#352C2A]"
                      />
                    </label>

                    <label className="block">
                      <div className="flex justify-between text-xs font-ui text-[#352C2A]/75 mb-1">
                        <span>Rotate Image</span>
                        <span className="tabular-nums">{activeSlotState.angle}°</span>
                      </div>
                      <input
                        type="range"
                        min={-180}
                        max={180}
                        step={1}
                        value={activeSlotState.angle}
                        onChange={(e) => {
                          const a = Number(e.target.value);
                          commitState((prev) => ({
                            ...prev,
                            slots: {
                              ...prev.slots,
                              [selectedSlotId]: {
                                ...prev.slots[selectedSlotId],
                                angle: a,
                              },
                            },
                          }));
                        }}
                        className="w-full accent-[#352C2A]"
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
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF7F0] border border-[#352C2A]/12 font-ui text-xs font-medium text-[#352C2A] cursor-pointer"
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
                      className="px-3 py-1.5 rounded-lg bg-[#FAF7F0] border border-[#352C2A]/12 font-ui text-xs font-medium text-[#352C2A] cursor-pointer"
                    >
                      Center & Fit
                    </button>
                    <button
                      type="button"
                      onClick={() => singleFileInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg bg-[#E8C9CC]/50 font-ui text-xs font-semibold text-[#352C2A] cursor-pointer"
                    >
                      Replace Image
                    </button>
                  </div>

                  {/* Fabric Photo Filters */}
                  <div>
                    <p className="font-ui text-xs font-semibold text-[#352C2A]/75 mb-2">
                      Photo Film Filter
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {FABRIC_FILTER_OPTIONS.map((f) => {
                        const active = activeSlotState.filterId === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() =>
                              commitState((prev) => ({
                                ...prev,
                                slots: {
                                  ...prev.slots,
                                  [selectedSlotId]: {
                                    ...prev.slots[selectedSlotId],
                                    filterId: f.id,
                                  },
                                },
                              }))
                            }
                            className={`px-3 py-1.5 rounded-lg font-ui text-xs cursor-pointer transition-colors ${
                              active
                                ? 'bg-[#352C2A] text-[#FAF7F0] font-semibold'
                                : 'bg-[#FAF7F0] text-[#352C2A]/80 border border-[#352C2A]/10'
                            }`}
                          >
                            {f.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: STYLE, BACKGROUNDS, BORDERS, STICKERS & TEXT */}
          {activeTab === 'design' && (
            <div className="space-y-5">
              {/* Background Color */}
              <div>
                <p className="font-ui text-xs font-semibold text-[#352C2A]/75 mb-2">
                  Background Colour
                </p>
                <div className="flex flex-wrap gap-2">
                  {FRAME_BACKGROUND_SWATCHES.map((sw) => (
                    <button
                      key={sw.hex}
                      type="button"
                      title={sw.label}
                      onClick={() =>
                        commitState((prev) => ({
                          ...prev,
                          bgColor: sw.hex,
                          bgPattern:
                            sw.hex === '#352C2A'
                              ? 'film-dark'
                              : prev.bgPattern === 'film-dark'
                              ? 'solid'
                              : prev.bgPattern,
                        }))
                      }
                      className={`w-8 h-8 rounded-lg border cursor-pointer ${
                        currentState.bgColor === sw.hex
                          ? 'ring-2 ring-[#352C2A] ring-offset-2'
                          : 'border-[#352C2A]/20'
                      }`}
                      style={{ backgroundColor: sw.hex }}
                    />
                  ))}
                </div>
              </div>

              {/* Background Pattern */}
              <div>
                <p className="font-ui text-xs font-semibold text-[#352C2A]/75 mb-2">
                  Paper & Pattern Texture
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {PATTERN_OPTIONS.map((pat) => (
                    <button
                      key={pat.id}
                      type="button"
                      onClick={() =>
                        commitState((prev) => ({
                          ...prev,
                          bgPattern: pat.id,
                        }))
                      }
                      className={`px-3 py-1.5 rounded-lg font-ui text-xs cursor-pointer ${
                        currentState.bgPattern === pat.id
                          ? 'bg-[#352C2A] text-[#FAF7F0] font-semibold'
                          : 'bg-[#FAF7F0] text-[#352C2A]/80 border border-[#352C2A]/10'
                      }`}
                    >
                      {pat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Borders & Spacing */}
              <div className="grid grid-cols-2 gap-4">
                <label className="block">
                  <div className="flex justify-between text-xs font-ui text-[#352C2A]/75 mb-1">
                    <span>Outer Border</span>
                    <span className="tabular-nums">{currentState.borderWidth}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={14}
                    value={currentState.borderWidth}
                    onChange={(e) =>
                      commitState((prev) => ({
                        ...prev,
                        borderWidth: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[#352C2A]"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs font-ui text-[#352C2A]/75 mb-1">
                    <span>Slot Mat Spacing</span>
                    <span className="tabular-nums">{currentState.slotSpacing}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={28}
                    value={currentState.slotSpacing}
                    onChange={(e) =>
                      commitState((prev) => ({
                        ...prev,
                        slotSpacing: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[#352C2A]"
                  />
                </label>
              </div>

              {/* Add Stickers */}
              <div>
                <p className="font-ui text-xs font-semibold text-[#352C2A]/75 mb-2 flex items-center gap-1.5">
                  <Sticker className="w-3.5 h-3.5" />
                  <span>Add Draggable Sticker</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {STICKER_OPTIONS.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleAddSticker(st.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#FAF7F0] hover:bg-[#E8C9CC]/40 border border-[#352C2A]/10 font-ui text-xs text-[#352C2A] cursor-pointer"
                    >
                      + {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Add Custom Text */}
              <div className="pt-2 border-t border-[#352C2A]/10 space-y-2.5">
                <p className="font-ui text-xs font-semibold text-[#352C2A]/75 flex items-center gap-1.5">
                  <TypeIcon className="w-3.5 h-3.5" />
                  <span>Add Typography Layer</span>
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={newTextValue}
                    onChange={(e) => setNewTextValue(e.target.value)}
                    placeholder="Write caption or date..."
                    className="flex-1 px-3 py-2 rounded-xl bg-[#FAF7F0] border border-[#352C2A]/15 font-body text-sm text-[#352C2A]"
                  />
                  <select
                    value={newTextFont}
                    onChange={(e) => setNewTextFont(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-[#FAF7F0] border border-[#352C2A]/15 font-ui text-xs text-[#352C2A]"
                  >
                    <option value="Cormorant Garamond">Cormorant Italic</option>
                    <option value="Playfair Display">Playfair Serif</option>
                    <option value="DM Sans">DM Sans</option>
                    <option value="Manrope">Manrope</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleAddText}
                    className="px-4 py-2 rounded-xl bg-[#352C2A] text-[#FAF7F0] font-ui text-xs font-semibold cursor-pointer shrink-0"
                  >
                    Add Text
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SONGS & CAPTIONS (STEP 11 WORKFLOW) */}
          {activeTab === 'story' && (
            <div className="space-y-4">
              <div>
                <label className="block font-ui text-xs font-semibold text-[#352C2A]/75 mb-1.5">
                  Memory Details (Optional)
                </label>
                <input
                  type="text"
                  value={storyNotes}
                  onChange={(e) => setStoryNotes(e.target.value)}
                  placeholder={`e.g., ${template.occasionTags[0]} with friends at sunset`}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-[#352C2A]/15 font-body text-sm text-[#352C2A]"
                />
              </div>

              <button
                type="button"
                disabled={assistLoading}
                onClick={handleGetStorySuggestions}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#352C2A] text-[#FAF7F0] font-ui text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {assistLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Curating Songs & Captions...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Get Song Suggestions & Generate Captions</span>
                  </>
                )}
              </button>

              {assistError && (
                <div className="p-3.5 rounded-xl bg-[#E8C9CC]/40 border border-[#352C2A]/15 flex items-start gap-2 text-xs font-body text-[#352C2A]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{assistError}</span>
                </div>
              )}

              {storyAssist && (
                <div className="space-y-4 pt-2">
                  <div>
                    <p className="font-ui text-xs font-semibold text-[#352C2A]/75 mb-2 flex items-center gap-1.5">
                      <Music className="w-3.5 h-3.5" />
                      <span>Song Suggestions (select for Story Preview)</span>
                    </p>
                    <div className="space-y-2">
                      {storyAssist.songs.map((song, i) => {
                        const active = selectedSong?.title === song.title;
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() =>
                              setSelectedSong({ title: song.title, artist: song.artist })
                            }
                            className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#DCD5EE]/55 border-[#352C2A]'
                                : 'bg-[#FAF7F0] border-[#352C2A]/10'
                            }`}
                          >
                            <p className="font-ui text-xs font-semibold text-[#352C2A]">
                              {song.title} · {song.artist}
                            </p>
                            <p className="font-body text-[11px] text-[#352C2A]/70 mt-0.5">
                              {song.mood}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="font-ui text-xs font-semibold text-[#352C2A]/75 mb-2">
                      Generated Captions (click to copy or preview)
                    </p>
                    <div className="space-y-2">
                      {storyAssist.captions.map((cap, i) => (
                        <div
                          key={i}
                          className={`p-3 rounded-xl border flex items-start justify-between gap-2 ${
                            selectedCaption === cap.text
                              ? 'bg-[#E8C9CC]/35 border-[#352C2A]'
                              : 'bg-[#FAF7F0] border-[#352C2A]/10'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedCaption(cap.text)}
                            className="text-left flex-1 cursor-pointer"
                          >
                            <p className="font-ui text-[10px] font-semibold text-[#352C2A]/60">
                              {cap.tone}
                            </p>
                            <p className="font-decorative italic text-base text-[#352C2A]">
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
                            className="p-1.5 rounded-lg hover:bg-[#FFFFFF] text-[#352C2A]/70 cursor-pointer shrink-0"
                            title="Copy caption"
                          >
                            {copiedCaption === cap.text ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 9:16 Story Preview Modal */}
      {storyPreviewUrl && (
        <div
          className="fixed inset-0 z-50 bg-[#352C2A]/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setStoryPreviewUrl(null)}
        >
          <div
            className="bg-[#FAF7F0] rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-[#352C2A]/12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="font-ui text-[11px] text-[#352C2A]/60">Story Preview · 9:16</p>
                <h3 className="font-display text-xl text-[#352C2A]">{template.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setStoryPreviewUrl(null)}
                className="p-2 rounded-lg hover:bg-[#352C2A]/8 text-[#352C2A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mx-auto w-full max-w-[270px] aspect-[9/16] rounded-2xl bg-[#E8C9CC]/45 p-4 flex flex-col justify-between border border-[#352C2A]/12 shadow-inner">
              {selectedSong ? (
                <div className="bg-[#FFFFFF]/90 rounded-xl px-3 py-2 flex items-center gap-2 text-[#352C2A] shadow-xs">
                  <Music className="w-3.5 h-3.5 shrink-0" />
                  <p className="font-ui text-[11px] font-semibold truncate">
                    {selectedSong.title} · {selectedSong.artist}
                  </p>
                </div>
              ) : (
                <p className="font-ui text-[10px] tracking-[0.2em] text-center text-[#352C2A]/65">
                  CUTSCENE STORY
                </p>
              )}

              <img
                src={storyPreviewUrl}
                alt="Final story frame preview"
                className="w-full max-h-[65%] object-contain rounded-lg shadow-md my-auto"
              />

              <p className="font-decorative italic text-base text-center text-[#352C2A] line-clamp-2">
                {selectedCaption || currentState.texts[0]?.text || template.name}
              </p>
            </div>

            <div className="flex gap-2.5 mt-5">
              <button
                type="button"
                onClick={() => {
                  handleSaveToStudio();
                  setStoryPreviewUrl(null);
                }}
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#E8C9CC] text-[#352C2A] font-ui text-xs font-semibold cursor-pointer"
              >
                Save to Studio
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerDownload(storyPreviewUrl, `cutscene-${template.id}.png`);
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#352C2A] text-[#FAF7F0] font-ui text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Final PNG</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
