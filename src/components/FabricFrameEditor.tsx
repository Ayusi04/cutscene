import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Canvas,
  Circle,
  Ellipse,
  FabricImage,
  FabricObject,
  Gradient,
  IText,
  Line,
  Path,
  Pattern,
  Polygon,
  Rect,
  filters,
  loadSVGFromString,
  util,
} from 'fabric';
import {
  AlertCircle,
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  Bookmark,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileCheck2,
  FlipHorizontal,
  ImageOff,
  ImagePlus,
  Loader2,
  Music,
  Palette,
  Plus,
  Redo2,
  RefreshCw,
  RotateCw,
  Save,
  Sliders,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import {
  DiscoverFrameTemplate,
  EditorSlotDraftState,
  EditorStickerDraftItem,
  EditorTextDraftItem,
  FrameBackgroundPattern,
  FrameDraft,
  FrameSlotShape,
  SavedCaptionItem,
  StickerId,
  StoryAssistResult,
  StudioCreation,
} from '../types/cutscene';
import {
  FRAME_BACKGROUND_SWATCHES,
  STICKER_OPTIONS,
} from '../data/discoverFrames';
import { fetchFrameStoryAssist } from '../services/sceneApi';
import { fileToDataUrl, triggerDownload } from '../utils/canvasExport';

interface FabricFrameEditorProps {
  template: DiscoverFrameTemplate;
  initialPhotoUrl?: string;
  initialDraft?: FrameDraft;
  savedCaptions?: SavedCaptionItem[];
  backLabel?: string;
  onBack: () => void;
  onSaveCreation: (creation: StudioCreation) => void;
  onSaveDraft?: (draft: FrameDraft) => void;
  onToggleSaveCaption?: (text: string, theme?: string) => void;
}

type EditorTab = 'photo' | 'captions' | 'songs';
type PhotoFilterId =
  | 'natural'
  | 'warm-film'
  | 'soft-pastel'
  | 'bw-editorial'
  | 'vintage-sepia';

interface EditorSnapshot {
  slots: Record<string, EditorSlotDraftState>;
  texts: EditorTextDraftItem[];
  stickers: EditorStickerDraftItem[];
  bgColor: string;
  bgPattern: FrameBackgroundPattern;
}

const FONT_STYLE_OPTIONS = [
  { label: 'Editorial Serif', value: 'Playfair Display' },
  { label: 'Handwritten Italic', value: 'Cormorant Garamond' },
  { label: 'Clean Body', value: 'DM Sans' },
  { label: 'Tracking Sans', value: 'Manrope' },
];

const TEXT_COLOR_SWATCHES = [
  '#261B1D',
  '#572632',
  '#C58D98',
  '#FAF4F0',
  '#E8D7C9',
  '#FFFFFF',
];

const FILTER_OPTIONS: { id: PhotoFilterId; label: string }[] = [
  { id: 'natural', label: 'Natural' },
  { id: 'warm-film', label: 'Warm Film' },
  { id: 'soft-pastel', label: 'Soft Pastel' },
  { id: 'bw-editorial', label: 'Editorial B&W' },
  { id: 'vintage-sepia', label: 'Vintage Sepia' },
];

const PATTERN_OPTIONS: { id: FrameBackgroundPattern; label: string }[] = [
  { id: 'solid', label: 'Solid' },
  { id: 'paper-grain', label: 'Paper' },
  { id: 'linen-warm', label: 'Linen' },
  { id: 'gingham-rose', label: 'Rose Gingham' },
  { id: 'gingham-butter', label: 'Butter Gingham' },
  { id: 'gingham-lavender', label: 'Lilac Gingham' },
  { id: 'newsprint', label: 'Newsprint' },
  { id: 'lined-diary', label: 'Diary Lines' },
  { id: 'marigold-festive', label: 'Marigold' },
  { id: 'film-dark', label: 'Film Matte' },
];

const STICKER_SVGS: Record<StickerId, string> = {
  bow: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 48"><path d="M32 24C22 10 8 10 8 20C8 29 22 28 32 24ZM32 24C42 10 56 10 56 20C56 29 42 28 32 24Z" fill="#EBC9CD" stroke="#572632" stroke-width="2"/><path d="M29 26L20 43M35 26L44 43" stroke="#572632" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="24" r="4" fill="#FAF4F0" stroke="#572632" stroke-width="2"/></svg>`,
  flower: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><circle cx="28" cy="14" r="7" fill="#EBC9CD" stroke="#261B1D" stroke-width="1.6"/><circle cx="40" cy="24" r="7" fill="#E8D7C9" stroke="#261B1D" stroke-width="1.6"/><circle cx="35" cy="38" r="7" fill="#EBC9CD" stroke="#261B1D" stroke-width="1.6"/><circle cx="21" cy="38" r="7" fill="#E8D7C9" stroke="#261B1D" stroke-width="1.6"/><circle cx="16" cy="24" r="7" fill="#EBC9CD" stroke="#261B1D" stroke-width="1.6"/><circle cx="28" cy="27" r="5" fill="#C58D98" stroke="#261B1D" stroke-width="1.6"/></svg>`,
  stamp: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 52"><rect x="4" y="4" width="56" height="44" rx="2" fill="#FAF4F0" stroke="#572632" stroke-width="1.6" stroke-dasharray="4 2"/><rect x="9" y="9" width="46" height="34" fill="#E8D7C9"/><path d="M14 33C20 26 26 26 32 33C38 24 44 24 50 31" stroke="#572632" stroke-width="1.5" stroke-linecap="round"/><circle cx="43" cy="18" r="3.5" fill="#EBC9CD" stroke="#572632" stroke-width="1.3"/></svg>`,
  'film-date': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 28"><rect x="1" y="1" width="108" height="26" rx="4" fill="#261B1D" fill-opacity="0.88"/><text x="55" y="18" text-anchor="middle" font-family="monospace" font-size="13" fill="#E8D7C9">’98 08 14</text></svg>`,
  'wax-seal': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><circle cx="28" cy="28" r="20" fill="#C58D98" stroke="#572632" stroke-width="1.6"/><circle cx="28" cy="28" r="12" fill="none" stroke="#FAF4F0" stroke-width="1.3"/><path d="M28 21V35M23 28H33" stroke="#FAF4F0" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  starlight: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M24 4L27.5 20.5L44 24L27.5 27.5L24 44L20.5 27.5L4 24L20.5 20.5L24 4Z" fill="#E8D7C9" stroke="#572632" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
  'tape-pink': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 24"><path d="M4 3L68 2L65 21L2 20L4 3Z" fill="#EBC9CD" fill-opacity="0.85" stroke="#C58D98" stroke-width="1.2"/></svg>`,
  'music-note': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M19 34V12L38 8V30" stroke="#572632" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14.5" cy="35.5" r="4.5" fill="#EBC9CD" stroke="#572632" stroke-width="1.6"/><circle cx="33.5" cy="31.5" r="4.5" fill="#EBC9CD" stroke="#572632" stroke-width="1.6"/></svg>`,
  shell: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 48"><path d="M28 10C15 10 7 20 11 32L20 39H36L45 32C49 20 41 10 28 10Z" fill="#FAF4F0" stroke="#572632" stroke-width="1.6" stroke-linejoin="round"/><path d="M28 10V39M20 13L24 39M36 13L32 39" stroke="#C58D98" stroke-width="1.3"/></svg>`,
  'coffee-cup': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 48"><path d="M12 18H38V28C38 34 33 38 25 38C17 38 12 34 12 28V18Z" fill="#FAF4F0" stroke="#572632" stroke-width="1.6"/><path d="M38 20H43C45.5 20 47 22 47 24.5C47 27 45.5 29 43 29H38" stroke="#572632" stroke-width="1.6"/><path d="M9 41H41" stroke="#572632" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  'heart-doodle': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 44"><path d="M24 39C24 39 7 28 7 16.5C7 11.5 11 8 15.5 8C19 8 22 10 24 13C26 10 29 8 32.5 8C37 8 41 11.5 41 16.5C41 28 24 39 24 39Z" fill="#EBC9CD" stroke="#572632" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  butterfly: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 48"><path d="M28 22C21 10 8 9 9 19C10 26 20 27 28 24C21 28 14 34 18 39C22 43 27 36 28 29C29 36 34 43 38 39C42 34 35 28 28 24C36 27 46 26 47 19C48 9 35 10 28 22Z" fill="#EBC9CD" stroke="#572632" stroke-width="1.5" stroke-linejoin="round"/><path d="M28 16V35" stroke="#572632" stroke-width="1.6" stroke-linecap="round"/></svg>`,
};

const VALID_STICKER_IDS = new Set<string>(Object.keys(STICKER_SVGS));

function createInitialSnapshot(
  template: DiscoverFrameTemplate,
  initialPhotoUrl?: string,
  initialDraft?: FrameDraft
): EditorSnapshot {
  if (initialDraft && initialDraft.templateId === template.id) {
    return {
      slots: initialDraft.snapshot.slots,
      texts: initialDraft.snapshot.texts,
      stickers: initialDraft.snapshot.stickers,
      bgColor: initialDraft.snapshot.bgColor || template.background.color,
      bgPattern: initialDraft.snapshot.bgPattern || template.background.pattern,
    };
  }

  const slots: Record<string, EditorSlotDraftState> = {};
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
      flipX: false,
      filter: 'natural',
      isEmpty: false,
    };
  });

  const texts: EditorTextDraftItem[] = template.textPlaceholders.map((tp) => ({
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
    align: tp.align || 'center',
  }));

  const stickers: EditorStickerDraftItem[] = template.decorations
    .filter((d): d is typeof d & { type: StickerId } =>
      VALID_STICKER_IDS.has(d.type)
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
    texts,
    stickers,
    bgColor: template.background.color,
    bgPattern: template.background.pattern,
  };
}

function createPatternTile(
  pattern: FrameBackgroundPattern,
  baseColor: string
): Pattern | string {
  if (pattern === 'solid') {
    return baseColor;
  }

  if (pattern === 'film-dark') {
    return baseColor && baseColor.startsWith('#1') ? baseColor : '#261B1D';
  }

  if (pattern === 'sunset-gradient') {
    const gradTile = document.createElement('canvas');
    gradTile.width = 400;
    gradTile.height = 500;
    const gctx = gradTile.getContext('2d');
    if (!gctx) return baseColor;
    const grad = gctx.createLinearGradient(0, 0, 400, 500);
    grad.addColorStop(0, '#F4EAD0');
    grad.addColorStop(0.55, '#F2D8DA');
    grad.addColorStop(1, '#DDB7BF');
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, 400, 500);
    return new Pattern({ source: gradTile, repeat: 'repeat' });
  }

  const tile = document.createElement('canvas');
  tile.width = 40;
  tile.height = 40;
  const ctx = tile.getContext('2d');
  if (!ctx) return baseColor;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 40, 40);

  if (pattern === 'gingham-rose') {
    ctx.fillStyle = 'rgba(235, 201, 205, 0.44)';
    ctx.fillRect(0, 0, 20, 40);
    ctx.fillRect(0, 0, 40, 20);
  } else if (pattern === 'gingham-sage') {
    ctx.fillStyle = 'rgba(201, 213, 194, 0.48)';
    ctx.fillRect(0, 0, 20, 40);
    ctx.fillRect(0, 0, 40, 20);
  } else if (pattern === 'gingham-lavender') {
    ctx.fillStyle = 'rgba(212, 202, 235, 0.46)';
    ctx.fillRect(0, 0, 20, 40);
    ctx.fillRect(0, 0, 40, 20);
  } else if (pattern === 'gingham-butter') {
    ctx.fillStyle = 'rgba(242, 226, 175, 0.52)';
    ctx.fillRect(0, 0, 20, 40);
    ctx.fillRect(0, 0, 40, 20);
  } else if (pattern === 'checker-y2k') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.fillRect(0, 0, 20, 20);
    ctx.fillRect(20, 20, 20, 20);
  } else if (
    pattern === 'paper-grain' ||
    pattern === 'kraft' ||
    pattern === 'newsprint'
  ) {
    ctx.fillStyle = 'rgba(38, 27, 29, 0.06)';
    for (let x = 4; x < 40; x += 10) {
      for (let y = 4; y < 40; y += 10) {
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    }
    if (pattern === 'newsprint') {
      ctx.fillStyle = 'rgba(38, 27, 29, 0.03)';
      ctx.fillRect(0, 19, 40, 1);
    }
  } else if (pattern === 'monochrome-grain') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    for (let x = 3; x < 40; x += 9) {
      for (let y = 3; y < 40; y += 9) {
        ctx.fillRect(x, y, 1.3, 1.3);
      }
    }
  } else if (pattern === 'linen-warm') {
    ctx.fillStyle = 'rgba(38, 27, 29, 0.03)';
    ctx.fillRect(0, 0, 40, 1);
    ctx.fillRect(0, 0, 1, 40);
  } else if (pattern === 'grid-notebook') {
    ctx.strokeStyle = 'rgba(87, 38, 50, 0.09)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(40, 0);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 40);
    ctx.stroke();
  } else if (pattern === 'lined-diary') {
    ctx.strokeStyle = 'rgba(87, 38, 50, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 38);
    ctx.lineTo(40, 38);
    ctx.stroke();
  } else if (pattern === 'floral-wash') {
    ctx.fillStyle = 'rgba(235, 201, 205, 0.25)';
    ctx.beginPath();
    ctx.arc(20, 20, 14, 0, Math.PI * 2);
    ctx.fill();
  } else if (pattern === 'marigold-festive') {
    ctx.fillStyle = 'rgba(217, 139, 38, 0.14)';
    ctx.beginPath();
    ctx.arc(20, 20, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(158, 71, 32, 0.1)';
    ctx.fillRect(6, 6, 2, 2);
    ctx.fillRect(32, 32, 2, 2);
  }

  return new Pattern({ source: tile, repeat: 'repeat' });
}

function buildTornPolygonPoints(
  cx: number,
  cy: number,
  w: number,
  h: number
): { x: number; y: number }[] {
  const left = cx - w / 2;
  const top = cy - h / 2;
  const pts: { x: number; y: number }[] = [];
  const stepsX = 12;
  const stepsY = 14;
  const jitter = Math.min(w, h) * 0.018;

  for (let i = 0; i <= stepsX; i++) {
    pts.push({
      x: left + (w * i) / stepsX,
      y: top + (i % 2 === 0 ? jitter : 0),
    });
  }
  for (let i = 1; i <= stepsY; i++) {
    pts.push({
      x: left + w - (i % 2 === 0 ? jitter : 0),
      y: top + (h * i) / stepsY,
    });
  }
  for (let i = stepsX - 1; i >= 0; i--) {
    pts.push({
      x: left + (w * i) / stepsX,
      y: top + h - (i % 2 === 0 ? jitter : 0),
    });
  }
  for (let i = stepsY - 1; i >= 1; i--) {
    pts.push({
      x: left + (i % 2 === 0 ? jitter : 0),
      y: top + (h * i) / stepsY,
    });
  }
  return pts;
}

function buildArchPathString(cx: number, cy: number, w: number, h: number): string {
  const left = cx - w / 2;
  const right = cx + w / 2;
  const top = cy - h / 2;
  const bottom = cy + h / 2;
  const archR = w / 2;
  const archStartY = top + archR * 0.9;
  return `M ${left} ${bottom} L ${left} ${archStartY} Q ${left} ${top} ${cx} ${top} Q ${right} ${top} ${right} ${archStartY} L ${right} ${bottom} Z`;
}

function buildHeartPathString(cx: number, cy: number, w: number, h: number): string {
  const top = cy - h / 2;
  const left = cx - w / 2;
  const right = cx + w / 2;
  const bottom = cy + h / 2;
  const topDipY = top + h * 0.24;
  const lobeCtrlY = top - h * 0.04;
  const sideY = top + h * 0.42;

  return [
    `M ${cx} ${bottom * 0.99}`,
    `C ${left + w * 0.12} ${top + h * 0.72}, ${left} ${sideY}, ${left} ${top + h * 0.28}`,
    `C ${left} ${lobeCtrlY}, ${cx - w * 0.14} ${lobeCtrlY}, ${cx} ${topDipY}`,
    `C ${cx + w * 0.14} ${lobeCtrlY}, ${right} ${lobeCtrlY}, ${right} ${top + h * 0.28}`,
    `C ${right} ${sideY}, ${right - w * 0.12} ${top + h * 0.72}, ${cx} ${bottom * 0.99}`,
    'Z',
  ].join(' ');
}

function createShapeObject(
  shape: FrameSlotShape | undefined,
  cx: number,
  cy: number,
  w: number,
  h: number,
  angle: number,
  fill: string,
  stroke?: string,
  strokeWidth = 0,
  absolutePositioned = false
): FabricObject {
  const common = {
    originX: 'center' as const,
    originY: 'center' as const,
    angle,
    fill,
    stroke,
    strokeWidth,
    selectable: false,
    evented: false,
    ...(absolutePositioned ? { absolutePositioned: true } : {}),
  };

  if (shape === 'circle') {
    return new Circle({
      ...common,
      left: cx,
      top: cy,
      radius: Math.min(w, h) / 2,
    });
  }

  if (shape === 'oval') {
    return new Ellipse({
      ...common,
      left: cx,
      top: cy,
      rx: w / 2,
      ry: h / 2,
    });
  }

  if (shape === 'heart') {
    return new Path(buildHeartPathString(cx, cy, w, h), {
      ...common,
      left: cx,
      top: cy,
    });
  }

  if (shape === 'arch') {
    return new Path(buildArchPathString(cx, cy, w, h), {
      ...common,
      left: cx,
      top: cy,
    });
  }

  if (shape === 'torn') {
    return new Polygon(buildTornPolygonPoints(cx, cy, w, h), {
      ...common,
      left: cx,
      top: cy,
    });
  }

  const radius = shape === 'rounded' ? 22 : 4;
  return new Rect({
    ...common,
    left: cx,
    top: cy,
    width: w,
    height: h,
    rx: radius,
    ry: radius,
  });
}

function applyPhotoFilter(img: FabricImage, filterId?: PhotoFilterId) {
  if (!filterId || filterId === 'natural') return;
  const nextFilters = [];
  if (filterId === 'warm-film') {
    nextFilters.push(new filters.Kodachrome());
    nextFilters.push(new filters.Brightness({ brightness: 0.03 }));
  } else if (filterId === 'soft-pastel') {
    nextFilters.push(new filters.Brightness({ brightness: 0.06 }));
    nextFilters.push(new filters.Contrast({ contrast: -0.06 }));
    nextFilters.push(new filters.Saturation({ saturation: -0.14 }));
  } else if (filterId === 'bw-editorial') {
    nextFilters.push(new filters.Grayscale());
    nextFilters.push(new filters.Contrast({ contrast: 0.1 }));
  } else if (filterId === 'vintage-sepia') {
    nextFilters.push(new filters.Sepia());
    nextFilters.push(new filters.Contrast({ contrast: -0.04 }));
  }
  img.filters = nextFilters;
  img.applyFilters();
}

export const FabricFrameEditor: React.FC<FabricFrameEditorProps> = ({
  template,
  initialPhotoUrl,
  initialDraft,
  savedCaptions = [],
  backLabel = 'Back to Explore',
  onBack,
  onSaveCreation,
  onSaveDraft,
  onToggleSaveCaption,
}) => {
  const canvasDomRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<Canvas | null>(null);
  const isRenderingRef = useRef<boolean>(false);

  const logicalW = template.canvasDimensions.width;
  const logicalH = template.canvasDimensions.height;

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
    const maxH = viewportWidth < 640 ? 440 : 540;
    return Math.min(maxW / logicalW, maxH / logicalH);
  }, [logicalW, logicalH, viewportWidth]);

  const [history, setHistory] = useState<EditorSnapshot[]>(() => [
    createInitialSnapshot(template, initialPhotoUrl, initialDraft),
  ]);
  const [historyIdx, setHistoryIdx] = useState<number>(0);
  const currentState = history[historyIdx];

  const [activeTab, setActiveTab] = useState<EditorTab>('photo');
  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    template.slots[0]?.id || ''
  );
  const [selectedTextIdx, setSelectedTextIdx] = useState<number>(0);
  const [showTextStyleTools, setShowTextStyleTools] = useState<boolean>(false);
  const [showBgTools, setShowBgTools] = useState<boolean>(false);
  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);

  const [storyAssist, setStoryAssist] = useState<StoryAssistResult | null>(null);
  const [assistLoading, setAssistLoading] = useState<boolean>(false);
  const [assistError, setAssistError] = useState<string | null>(null);
  const [selectedSong, setSelectedSong] = useState<{
    title: string;
    artist: string;
  } | null>(
    template.musicMeta
      ? { title: template.musicMeta.songTitle, artist: template.musicMeta.artist }
      : null
  );
  const [selectedCaption, setSelectedCaption] = useState<string>('');
  const [copiedCaption, setCopiedCaption] = useState<string | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [draftToast, setDraftToast] = useState<string | null>(null);

  const singleFileInputRef = useRef<HTMLInputElement>(null);
  const multiFileInputRef = useRef<HTMLInputElement>(null);

  const commitState = useCallback(
    (updater: (prev: EditorSnapshot) => EditorSnapshot) => {
      setHistory((prevHist) => {
        const base = prevHist[historyIdx] || prevHist[0];
        const next = updater(base);
        const sliced = prevHist.slice(0, historyIdx + 1);
        const updated = [...sliced, next].slice(-24);
        setHistoryIdx(updated.length - 1);
        return updated;
      });
    },
    [historyIdx]
  );

  const canUndo = historyIdx > 0;
  const canRedo = historyIdx < history.length - 1;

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
      if (data.songs[0] && !template.musicMeta) {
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

  useEffect(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    let cancelled = false;

    const renderScene = async () => {
      isRenderingRef.current = true;
      canvas.clear();

      const activeBgColor = currentState.bgColor || template.background.color;
      const activeBgPattern = currentState.bgPattern || template.background.pattern;

      canvas.backgroundColor = createPatternTile(
        activeBgPattern,
        activeBgColor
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

      const isFilm =
        template.layoutType === 'film-strip' || activeBgPattern === 'film-dark';
      if (isFilm) {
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

      if (template.overlayStyle === 'floral-border') {
        canvas.add(
          new Rect({
            left: 22,
            top: 22,
            width: logicalW - 44,
            height: logicalH - 44,
            rx: 14,
            ry: 14,
            fill: 'transparent',
            stroke: template.background.borderColor,
            opacity: 0.55,
            strokeWidth: 2,
            selectable: false,
            evented: false,
          })
        );
      }

      if (template.overlayStyle === 'editorial-stripe') {
        canvas.add(
          new Line([36, logicalH * 0.135, logicalW - 36, logicalH * 0.135], {
            stroke: template.background.borderColor,
            strokeWidth: 1.5,
            opacity: 0.4,
            selectable: false,
            evented: false,
          })
        );
        canvas.add(
          new Line([36, logicalH * 0.875, logicalW - 36, logicalH * 0.875], {
            stroke: template.background.borderColor,
            strokeWidth: 1.5,
            opacity: 0.4,
            selectable: false,
            evented: false,
          })
        );
      }

      if (template.overlayStyle === 'newspaper') {
        canvas.add(
          new Line([32, logicalH * 0.135, logicalW - 32, logicalH * 0.135], {
            stroke: template.background.borderColor,
            strokeWidth: 2.5,
            opacity: 0.65,
            selectable: false,
            evented: false,
          })
        );
        canvas.add(
          new Line([32, logicalH * 0.195, logicalW - 32, logicalH * 0.195], {
            stroke: template.background.borderColor,
            strokeWidth: 1.2,
            opacity: 0.35,
            selectable: false,
            evented: false,
          })
        );
        canvas.add(
          new Line([32, logicalH * 0.9, logicalW - 32, logicalH * 0.9], {
            stroke: template.background.borderColor,
            strokeWidth: 1.2,
            opacity: 0.35,
            selectable: false,
            evented: false,
          })
        );
      }

      if (template.overlayStyle === 'retro-window') {
        canvas.add(
          new Rect({
            left: 16,
            top: 16,
            width: logicalW - 32,
            height: logicalH * 0.085,
            fill: 'rgba(38, 27, 29, 0.08)',
            stroke: template.background.borderColor,
            strokeWidth: 1.5,
            selectable: false,
            evented: false,
          })
        );
      }

      if (template.overlayStyle === 'vintage-tv') {
        const dialX = logicalW * 0.855;
        [0.24, 0.36].forEach((ry) => {
          canvas.add(
            new Circle({
              left: dialX,
              top: logicalH * ry,
              radius: 26,
              originX: 'center',
              originY: 'center',
              fill: '#261B1D',
              stroke: '#E8D7C9',
              strokeWidth: 3,
              selectable: false,
              evented: false,
            })
          );
        });
        for (let i = 0; i < 5; i++) {
          const sy = logicalH * (0.56 + i * 0.04);
          canvas.add(
            new Line([logicalW * 0.8, sy, logicalW * 0.91, sy], {
              stroke: '#E8D7C9',
              strokeWidth: 3,
              opacity: 0.45,
              selectable: false,
              evented: false,
            })
          );
        }
      }

      if (template.overlayStyle === 'boarding-pass') {
        canvas.add(
          new Line([logicalW * 0.67, 24, logicalW * 0.67, logicalH - 24], {
            stroke: template.background.borderColor,
            strokeWidth: 2,
            strokeDashArray: [8, 6],
            opacity: 0.5,
            selectable: false,
            evented: false,
          })
        );
      }

      if (template.overlayStyle === 'love-letter') {
        canvas.add(
          new Path(
            `M ${logicalW * 0.06} ${logicalH * 0.7} L ${logicalW * 0.5} ${logicalH * 0.56} L ${logicalW * 0.94} ${logicalH * 0.7}`,
            {
              fill: 'transparent',
              stroke: template.background.borderColor,
              strokeWidth: 2,
              strokeDashArray: [6, 5],
              opacity: 0.4,
              selectable: false,
              evented: false,
            }
          )
        );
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
          createShapeObject(
            slot.shape,
            cx,
            cy,
            sw,
            sh,
            slot.rotation || 0,
            '#FFFFFF',
            'rgba(38, 27, 29, 0.14)',
            1.5,
            false
          )
        );

        const innerW = Math.max(20, sw - matPad * 2);
        const innerH = Math.max(20, sh - matPad * 2);

        if (slotState.isEmpty) {
          const emptyRect = createShapeObject(
            slot.shape,
            cx,
            cy,
            innerW,
            innerH,
            slot.rotation || 0,
            '#F4EDE6',
            'rgba(87, 38, 50, 0.35)',
            1.5,
            false
          );
          emptyRect.set({ selectable: true, evented: true });
          (emptyRect as FabricObject & { data?: Record<string, unknown> }).data = {
            kind: 'slot-photo',
            slotId: slot.id,
          };
          canvas.add(emptyRect);
          continue;
        }

        const clipShape = createShapeObject(
          slot.shape,
          cx,
          cy,
          innerW,
          innerH,
          slot.rotation || 0,
          '#000000',
          undefined,
          0,
          true
        );

        try {
          const img = await FabricImage.fromURL(slotState.imageUrl, {
            crossOrigin: 'anonymous',
          });
          if (cancelled) return;

          const baseScale = Math.max(
            innerW / (img.width || 1),
            innerH / (img.height || 1)
          );

          applyPhotoFilter(img, slotState.filter);

          img.set({
            left: cx + slotState.offsetX,
            top: cy + slotState.offsetY,
            originX: 'center',
            originY: 'center',
            scaleX: baseScale * slotState.zoom,
            scaleY: baseScale * slotState.zoom,
            angle: slotState.angle,
            flipX: Boolean(slotState.flipX),
            clipPath: clipShape,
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

          if (slot.shape === 'circle' && template.layoutType === 'music-card') {
            canvas.add(
              new Circle({
                left: cx,
                top: cy,
                radius: 12,
                originX: 'center',
                originY: 'center',
                fill: '#FAF4F0',
                stroke: '#572632',
                strokeWidth: 3,
                selectable: false,
                evented: false,
              })
            );
          }
        } catch {
          canvas.add(
            createShapeObject(
              slot.shape,
              cx,
              cy,
              innerW,
              innerH,
              slot.rotation || 0,
              '#EBC9CD',
              undefined,
              0,
              false
            )
          );
        }
      }

      if (template.overlayStyle === 'full-bleed') {
        const scrim = new Rect({
          left: 0,
          top: logicalH * 0.64,
          width: logicalW,
          height: logicalH * 0.36,
          selectable: false,
          evented: false,
        });
        scrim.set(
          'fill',
          new Gradient({
            type: 'linear',
            coords: { x1: 0, y1: 0, x2: 0, y2: logicalH * 0.36 },
            colorStops: [
              { offset: 0, color: 'rgba(22, 17, 19, 0)' },
              { offset: 1, color: 'rgba(22, 17, 19, 0.85)' },
            ],
          })
        );
        canvas.add(scrim);
      }

      if (template.overlayStyle === 'film-poster') {
        canvas.add(
          new Line([36, logicalH * 0.805, logicalW - 36, logicalH * 0.805], {
            stroke: template.background.borderColor,
            strokeWidth: 1.5,
            opacity: 0.45,
            selectable: false,
            evented: false,
          })
        );
      }

      if (template.overlayStyle === 'frosted-caption') {
        const isDark = activeBgPattern === 'film-dark';
        canvas.add(
          new Rect({
            left: logicalW / 2,
            top: logicalH * 0.885,
            width: logicalW * 0.88,
            height: logicalH * 0.165,
            rx: 22,
            ry: 22,
            originX: 'center',
            originY: 'center',
            fill: isDark ? 'rgba(38, 27, 29, 0.72)' : 'rgba(255, 255, 255, 0.78)',
            stroke: isDark ? 'rgba(250, 244, 240, 0.2)' : 'rgba(232, 215, 201, 0.9)',
            strokeWidth: 2,
            selectable: false,
            evented: false,
          })
        );
      }

      if (template.overlayStyle === 'music-player') {
        const barW = logicalW * 0.74;
        const barY = logicalH * 0.895;
        canvas.add(
          new Rect({
            left: logicalW / 2,
            top: barY,
            width: barW,
            height: 6,
            rx: 3,
            ry: 3,
            originX: 'center',
            originY: 'center',
            fill: 'rgba(197, 141, 152, 0.35)',
            selectable: false,
            evented: false,
          })
        );
        canvas.add(
          new Rect({
            left: logicalW / 2 - barW * 0.28,
            top: barY,
            width: barW * 0.44,
            height: 6,
            rx: 3,
            ry: 3,
            originX: 'center',
            originY: 'center',
            fill: '#572632',
            selectable: false,
            evented: false,
          })
        );
        canvas.add(
          new Circle({
            left: logicalW / 2,
            top: logicalH * 0.938,
            radius: 17,
            originX: 'center',
            originY: 'center',
            fill: '#572632',
            selectable: false,
            evented: false,
          })
        );
      }

      if (
        template.cameraEffect === 'viewfinder' ||
        template.cameraEffect === 'camcorder'
      ) {
        const pad = 28;
        const len = 28;
        const bottomPad = 110;
        const strokeColor = 'rgba(250, 244, 240, 0.85)';
        const lines: [number, number, number, number][] = [
          [pad, pad, pad + len, pad],
          [pad, pad, pad, pad + len],
          [logicalW - pad, pad, logicalW - pad - len, pad],
          [logicalW - pad, pad, logicalW - pad, pad + len],
          [pad, logicalH - bottomPad, pad + len, logicalH - bottomPad],
          [pad, logicalH - bottomPad, pad, logicalH - bottomPad - len],
          [logicalW - pad, logicalH - bottomPad, logicalW - pad - len, logicalH - bottomPad],
          [logicalW - pad, logicalH - bottomPad, logicalW - pad, logicalH - bottomPad - len],
        ];
        lines.forEach((pts) =>
          canvas.add(
            new Line(pts, {
              stroke: strokeColor,
              strokeWidth: 3,
              selectable: false,
              evented: false,
            })
          )
        );
      }

      if (template.cameraEffect === 'crt-scanlines') {
        for (let y = 12; y < logicalH; y += 16) {
          canvas.add(
            new Line([0, y, logicalW, y], {
              stroke: 'rgba(255, 255, 255, 0.08)',
              strokeWidth: 1,
              selectable: false,
              evented: false,
            })
          );
        }
      }

      for (const st of currentState.stickers) {
        if (cancelled) return;
        const svgStr = STICKER_SVGS[st.stickerId];
        if (!svgStr) continue;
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
            scaleX: (st.scale || 1) * 1.4,
            scaleY: (st.scale || 1) * 1.4,
            angle: st.angle || 0,
            cornerColor: '#572632',
            borderColor: '#572632',
            transparentCorners: false,
          });
          (group as FabricObject & { data?: Record<string, unknown> }).data = {
            kind: 'sticker',
            stickerItemId: st.id,
          };
          canvas.add(group);
        } catch {
          // Ignore SVG load issue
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
          textAlign: txt.align || 'center',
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
        if (!baseScale || !cx) {
          setSelectedSlotId(slotId);
          return;
        }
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
      } else if (data.kind === 'sticker' && typeof data.stickerItemId === 'string') {
        const stickerId = data.stickerItemId;
        commitState((prev) => ({
          ...prev,
          stickers: prev.stickers.map((s) =>
            s.id === stickerId
              ? {
                  ...s,
                  x: (target.left || 0) / logicalW,
                  y: (target.top || 0) / logicalH,
                  scale: Number(((target.scaleX || 1.4) / 1.4).toFixed(2)),
                  angle: Math.round(target.angle || 0),
                }
              : s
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
  const activeTextItem = currentState.texts[selectedTextIdx] || currentState.texts[0];

  const applyUploadedFileToSlot = async (file: File, targetSlotId: string) => {
    const dataUrl = await fileToDataUrl(file);
    commitState((prev) => ({
      ...prev,
      slots: {
        ...prev.slots,
        [targetSlotId]: {
          ...prev.slots[targetSlotId],
          imageUrl: dataUrl,
          offsetX: 0,
          offsetY: 0,
          zoom: 1,
          isEmpty: false,
        },
      },
    }));
  };

  const handleUploadSingleSlot = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedSlotId) return;
    await applyUploadedFileToSlot(file, selectedSlotId);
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
            isEmpty: false,
          };
        }
      });
      return { ...prev, slots: nextSlots };
    });
    e.target.value = '';
  };

  const handleCanvasDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/') && selectedSlotId) {
      await applyUploadedFileToSlot(file, selectedSlotId);
    }
  };

  const handleToggleSlotEmpty = () => {
    if (!selectedSlotId || !activeSlotState) return;
    const slotMeta = template.slots.find((s) => s.id === selectedSlotId);
    commitState((prev) => ({
      ...prev,
      slots: {
        ...prev.slots,
        [selectedSlotId]: {
          ...prev.slots[selectedSlotId],
          isEmpty: !prev.slots[selectedSlotId].isEmpty,
          imageUrl:
            prev.slots[selectedSlotId].imageUrl ||
            slotMeta?.sampleImage ||
            template.previewImage,
        },
      },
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
          x: 0.2 + Math.random() * 0.6,
          y: 0.2 + Math.random() * 0.55,
          scale: 0.95,
          angle: Math.round((Math.random() - 0.5) * 20),
        },
      ],
    }));
  };

  const handleRemoveSticker = (stickerItemId: string) => {
    commitState((prev) => ({
      ...prev,
      stickers: prev.stickers.filter((s) => s.id !== stickerItemId),
    }));
  };

  const handleAddCaptionLine = () => {
    commitState((prev) => {
      const nextIdx = prev.texts.length;
      setSelectedTextIdx(nextIdx);
      return {
        ...prev,
        texts: [
          ...prev.texts,
          {
            id: `txt-${Date.now()}`,
            text: 'my little memory',
            x: 0.5,
            y: 0.82,
            fontFamily: 'Cormorant Garamond',
            fontSize: 34,
            color: '#261B1D',
            align: 'center',
          },
        ],
      };
    });
  };

  const exportCanvasDataUrl = (format: 'png' | 'jpeg' = 'png', mult = 2): string => {
    const canvas = fabricRef.current;
    if (!canvas) return '';
    canvas.discardActiveObject();
    canvas.renderAll();
    return canvas.toDataURL({
      format,
      quality: format === 'jpeg' ? 0.96 : 1,
      multiplier: mult,
    });
  };

  const handleExport = (format: 'png' | 'jpeg') => {
    const dataUrl = exportCanvasDataUrl(format, 2);
    if (dataUrl) {
      triggerDownload(
        dataUrl,
        `cutscene-${template.id}.${format === 'jpeg' ? 'jpg' : 'png'}`
      );
    }
  };

  const handleSaveCreation = () => {
    const dataUrl = exportCanvasDataUrl('png', 2);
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

  const handleSaveDraftClick = () => {
    if (!onSaveDraft) return;
    const thumb = exportCanvasDataUrl('jpeg', 0.6) || template.previewImage;
    onSaveDraft({
      id: initialDraft?.id || `draft-${template.id}-${Date.now()}`,
      templateId: template.id,
      templateName: template.name,
      category: template.categories[0],
      previewThumb: thumb,
      updatedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      snapshot: {
        slots: currentState.slots,
        texts: currentState.texts,
        stickers: currentState.stickers,
        bgColor: currentState.bgColor,
        bgPattern: currentState.bgPattern,
      },
    });
    setDraftToast('Draft Saved');
    setTimeout(() => setDraftToast(null), 2200);
  };

  const handleOpenLivePreview = () => {
    const dataUrl = exportCanvasDataUrl('png', 2);
    if (dataUrl) {
      setPreviewUrl(dataUrl);
    }
  };

  const savedCaptionTexts = useMemo(
    () => new Set(savedCaptions.map((c) => c.text.toLowerCase())),
    [savedCaptions]
  );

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
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#E4D7DD]">
        <div className="flex items-center gap-3.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFDFA] border border-[#E4D7DD] font-ui text-xs font-semibold text-[#2B1D30] hover:border-[#4E2D58]/50 hover:bg-[#F3EAE8]/80 cursor-pointer shrink-0 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#4E2D58]" />
            <span>{backLabel}</span>
          </button>
          <div className="min-w-0">
            <p className="font-decorative italic text-sm text-[#68436E] truncate">
              {template.categories[0]} · {template.subMood}
            </p>
            <h1 className="font-display text-xl sm:text-3xl text-[#2B1D30] truncate leading-tight">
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
            className="p-2 rounded-xl bg-[#FFFDFA] border border-[#E4D7DD] text-[#2B1D30] disabled:opacity-35 hover:bg-[#F3EAE8]/80 cursor-pointer"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={() => canRedo && setHistoryIdx((i) => i + 1)}
            aria-label="Redo edit"
            className="p-2 rounded-xl bg-[#FFFDFA] border border-[#E4D7DD] text-[#2B1D30] disabled:opacity-35 hover:bg-[#F3EAE8]/80 cursor-pointer"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleOpenLivePreview}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F3EAE8] text-[#2B1D30] font-ui text-xs font-semibold hover:bg-[#E4D7DD] cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[#4E2D58]" />
            <span>Preview</span>
          </button>
          {onSaveDraft && (
            <button
              type="button"
              onClick={handleSaveDraftClick}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFFDFA] border border-[#E4D7DD] text-[#2B1D30] font-ui text-xs font-semibold hover:border-[#4E2D58]/45 cursor-pointer"
            >
              {draftToast ? (
                <Check className="w-3.5 h-3.5 text-[#4E2D58]" />
              ) : (
                <FileCheck2 className="w-3.5 h-3.5 text-[#4E2D58]" />
              )}
              <span>{draftToast || 'Save Draft'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleSaveCreation}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EAE0EF] text-[#68436E] font-ui text-xs font-semibold hover:bg-[#DFD0E6] cursor-pointer"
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
            onClick={() => handleExport('png')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4E2D58] text-[#FAF6F2] font-ui text-xs font-semibold hover:bg-[#3B2044] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PNG</span>
          </button>
          <button
            type="button"
            onClick={() => handleExport('jpeg')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFFDFA] border border-[#E4D7DD] text-[#2B1D30] font-ui text-xs font-semibold hover:border-[#4E2D58]/45 cursor-pointer"
          >
            <span>JPG</span>
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 pt-6 items-start">
        {/* Left: Live Frame Canvas + Drag & Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingFile(true);
          }}
          onDragLeave={() => setIsDraggingFile(false)}
          onDrop={handleCanvasDrop}
          className={`lg:col-span-6 bg-[#FFFDFA] rounded-3xl border p-5 sm:p-7 flex flex-col items-center shadow-[0_14px_42px_rgba(43,29,48,0.06)] transition-colors ${
            isDraggingFile
              ? 'border-[#4E2D58] ring-2 ring-[#B87386] bg-[#FAF6F2]'
              : 'border-[#E4D7DD]'
          }`}
        >
          <div
            className="overflow-hidden rounded-xl shadow-[0_18px_42px_rgba(43,29,48,0.12)] border border-[#E4D7DD]"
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

          <p className="font-decorative italic text-sm text-[#6C586E] mt-3.5 text-center">
            Drag &amp; drop a photograph onto the frame, drag inside to crop, or double-click any caption to edit.
          </p>
        </div>

        {/* Right: Focused 3-Tab Studio */}
        <div className="lg:col-span-6 bg-[#FFFDFA] rounded-3xl border border-[#E4D7DD] p-5 sm:p-7 space-y-5 shadow-[0_14px_42px_rgba(43,29,48,0.05)]">
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#FAF6F2] border border-[#E4D7DD]">
            {[
              { id: 'photo' as const, label: '1. Photo & Design' },
              { id: 'captions' as const, label: '2. AI Captions' },
              { id: 'songs' as const, label: '3. Song Matches' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`py-2 px-2 rounded-lg font-ui text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-[#4E2D58] text-[#FAF6F2]'
                    : 'text-[#6C586E] hover:text-[#2B1D30]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* TAB 1: PHOTO UPLOAD, SLOT CONTROL, BG COLOR/PATTERN, TEXT & STICKERS */}
          {activeTab === 'photo' && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => singleFileInputRef.current?.click()}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#4E2D58] hover:bg-[#3B2044] text-[#FAF6F2] font-ui text-xs font-semibold cursor-pointer"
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
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#EAE0EF] text-[#68436E] font-ui text-xs font-semibold cursor-pointer"
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>Upload All ({template.slots.length})</span>
                  </button>
                )}
              </div>

              {template.slots.length > 1 && (
                <div>
                  <p className="font-ui text-xs font-semibold text-[#2B1D30]/80 mb-2">
                    Select Photo Slot
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-44 overflow-y-auto pr-1">
                    {template.slots.map((slot, idx) => {
                      const active = selectedSlotId === slot.id;
                      const slotState = currentState.slots[slot.id];
                      const thumb = slotState?.imageUrl;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setSelectedSlotId(slot.id)}
                          className={`p-2 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#F3DFE6]/65 border-[#4E2D58]'
                              : 'bg-[#FFFDFA] border-[#E4D7DD] hover:bg-[#FAF6F2]'
                          }`}
                        >
                          {slotState?.isEmpty ? (
                            <div className="w-9 h-9 rounded-lg bg-[#FAF6F2] border border-dashed border-[#4E2D58]/45 flex items-center justify-center shrink-0">
                              <ImageOff className="w-3.5 h-3.5 text-[#4E2D58]/70" />
                            </div>
                          ) : (
                            <img
                              src={thumb}
                              alt={slot.label}
                              className="w-9 h-9 rounded-lg object-cover shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="font-ui text-[11px] font-semibold text-[#2B1D30] truncate">
                              Photo {idx + 1}
                            </p>
                            <p className="font-body text-[10px] text-[#6C586E] truncate">
                              {slotState?.isEmpty ? 'Empty slot' : slot.label}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeSlotState && (
                <div className="space-y-4 pt-3 border-t border-[#E4D7DD]">
                  {/* Photo Mood Filter */}
                  <div>
                    <p className="font-ui text-xs font-semibold text-[#2B1D30]/80 mb-2 flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5 text-[#4E2D58]" />
                      <span>Photo Tone</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {FILTER_OPTIONS.map((f) => {
                        const active = (activeSlotState.filter || 'natural') === f.id;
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
                                    filter: f.id,
                                  },
                                },
                              }))
                            }
                            className={`px-2.5 py-1.5 rounded-lg font-ui text-[11px] font-semibold cursor-pointer transition-colors ${
                              active
                                ? 'bg-[#4E2D58] text-[#FAF6F2]'
                                : 'bg-[#FAF6F2] border border-[#E4D7DD] text-[#2B1D30]/85 hover:border-[#4E2D58]/45'
                            }`}
                          >
                            {f.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Zoom / Crop */}
                  <label className="block">
                    <div className="flex justify-between text-xs font-ui text-[#2B1D30]/80 mb-1">
                      <span>Zoom & Crop</span>
                      <span className="tabular-nums">
                        {activeSlotState.zoom.toFixed(2)}x
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.65}
                      max={2.6}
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
                      className="w-full accent-[#4E2D58]"
                    />
                  </label>

                  {/* Pan X / Pan Y */}
                  <div className="grid grid-cols-2 gap-4">
                    <label className="block">
                      <div className="flex justify-between text-xs font-ui text-[#2B1D30]/80 mb-1">
                        <span>Move Horizontal</span>
                        <span className="tabular-nums">{activeSlotState.offsetX}px</span>
                      </div>
                      <input
                        type="range"
                        min={-240}
                        max={240}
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
                        className="w-full accent-[#4E2D58]"
                      />
                    </label>

                    <label className="block">
                      <div className="flex justify-between text-xs font-ui text-[#2B1D30]/80 mb-1">
                        <span>Move Vertical</span>
                        <span className="tabular-nums">{activeSlotState.offsetY}px</span>
                      </div>
                      <input
                        type="range"
                        min={-240}
                        max={240}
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
                        className="w-full accent-[#4E2D58]"
                      />
                    </label>
                  </div>

                  {/* Rotate, Flip, Clear Slot, Reset */}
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
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF6F2] border border-[#E4D7DD] font-ui text-xs font-medium text-[#2B1D30] cursor-pointer hover:bg-[#F3EAE8]/80"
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
                              flipX: !prev.slots[selectedSlotId].flipX,
                            },
                          },
                        }))
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border font-ui text-xs font-medium cursor-pointer ${
                        activeSlotState.flipX
                          ? 'bg-[#EAE0EF] border-[#CDBAD6] text-[#68436E]'
                          : 'bg-[#FAF6F2] border-[#E4D7DD] text-[#2B1D30]'
                      }`}
                    >
                      <FlipHorizontal className="w-3.5 h-3.5" />
                      <span>Flip Mirror</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleSlotEmpty}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF6F2] border border-[#E4D7DD] font-ui text-xs font-medium text-[#4E2D58] cursor-pointer hover:bg-[#F3EAE8]/80"
                    >
                      <ImageOff className="w-3.5 h-3.5" />
                      <span>{activeSlotState.isEmpty ? 'Restore Photo' : 'Remove Photo'}</span>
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
                              flipX: false,
                              filter: 'natural',
                            },
                          },
                        }))
                      }
                      className="px-3 py-2 rounded-xl bg-[#FAF6F2] border border-[#E4D7DD] font-ui text-xs font-medium text-[#2B1D30] cursor-pointer hover:bg-[#F3EAE8]/80"
                    >
                      Center & Reset
                    </button>
                  </div>
                </div>
              )}

              {/* Frame Paper Background Color & Pattern */}
              <div className="space-y-2.5 pt-4 border-t border-[#E4D7DD]">
                <div className="flex items-center justify-between">
                  <p className="font-ui text-xs font-semibold text-[#2B1D30]/80 flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-[#4E2D58]" />
                    <span>Frame Paper & Pattern</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowBgTools((v) => !v)}
                    className="font-ui text-[11px] font-semibold text-[#4E2D58] hover:underline cursor-pointer"
                  >
                    {showBgTools ? 'Hide Paper' : 'Customize Paper'}
                  </button>
                </div>

                {showBgTools && (
                  <div className="p-3.5 rounded-2xl bg-[#FAF6F2] border border-[#E4D7DD] space-y-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {FRAME_BACKGROUND_SWATCHES.map((sw) => (
                        <button
                          key={sw.hex}
                          type="button"
                          title={sw.label}
                          aria-label={`Set frame background to ${sw.label}`}
                          onClick={() =>
                            commitState((prev) => ({
                              ...prev,
                              bgColor: sw.hex,
                            }))
                          }
                          className={`w-6 h-6 rounded-full border cursor-pointer ${
                            currentState.bgColor === sw.hex
                              ? 'ring-2 ring-[#4E2D58] ring-offset-1 border-[#2B1D30]'
                              : 'border-[#2B1D30]/25'
                          }`}
                          style={{ backgroundColor: sw.hex }}
                        />
                      ))}
                    </div>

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
                          className={`px-2 py-1 rounded-lg font-ui text-[10px] font-semibold cursor-pointer transition-colors ${
                            currentState.bgPattern === pat.id
                              ? 'bg-[#4E2D58] text-[#FAF6F2]'
                              : 'bg-[#FFFDFA] border border-[#E4D7DD] text-[#2B1D30]'
                          }`}
                        >
                          {pat.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Frame Caption & Typography Controls */}
              <div className="space-y-3 pt-4 border-t border-[#E4D7DD]">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-ui text-xs font-semibold text-[#2B1D30]/80 flex items-center gap-1.5">
                    <Type className="w-3.5 h-3.5 text-[#4E2D58]" />
                    <span>Frame Captions & Stickers</span>
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowTextStyleTools((s) => !s)}
                      className="font-ui text-[11px] font-semibold text-[#4E2D58] hover:underline cursor-pointer"
                    >
                      {showTextStyleTools ? 'Hide Styles' : 'Text & Stickers'}
                    </button>
                    <button
                      type="button"
                      onClick={handleAddCaptionLine}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FAF6F2] border border-[#E4D7DD] font-ui text-[11px] font-semibold text-[#2B1D30] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Text</span>
                    </button>
                  </div>
                </div>

                {currentState.texts.map((txt, idx) => (
                  <div key={txt.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={txt.text}
                      onFocus={() => setSelectedTextIdx(idx)}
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
                      className={`flex-1 px-3.5 py-2 rounded-xl bg-[#FAF6F2] border font-body text-sm text-[#2B1D30] focus:outline-none focus:ring-2 focus:ring-[#4E2D58]/25 ${
                        selectedTextIdx === idx
                          ? 'border-[#4E2D58]'
                          : 'border-[#E4D7DD]'
                      }`}
                    />
                    {currentState.texts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTextIdx(0);
                          commitState((prev) => ({
                            ...prev,
                            texts: prev.texts.filter((_, i) => i !== idx),
                          }));
                        }}
                        aria-label="Remove caption line"
                        className="p-2 rounded-xl bg-[#FAF6F2] border border-[#E4D7DD] text-[#4E2D58] hover:bg-[#F3EAE8] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}

                {showTextStyleTools && activeTextItem && (
                  <div className="p-3.5 rounded-2xl bg-[#FAF6F2] border border-[#E4D7DD] space-y-3">
                    <div>
                      <p className="font-ui text-[11px] font-semibold text-[#6C586E] mb-1.5">
                        Font Family
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {FONT_STYLE_OPTIONS.map((font) => (
                          <button
                            key={font.value}
                            type="button"
                            onClick={() =>
                              commitState((prev) => ({
                                ...prev,
                                texts: prev.texts.map((t, i) =>
                                  i === selectedTextIdx
                                    ? { ...t, fontFamily: font.value }
                                    : t
                                ),
                              }))
                            }
                            className={`px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
                              activeTextItem.fontFamily === font.value
                                ? 'bg-[#4E2D58] text-[#FAF6F2] font-semibold'
                                : 'bg-[#FFFDFA] border border-[#E4D7DD] text-[#2B1D30]'
                            }`}
                          >
                            {font.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-ui text-[11px] text-[#6C586E] mr-1">
                          Color:
                        </span>
                        {TEXT_COLOR_SWATCHES.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() =>
                              commitState((prev) => ({
                                ...prev,
                                texts: prev.texts.map((t, i) =>
                                  i === selectedTextIdx ? { ...t, color: hex } : t
                                ),
                              }))
                            }
                            aria-label={`Set text color ${hex}`}
                            className={`w-5 h-5 rounded-full border cursor-pointer ${
                              activeTextItem.color === hex
                                ? 'ring-2 ring-[#4E2D58] ring-offset-1 border-[#2B1D30]'
                                : 'border-[#2B1D30]/25'
                            }`}
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>

                      <div className="flex items-center gap-1">
                        {[
                          { id: 'left' as const, icon: AlignLeft },
                          { id: 'center' as const, icon: AlignCenter },
                          { id: 'right' as const, icon: AlignRight },
                        ].map((al) => {
                          const Icon = al.icon;
                          const active = (activeTextItem.align || 'center') === al.id;
                          return (
                            <button
                              key={al.id}
                              type="button"
                              aria-label={`Align text ${al.id}`}
                              onClick={() =>
                                commitState((prev) => ({
                                  ...prev,
                                  texts: prev.texts.map((t, i) =>
                                    i === selectedTextIdx ? { ...t, align: al.id } : t
                                  ),
                                }))
                              }
                              className={`p-1.5 rounded-lg border cursor-pointer ${
                                active
                                  ? 'bg-[#4E2D58] text-[#FAF6F2] border-[#4E2D58]'
                                  : 'bg-[#FFFDFA] text-[#2B1D30] border-[#E4D7DD]'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5" />
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="font-ui text-[11px] text-[#6C586E]">
                          Size:
                        </span>
                        <input
                          type="range"
                          min={14}
                          max={64}
                          value={activeTextItem.fontSize}
                          onChange={(e) => {
                            const sz = Number(e.target.value);
                            commitState((prev) => ({
                              ...prev,
                              texts: prev.texts.map((t, i) =>
                                i === selectedTextIdx ? { ...t, fontSize: sz } : t
                              ),
                            }));
                          }}
                          className="w-24 accent-[#4E2D58]"
                        />
                      </div>
                    </div>

                    {/* Add & Remove Stickers */}
                    <div className="pt-2 border-t border-[#E4D7DD]/80 space-y-2">
                      <p className="font-ui text-[11px] font-semibold text-[#6C586E]">
                        Stickers (drag on canvas to reposition)
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {STICKER_OPTIONS.map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => handleAddSticker(st.id)}
                            className="px-2 py-1 rounded-lg bg-[#FFFDFA] border border-[#E4D7DD] hover:border-[#4E2D58]/50 font-ui text-[10px] font-semibold text-[#2B1D30] cursor-pointer"
                          >
                            + {st.label}
                          </button>
                        ))}
                      </div>

                      {currentState.stickers.length > 0 && (
                        <div className="pt-1.5 flex flex-wrap gap-1.5">
                          {currentState.stickers.map((st) => {
                            const label =
                              STICKER_OPTIONS.find((o) => o.id === st.stickerId)?.label ||
                              st.stickerId;
                            return (
                              <button
                                key={st.id}
                                type="button"
                                onClick={() => handleRemoveSticker(st.id)}
                                title="Click to remove sticker"
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#EAE0EF] text-[#68436E] font-ui text-[10px] font-semibold cursor-pointer hover:bg-[#DFD0E6]"
                              >
                                <span>{label}</span>
                                <X className="w-2.5 h-2.5" />
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: AUTO-GENERATED AI CAPTIONS (7 STYLES) */}
          {activeTab === 'captions' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl text-[#2B1D30]">
                    Captions for this frame
                  </h2>
                  <p className="font-body text-xs text-[#6C586E]">
                    Auto-written from the {template.categories[0]} aesthetic—apply, bookmark, or copy.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={assistLoading}
                  onClick={loadCaptionsAndSongs}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF6F2] border border-[#E4D7DD] hover:border-[#4E2D58]/50 font-ui text-xs font-semibold text-[#4E2D58] cursor-pointer shrink-0 disabled:opacity-50"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${assistLoading ? 'animate-spin' : ''}`}
                  />
                  <span>Refresh</span>
                </button>
              </div>

              {assistLoading && !storyAssist && (
                <div className="py-10 flex flex-col items-center justify-center gap-2 text-center">
                  <Loader2 className="w-5 h-5 animate-spin text-[#4E2D58]" />
                  <p className="font-body text-xs text-[#6C586E]">
                    Writing 7 caption styles for your frame...
                  </p>
                </div>
              )}

              {assistError && (
                <div className="p-4 rounded-2xl bg-[#EAE0EF]/50 border border-[#CDBAD6] space-y-2.5">
                  <div className="flex items-start gap-2 text-xs font-body text-[#2B1D30]">
                    <AlertCircle className="w-4 h-4 text-[#68436E] shrink-0 mt-0.5" />
                    <span>{assistError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={loadCaptionsAndSongs}
                    className="px-3 py-1.5 rounded-lg bg-[#4E2D58] text-[#FAF6F2] font-ui text-xs font-semibold cursor-pointer"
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
                    const isBookmarked = savedCaptionTexts.has(cap.text.toLowerCase());
                    return (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-2xl border flex items-start justify-between gap-3 transition-colors ${
                          isSelected
                            ? 'bg-[#F3DFE6]/55 border-[#4E2D58]'
                            : 'bg-[#FAF6F2] border-[#E4D7DD]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedCaption(cap.text)}
                          className="text-left flex-1 cursor-pointer"
                        >
                          <p className="font-ui text-[10px] font-semibold tracking-wider uppercase text-[#68436E]">
                            {cap.style}
                          </p>
                          <p className="font-decorative italic text-lg text-[#2B1D30] mt-0.5 leading-snug">
                            “{cap.text}”
                          </p>
                        </button>
                        <div className="flex flex-col gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCaption(cap.text);
                              commitState((prev) => ({
                                ...prev,
                                texts: prev.texts.map((t, i) =>
                                  i === 0 ? { ...t, text: cap.text } : t
                                ),
                              }));
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#4E2D58] text-[#FAF6F2] font-ui text-[10px] font-semibold cursor-pointer"
                          >
                            Use on Frame
                          </button>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(cap.text);
                                setCopiedCaption(cap.text);
                                setTimeout(() => setCopiedCaption(null), 1500);
                              }}
                              aria-label={`Copy ${cap.style} caption`}
                              className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded-lg bg-[#FFFDFA] border border-[#E4D7DD] hover:border-[#4E2D58]/45 font-ui text-[10px] font-semibold text-[#2B1D30] cursor-pointer"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3 h-3 text-[#4E2D58]" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                            {onToggleSaveCaption && (
                              <button
                                type="button"
                                onClick={() =>
                                  onToggleSaveCaption(
                                    cap.text,
                                    template.feelingTheme || template.categories[0]
                                  )
                                }
                                aria-label="Bookmark caption"
                                className={`p-1 rounded-lg border cursor-pointer ${
                                  isBookmarked
                                    ? 'bg-[#EAE0EF] border-[#68436E]/50 text-[#68436E]'
                                    : 'bg-[#FFFDFA] border-[#E4D7DD] text-[#6C586E] hover:border-[#4E2D58]/45'
                                }`}
                              >
                                <Bookmark
                                  className={`w-3 h-3 ${
                                    isBookmarked ? 'fill-[#68436E]' : ''
                                  }`}
                                />
                              </button>
                            )}
                          </div>
                        </div>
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
                  <h2 className="font-display text-xl text-[#2B1D30]">
                    Soundtrack Pairings
                  </h2>
                  <p className="font-body text-xs text-[#6C586E]">
                    Curated Indian & international songs matching this frame’s mood.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={assistLoading}
                  onClick={loadCaptionsAndSongs}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF6F2] border border-[#E4D7DD] hover:border-[#4E2D58]/50 font-ui text-xs font-semibold text-[#4E2D58] cursor-pointer shrink-0 disabled:opacity-50"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${assistLoading ? 'animate-spin' : ''}`}
                  />
                  <span>Refresh</span>
                </button>
              </div>

              {assistLoading && !storyAssist && (
                <div className="py-10 flex flex-col items-center justify-center gap-2 text-center">
                  <Loader2 className="w-5 h-5 animate-spin text-[#4E2D58]" />
                  <p className="font-body text-xs text-[#6C586E]">
                    Matching Indian & international tracks...
                  </p>
                </div>
              )}

              {assistError && (
                <div className="p-4 rounded-2xl bg-[#EAE0EF]/50 border border-[#CDBAD6] space-y-2.5">
                  <div className="flex items-start gap-2 text-xs font-body text-[#2B1D30]">
                    <AlertCircle className="w-4 h-4 text-[#68436E] shrink-0 mt-0.5" />
                    <span>{assistError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={loadCaptionsAndSongs}
                    className="px-3 py-1.5 rounded-lg bg-[#4E2D58] text-[#FAF6F2] font-ui text-xs font-semibold cursor-pointer"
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
                            ? 'bg-[#EAE0EF]/55 border-[#68436E]/60'
                            : 'bg-[#FAF6F2] border-[#E4D7DD]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedSong({
                                title: song.title,
                                artist: song.artist,
                              });
                              if (template.layoutType === 'music-card') {
                                commitState((prev) => ({
                                  ...prev,
                                  texts: prev.texts.map((t, i) =>
                                    i === 0
                                      ? { ...t, text: song.title }
                                      : i === 1
                                      ? { ...t, text: song.artist.toUpperCase() }
                                      : t
                                  ),
                                }));
                              }
                            }}
                            className="text-left flex-1 cursor-pointer min-w-0"
                          >
                            <p className="font-ui text-[10px] font-semibold tracking-wider uppercase text-[#68436E]">
                              {song.origin} · {song.mood}
                            </p>
                            <p className="font-display text-base text-[#2B1D30] mt-0.5 truncate">
                              {song.title}
                            </p>
                            <p className="font-body text-xs text-[#6C586E] truncate">
                              {song.artist}
                            </p>
                          </button>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <a
                              href={song.spotifyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFFDFA] border border-[#E4D7DD] hover:border-[#4E2D58]/50 font-ui text-[11px] font-semibold text-[#2B1D30]"
                            >
                              <span>Spotify</span>
                              <ExternalLink className="w-3 h-3 text-[#4E2D58]" />
                            </a>
                            <a
                              href={song.youtubeMusicUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFFDFA] border border-[#E4D7DD] hover:border-[#4E2D58]/50 font-ui text-[11px] font-semibold text-[#2B1D30]"
                            >
                              <span>YT Music</span>
                              <ExternalLink className="w-3 h-3 text-[#4E2D58]" />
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
          className="fixed inset-0 z-50 bg-[#2B1D30]/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewUrl(null)}
        >
          <div
            className="bg-[#FAF6F2] rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-[#E4D7DD]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="font-ui text-[11px] text-[#68436E] font-semibold">Live Frame Preview</p>
                <h3 className="font-display text-xl text-[#2B1D30]">{template.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewUrl(null)}
                aria-label="Close live preview"
                className="w-8 h-8 rounded-full bg-[#FFFDFA] border border-[#E4D7DD] flex items-center justify-center text-[#2B1D30] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mx-auto w-full max-w-[300px] rounded-2xl bg-[#F3EAE8]/75 p-4 flex flex-col gap-3 border border-[#E4D7DD]">
              {selectedSong && (
                <div className="bg-[#FFFDFA] rounded-xl px-3 py-2 flex items-center gap-2 text-[#2B1D30] shadow-xs">
                  <Music className="w-3.5 h-3.5 text-[#68436E] shrink-0" />
                  <p className="font-ui text-[11px] font-semibold truncate">
                    {selectedSong.title} · {selectedSong.artist}
                  </p>
                </div>
              )}

              <img
                src={previewUrl}
                alt="Final framed picture preview"
                className="w-full max-h-[410px] object-contain rounded-lg shadow-md"
              />

              {selectedCaption && (
                <p className="font-decorative italic text-base text-center text-[#2B1D30] line-clamp-2">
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
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EAE0EF] text-[#68436E] font-ui text-xs font-semibold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Save</span>
              </button>
              <button
                type="button"
                onClick={() => handleExport('png')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4E2D58] hover:bg-[#3B2044] text-[#FAF6F2] font-ui text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PNG</span>
              </button>
              <button
                type="button"
                onClick={() => handleExport('jpeg')}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FFFDFA] border border-[#E4D7DD] text-[#2B1D30] font-ui text-xs font-semibold cursor-pointer"
              >
                <span>JPG</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
