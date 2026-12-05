import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Heart,
  ImagePlus,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  CUTSCENE_REEL_SCENES,
  CutsceneAmbient,
  CutsceneSceneSpec,
} from '../data/cutsceneReelScenes';

interface CutsceneShowreelPageProps {
  onOpenDiscover: () => void;
  onCustomizeInStudio?: (layoutHint?: string, swappedPhotoUrl?: string) => void;
}

interface ReelPersistedState {
  photos: Record<string, string>;
  captions: Record<string, string>;
  sepiaMode?: boolean;
  igLiked?: boolean;
}

const STORAGE_KEY = 'cutscene_reel_state_v1';

const PACE_OPTIONS = [
  { label: '2.2s · Brisk', ms: 2200 },
  { label: '3.5s · Cinema', ms: 3500 },
  { label: '5.0s · Slow', ms: 5000 },
] as const;

function readInitialPersistedState(): ReelPersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { photos: {}, captions: {} };
    const parsed = JSON.parse(raw) as Partial<ReelPersistedState>;
    return {
      photos: parsed.photos || {},
      captions: parsed.captions || {},
      sepiaMode: Boolean(parsed.sepiaMode),
      igLiked: Boolean(parsed.igLiked),
    };
  } catch {
    return { photos: {}, captions: {} };
  }
}

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const maxDim = 1080;
        let { width, height } = img;
        if (width <= maxDim && height <= maxDim && dataUrl.length < 320_000) {
          resolve(dataUrl);
          return;
        }
        const scale = Math.min(1, maxDim / Math.max(width, height));
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

/* ---------------- Subcomponents ---------------- */

interface EditableCaptionProps {
  value: string;
  onChange: (nextValue: string) => void;
  className?: string;
  style?: React.CSSProperties;
  ariaLabel?: string;
}

const EditableCaption: React.FC<EditableCaptionProps> = ({
  value,
  onChange,
  className = '',
  style,
  ariaLabel = 'Edit frame caption',
}) => {
  const elRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = elRef.current;
    if (el && document.activeElement !== el && el.textContent !== value) {
      el.textContent = value;
    }
  }, [value]);

  return (
    <div
      ref={elRef}
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      aria-label={ariaLabel}
      spellCheck={false}
      onBlur={(e) => {
        const next = (e.currentTarget.textContent || '').trim();
        if (next && next !== value) {
          onChange(next);
        } else if (!next) {
          e.currentTarget.textContent = value;
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      className={`outline-none rounded px-1.5 py-0.5 transition-colors hover:bg-[#A8B9AB]/15 focus:bg-white/25 focus:ring-2 focus:ring-[#4A5F5C]/45 cursor-text ${className}`}
      style={style}
    >
      {value}
    </div>
  );
};

interface SwappablePhotoProps {
  slotKey: string;
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  imgStyle?: React.CSSProperties;
  hideInlineButton?: boolean;
  onRequestSwap: (slotKey: string) => void;
  onDropFile: (slotKey: string, file: File) => void;
}

const SwappablePhoto: React.FC<SwappablePhotoProps> = ({
  slotKey,
  src,
  alt,
  className = '',
  imgClassName = '',
  imgStyle,
  hideInlineButton = false,
  onRequestSwap,
  onDropFile,
}) => {
  const [draggingOver, setDraggingOver] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDraggingOver(true);
      }}
      onDragLeave={() => setDraggingOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDraggingOver(false);
        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith('image/')) {
          onDropFile(slotKey, file);
        }
      }}
      className={`group/photo relative overflow-hidden bg-[#EAE4D8] ${
        draggingOver ? 'ring-3 ring-[#4A5F5C] ring-offset-2' : ''
      } ${className}`}
    >
      {failed ? (
        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#EAE4D8] to-[#D6CCBC] text-[#6C635E] p-4 text-center">
          <Camera className="w-6 h-6 mb-1.5 opacity-60" />
          <span className="font-ui text-[11px] font-medium">
            Tap Swap Photo to add an image
          </span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover block select-none ${imgClassName}`}
          style={imgStyle}
        />
      )}

      {!hideInlineButton && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRequestSwap(slotKey);
          }}
          className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#201D1B]/75 hover:bg-[#201D1B]/95 text-[#FFFEFA] border border-white/35 font-ui text-[11px] font-semibold opacity-95 sm:opacity-0 sm:group-hover/photo:opacity-100 sm:group-focus-within/photo:opacity-100 transition-opacity cursor-pointer backdrop-blur-sm"
        >
          <ImagePlus className="w-3 h-3" />
          <span>Swap</span>
        </button>
      )}
    </div>
  );
};

interface AmbientParticlesProps {
  ambient: CutsceneAmbient;
  isDark?: boolean;
}

const AmbientParticles: React.FC<AmbientParticlesProps> = ({
  ambient,
  isDark = false,
}) => {
  const particles = useMemo(() => {
    return Array.from({ length: 8 }).map((_, i) => ({
      left: `${(i * 13 + 7) % 92}%`,
      top: `${(i * 17 + 11) % 84}%`,
      size: 6 + (i % 4) * 5,
      dur: `${6 + (i % 5)}s`,
      delay: `${-(i * 0.85)}s`,
      glyph:
        ambient === 'sparkles'
          ? '✦'
          : ambient === 'petals'
          ? i % 2 === 0
            ? '✿'
            : '❀'
          : ambient === 'stars'
          ? '★'
          : null,
    }));
  }, [ambient]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-[1]"
    >
      {particles.map((p, idx) =>
        p.glyph ? (
          <span
            key={idx}
            className="cs-ambient-particle absolute text-sm select-none"
            style={
              {
                left: p.left,
                top: p.top,
                color: isDark ? 'rgba(253, 230, 138, 0.55)' : 'rgba(116, 98, 126, 0.42)',
                '--cs-dur': p.dur,
                '--cs-delay': p.delay,
              } as React.CSSProperties
            }
          >
            {p.glyph}
          </span>
        ) : (
          <span
            key={idx}
            className="cs-ambient-particle absolute rounded-full"
            style={
              {
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                background: isDark
                  ? 'radial-gradient(circle, rgba(255, 245, 224, 0.55), transparent 72%)'
                  : 'radial-gradient(circle, rgba(255, 255, 255, 0.78), transparent 72%)',
                '--cs-dur': p.dur,
                '--cs-delay': p.delay,
              } as React.CSSProperties
            }
          />
        )
      )}

      {ambient === 'film-grain' && (
        <div className="film-grain-overlay absolute inset-0 pointer-events-none" />
      )}
    </div>
  );
};

function renderRansomLetters(text: string) {
  const palette = ['#FFFDF7', '#2E2926', '#E7DFE9', '#DFE7E0', '#F3DFB8'];
  const fonts = [
    "'Playfair Display', serif",
    "'Courier Prime', monospace",
    "'DM Sans', sans-serif",
    "'Cormorant Garamond', serif",
  ];
  return text.split('').map((ch, i) => {
    if (ch === ' ') {
      return <span key={i} className="inline-block w-2.5" />;
    }
    const bg = palette[i % palette.length];
    const fg = bg === '#2E2926' ? '#FAF8F4' : '#2E2926';
    const rot = ((i % 5) - 2) * 3;
    return (
      <span
        key={i}
        className="inline-block px-1.5 py-0.5 text-[13px] font-bold shadow-[1px_2px_4px_rgba(0,0,0,0.18)]"
        style={{
          backgroundColor: bg,
          color: fg,
          fontFamily: fonts[i % fonts.length],
          transform: `rotate(${rot}deg)`,
        }}
      >
        {ch}
      </span>
    );
  });
}

/* ---------------- Main Component ---------------- */

export const CutsceneShowreelPage: React.FC<CutsceneShowreelPageProps> = ({
  onOpenDiscover,
  onCustomizeInStudio,
}) => {
  const [persisted, setPersisted] = useState<ReelPersistedState>(() =>
    readInitialPersistedState()
  );
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [paceIndex, setPaceIndex] = useState(1); // default 3.5s
  const [scrollProgress, setScrollProgress] = useState(0);
  const [jumpOpen, setJumpOpen] = useState(false);

  const singleFileInputRef = useRef<HTMLInputElement | null>(null);
  const batchFileInputRef = useRef<HTMLInputElement | null>(null);
  const activeSwapSlotRef = useRef<string | null>(null);
  const sceneSectionRefs = useRef<(HTMLElement | null)[]>([]);
  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const parallaxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pointerOffsetRef = useRef({ x: 0, y: 0 });
  const reducedMotionRef = useRef(false);

  // Sync localStorage safely
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // If localStorage quota fills up with uploaded images, avoid crashing
    }
  }, [persisted]);

  const resolvePhoto = useCallback(
    (sceneId: string, slotIdx: number, fallbackUrl: string) => {
      const key = `${sceneId}:${slotIdx}`;
      return persisted.photos[key] || fallbackUrl;
    },
    [persisted.photos]
  );

  const resolveCaption = useCallback(
    (scene: CutsceneSceneSpec) => {
      return persisted.captions[scene.id] || scene.defaultCaption;
    },
    [persisted.captions]
  );

  const updateCaption = useCallback((sceneId: string, nextCaption: string) => {
    setPersisted((prev) => ({
      ...prev,
      captions: { ...prev.captions, [sceneId]: nextCaption },
    }));
  }, []);

  const handleRequestSwap = useCallback((slotKey: string) => {
    activeSwapSlotRef.current = slotKey;
    if (singleFileInputRef.current) {
      singleFileInputRef.current.value = '';
      singleFileInputRef.current.click();
    }
  }, []);

  const handleSwapFile = useCallback(async (slotKey: string, file: File) => {
    try {
      const compressed = await compressImageFile(file);
      setPersisted((prev) => ({
        ...prev,
        photos: { ...prev.photos, [slotKey]: compressed },
      }));
    } catch {
      // ignore invalid file
    }
  }, []);

  const handleBatchUpload = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const valid = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (valid.length === 0) return;
    const encoded = await Promise.all(valid.slice(0, 36).map(compressImageFile));
    setPersisted((prev) => {
      const nextPhotos = { ...prev.photos };
      CUTSCENE_REEL_SCENES.forEach((scene, i) => {
        const chosen = encoded[i % encoded.length];
        nextPhotos[`${scene.id}:0`] = chosen;
      });
      return { ...prev, photos: nextPhotos };
    });
  }, []);

  const handleResetEdits = useCallback(() => {
    setPersisted({ photos: {}, captions: {}, sepiaMode: false, igLiked: false });
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const scrollToScene = useCallback((index: number) => {
    const clamped =
      ((index % CUTSCENE_REEL_SCENES.length) + CUTSCENE_REEL_SCENES.length) %
      CUTSCENE_REEL_SCENES.length;
    setActiveSceneIdx(clamped);
    const el = sceneSectionRefs.current[clamped];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  // Scroll-triggered entrance IntersectionObserver + active scene tracking
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idxAttr = entry.target.getAttribute('data-scene-idx');
          const idx = idxAttr ? Number(idxAttr) : -1;
          if (entry.isIntersecting && idx >= 0) {
            const stage = stageRefs.current[idx];
            if (stage) stage.classList.add('is-inview');
            if (entry.intersectionRatio >= 0.35) {
              setActiveSceneIdx(idx);
            }
          }
        });
      },
      { threshold: [0.18, 0.38, 0.6], rootMargin: '-4% 0px -6% 0px' }
    );

    sceneSectionRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Auto-Play Cutscene timer
  useEffect(() => {
    if (!isAutoPlaying) return;
    const ms = PACE_OPTIONS[paceIndex].ms;
    const timer = window.setInterval(() => {
      setActiveSceneIdx((prev) => {
        const next = (prev + 1) % CUTSCENE_REEL_SCENES.length;
        const target = sceneSectionRefs.current[next];
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return next;
      });
    }, ms);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, paceIndex]);

  // Smooth scroll progress + mouse/scroll rAF parallax
  useEffect(() => {
    reducedMotionRef.current = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let rafId = 0;

    const updateFrameMotion = () => {
      rafId = 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setScrollProgress(Math.min(100, (window.scrollY / maxScroll) * 100));

      if (reducedMotionRef.current) return;

      const vh = window.innerHeight || 800;
      const mx = pointerOffsetRef.current.x;
      const my = pointerOffsetRef.current.y;

      parallaxRefs.current.forEach((el) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > vh + 120) return;
        const centerDist = (rect.top + rect.height / 2 - vh / 2) / vh;
        const py = centerDist * -22 + my * 10;
        const px = mx * 12;
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(
          1
        )}px, 0)`;
      });
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateFrameMotion);
    };

    const onMouseMove = (e: MouseEvent) => {
      pointerOffsetRef.current = {
        x: e.clientX / Math.max(1, window.innerWidth) - 0.5,
        y: e.clientY / Math.max(1, window.innerHeight) - 0.5,
      };
      scheduleUpdate();
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    scheduleUpdate();

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('mousemove', onMouseMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const hasCustomEdits =
    Object.keys(persisted.photos).length > 0 ||
    Object.keys(persisted.captions).length > 0;

  /* ---------------- Individual Frame Renderers ---------------- */

  const renderFrame = (scene: CutsceneSceneSpec) => {
    const p0 = resolvePhoto(scene.id, 0, scene.defaultImage);
    const p1 = resolvePhoto(
      scene.id,
      1,
      scene.extraImages?.[0] || scene.defaultImage
    );
    const p2 = resolvePhoto(
      scene.id,
      2,
      scene.extraImages?.[1] || scene.defaultImage
    );
    const p3 = resolvePhoto(
      scene.id,
      3,
      scene.extraImages?.[2] || scene.defaultImage
    );
    const cap = resolveCaption(scene);
    const setCap = (val: string) => updateCaption(scene.id, val);

    switch (scene.variant) {
      case 'polaroid':
        return (
          <div
            className={`w-[min(320px,86vw)] bg-[#FFFEFA] p-4 pb-11 border border-[#E2DDD2] ${scene.shadowClass}`}
          >
            <SwappablePhoto
              slotKey={`${scene.id}:0`}
              src={p0}
              alt={scene.title}
              className="aspect-square"
              onRequestSwap={handleRequestSwap}
              onDropFile={handleSwapFile}
            />
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-decorative italic text-[21px] text-center text-[#302C2A] mt-3.5 leading-snug"
            />
          </div>
        );

      case 'baroque-gold':
        return (
          <div className={`w-[min(340px,86vw)] cs-baroque-gold ${scene.shadowClass}`}>
            <div className="bg-[#261C12] p-2.5 border-2 border-[#D9B664]">
              <SwappablePhoto
                slotKey={`${scene.id}:0`}
                src={p0}
                alt={scene.title}
                className="aspect-[4/5]"
                onRequestSwap={handleRequestSwap}
                onDropFile={handleSwapFile}
              />
            </div>
          </div>
        );

      case 'washi-torn':
        return (
          <div className="relative w-[min(340px,86vw)]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 left-4 z-10 w-20 h-5 shadow-sm -rotate-[22deg]"
              style={{
                background:
                  'repeating-linear-gradient(45deg, rgba(168,185,171,0.85) 0 8px, rgba(231,223,233,0.85) 8px 16px)',
              }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 right-4 z-10 w-20 h-5 shadow-sm -rotate-[20deg]"
              style={{
                background:
                  'repeating-linear-gradient(45deg, rgba(231,223,233,0.88) 0 8px, rgba(168,185,171,0.82) 8px 16px)',
              }}
            />
            <div className="cs-torn-paper bg-[#FAF7EE] p-5 pb-7 drop-shadow-[0_18px_24px_rgba(48,40,32,0.2)]">
              <SwappablePhoto
                slotKey={`${scene.id}:0`}
                src={p0}
                alt={scene.title}
                className="aspect-[4/3]"
                onRequestSwap={handleRequestSwap}
                onDropFile={handleSwapFile}
              />
              <EditableCaption
                value={cap}
                onChange={setCap}
                className="font-decorative italic text-lg text-center text-[#302C2A] mt-3"
              />
            </div>
          </div>
        );

      case 'phone-ig': {
        const liked = Boolean(persisted.igLiked);
        return (
          <div
            className={`w-[min(294px,84vw)] bg-[#1B1A1F] rounded-[36px] p-2.5 ${scene.shadowClass}`}
          >
            <div className="bg-white rounded-[27px] overflow-hidden text-[#262426]">
              <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#EFECE6]">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-gradient-to-tr from-[#A8B9AB] to-[#E7DFE9] border border-[#DDD5C7]" />
                  <span className="font-ui text-xs font-semibold">
                    {scene.secondaryCaption || '@cutscene.archive'}
                  </span>
                </div>
                <span className="text-xs opacity-50">•••</span>
              </div>
              <SwappablePhoto
                slotKey={`${scene.id}:0`}
                src={p0}
                alt={scene.title}
                className="aspect-square"
                onRequestSwap={handleRequestSwap}
                onDropFile={handleSwapFile}
              />
              <div className="px-3.5 pt-2.5 pb-3.5 space-y-1.5">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setPersisted((prev) => ({
                        ...prev,
                        igLiked: !prev.igLiked,
                      }))
                    }
                    className="inline-flex items-center gap-1 font-ui text-xs font-semibold cursor-pointer active:scale-95 transition-transform"
                    aria-label="Toggle heart like"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        liked
                          ? 'fill-[#C85A6B] text-[#C85A6B]'
                          : 'text-[#302C2A]'
                      }`}
                    />
                    <span className="tabular-nums">
                      {liked ? '2,419' : '2,418'}
                    </span>
                  </button>
                  <span className="font-ui text-xs text-[#6C635E]">34 notes</span>
                </div>
                <EditableCaption
                  value={cap}
                  onChange={setCap}
                  className="font-body text-xs text-[#302C2A] leading-snug"
                />
              </div>
            </div>
          </div>
        );
      }

      case 'shape-arch':
        return (
          <div
            className={`w-[min(310px,86vw)] bg-[#FFFEFA] p-3.5 pb-5 rounded-t-full rounded-b-2xl border border-[#DDD5C7] ${scene.shadowClass}`}
          >
            <SwappablePhoto
              slotKey={`${scene.id}:0`}
              src={p0}
              alt={scene.title}
              className="aspect-[3/4] rounded-t-full rounded-b-lg"
              onRequestSwap={handleRequestSwap}
              onDropFile={handleSwapFile}
            />
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-decorative italic text-[17px] text-center text-[#302C2A] mt-3"
            />
          </div>
        );

      case 'film-strip':
        return (
          <div
            className={`relative w-[min(320px,86vw)] bg-[#171618] px-7 py-4 rounded-md text-[#E2A958] ${scene.shadowClass}`}
          >
            {[0, 1].map((col) => (
              <div
                key={col}
                aria-hidden="true"
                className={`absolute top-2.5 bottom-2.5 w-3.5 flex flex-col justify-between ${
                  col === 0 ? 'left-1.5' : 'right-1.5'
                }`}
              >
                {Array.from({ length: 12 }).map((_, h) => (
                  <span
                    key={h}
                    className="w-3 h-2 rounded-[2px] bg-[#F8F6F0]/85 block"
                  />
                ))}
              </div>
            ))}
            <div className="space-y-2.5">
              <SwappablePhoto
                slotKey={`${scene.id}:0`}
                src={p0}
                alt={`${scene.title} frame 1`}
                className="aspect-[3/2]"
                onRequestSwap={handleRequestSwap}
                onDropFile={handleSwapFile}
              />
              <SwappablePhoto
                slotKey={`${scene.id}:1`}
                src={p1}
                alt={`${scene.title} frame 2`}
                className="aspect-[3/2]"
                onRequestSwap={handleRequestSwap}
                onDropFile={handleSwapFile}
              />
            </div>
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-mono text-[10px] tracking-[0.12em] text-center text-[#E2A958] mt-3"
            />
          </div>
        );

      case 'clothespin-sway':
        return (
          <div className="relative w-[min(490px,92vw)] pt-8">
            <div
              aria-hidden="true"
              className="absolute top-4 -left-3 -right-3 h-7 border-t-2 border-[#8A6F56] rounded-[50%]"
            />
            <div className="flex items-start justify-center gap-4 sm:gap-6">
              {[
                { idx: 0, src: p0, cls: 'cs-sway-left' },
                { idx: 1, src: p1, cls: 'cs-sway-right' },
              ].map((item) => (
                <div
                  key={item.idx}
                  className={`relative w-[160px] sm:w-[196px] bg-[#FFFEFA] p-2.5 pb-7 shadow-[0_18px_34px_rgba(48,40,32,0.18)] ${item.cls}`}
                >
                  <span
                    aria-hidden="true"
                    className="absolute -top-5 left-1/2 -translate-x-1/2 w-3.5 h-8 rounded-[3px] shadow-md z-10"
                    style={{
                      background:
                        'linear-gradient(90deg, #C79B6B, #E2BE92, #B48454)',
                    }}
                  />
                  <SwappablePhoto
                    slotKey={`${scene.id}:${item.idx}`}
                    src={item.src}
                    alt={`${scene.title} print ${item.idx + 1}`}
                    className="aspect-[4/5]"
                    onRequestSwap={handleRequestSwap}
                    onDropFile={handleSwapFile}
                  />
                </div>
              ))}
            </div>
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-decorative italic text-lg text-center text-[#302C2A] mt-5"
            />
          </div>
        );

      case 'crt-tv':
        return (
          <div
            className={`w-[min(400px,90vw)] rounded-[26px] p-5 border-[3px] border-[#2A1D15] ${scene.shadowClass}`}
            style={{ background: 'linear-gradient(145deg, #5B4333, #3C2B20)' }}
          >
            <div className="relative rounded-[22px] overflow-hidden border-[5px] border-[#18181A] bg-[#0C0E10]">
              <SwappablePhoto
                slotKey={`${scene.id}:0`}
                src={p0}
                alt={scene.title}
                className="aspect-[4/3]"
                onRequestSwap={handleRequestSwap}
                onDropFile={handleSwapFile}
              />
              <div
                aria-hidden="true"
                className="cs-crt-static pointer-events-none absolute inset-0 z-[5]"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0 1px, transparent 1px 3px), radial-gradient(circle, transparent 58%, rgba(0,0,0,0.55) 100%)',
                }}
              />
              <span className="pointer-events-none absolute top-3 left-3.5 z-[6] font-mono text-xs text-[#7FFFD4] drop-shadow-[0_0_8px_#7FFFD4]">
                CH 03
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 mt-3 text-[#D9C6A8] font-mono text-xs">
              <EditableCaption value={cap} onChange={setCap} className="truncate" />
              <span aria-hidden="true" className="shrink-0 tracking-widest">
                ● ● ◉
              </span>
            </div>
          </div>
        );

      case 'gallery-mat':
        return (
          <div
            className={`w-[min(350px,88vw)] bg-[#1E1D1C] p-3.5 ${scene.shadowClass}`}
          >
            <div className="bg-[#FBF9F4] p-7 shadow-inner">
              <SwappablePhoto
                slotKey={`${scene.id}:0`}
                src={p0}
                alt={scene.title}
                className="aspect-[4/5] ring-1 ring-black/10"
                onRequestSwap={handleRequestSwap}
                onDropFile={handleSwapFile}
              />
            </div>
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-decorative italic text-[15px] text-center text-[#EAE4D8] mt-2.5"
            />
          </div>
        );

      case 'shape-heart':
        return (
          <div className="relative w-[min(325px,86vw)] group/svg drop-shadow-[0_20px_30px_rgba(109,76,93,0.24)]">
            <svg viewBox="0 0 100 92" className="w-full block">
              <defs>
                <clipPath
                  id={`react-heart-${scene.id}`}
                  clipPathUnits="objectBoundingBox"
                >
                  <path d="M0.5,0.94 C0.47,0.92 0.06,0.65 0.06,0.34 C0.06,0.16 0.20,0.05 0.34,0.05 C0.43,0.05 0.48,0.10 0.5,0.16 C0.52,0.10 0.57,0.05 0.66,0.05 C0.80,0.05 0.94,0.16 0.94,0.34 C0.94,0.65 0.53,0.92 0.5,0.94 Z" />
                </clipPath>
              </defs>
              <path
                d="M50,89 C46,86 3,60 3,31 C3,13 18,2 33,2 C42,2 48,7 50,14 C52,7 58,2 67,2 C82,2 97,13 97,31 C97,60 54,86 50,89 Z"
                fill="#FFFEFA"
                stroke="#E2CBD3"
                strokeWidth="2"
              />
              <foreignObject
                x="8"
                y="6"
                width="84"
                height="78"
                style={{ clipPath: `url(#react-heart-${scene.id})` }}
              >
                <SwappablePhoto
                  slotKey={`${scene.id}:0`}
                  src={p0}
                  alt={scene.title}
                  className="w-full h-full"
                  hideInlineButton
                  onRequestSwap={handleRequestSwap}
                  onDropFile={handleSwapFile}
                />
              </foreignObject>
            </svg>
            <button
              type="button"
              onClick={() => handleRequestSwap(`${scene.id}:0`)}
              className="absolute top-3 right-6 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#201D1B]/75 hover:bg-[#201D1B]/95 text-[#FFFEFA] border border-white/35 font-ui text-[11px] font-semibold opacity-95 sm:opacity-0 sm:group-hover/svg:opacity-100 transition-opacity cursor-pointer"
            >
              <ImagePlus className="w-3 h-3" />
              <span>Swap</span>
            </button>
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-decorative italic text-lg text-center text-[#5A3D49] mt-2"
            />
          </div>
        );

      case 'photobooth-bw':
        return (
          <div
            className={`w-[198px] bg-[#FAF8F2] p-3 pb-4 border border-[#DDD5C7] ${scene.shadowClass}`}
          >
            <div className="space-y-2">
              {[p0, p1, p2, p3].map((imgSrc, i) => (
                <SwappablePhoto
                  key={i}
                  slotKey={`${scene.id}:${i}`}
                  src={imgSrc}
                  alt={`${scene.title} pose ${i + 1}`}
                  className="aspect-[4/3]"
                  imgClassName="grayscale contrast-[1.14]"
                  onRequestSwap={handleRequestSwap}
                  onDropFile={handleSwapFile}
                />
              ))}
            </div>
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-mono text-[10px] text-center text-[#302C2A] mt-2.5"
            />
          </div>
        );

      case 'corkboard-pin':
        return (
          <div
            className={`relative w-[min(320px,86vw)] bg-[#FFFEFA] p-3.5 pb-8 ${scene.shadowClass}`}
          >
            <span
              aria-hidden="true"
              className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-10 w-5 h-5 rounded-full shadow-[0_6px_10px_rgba(0,0,0,0.35)]"
              style={{
                background: 'radial-gradient(circle at 35% 30%, #F48F98, #9C2E3B)',
              }}
            />
            <SwappablePhoto
              slotKey={`${scene.id}:0`}
              src={p0}
              alt={scene.title}
              className="aspect-square"
              onRequestSwap={handleRequestSwap}
              onDropFile={handleSwapFile}
            />
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-decorative italic text-lg text-center text-[#302C2A] mt-3"
            />
          </div>
        );

      case 'neon-glow':
        return (
          <div
            className={`w-[min(330px,86vw)] p-3 rounded-2xl border-[3px] border-[#F9A8D4] bg-[#0C0D14]/85 ${scene.shadowClass}`}
          >
            <SwappablePhoto
              slotKey={`${scene.id}:0`}
              src={p0}
              alt={scene.title}
              className="aspect-[4/5] rounded-lg"
              onRequestSwap={handleRequestSwap}
              onDropFile={handleSwapFile}
            />
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-mono text-xs tracking-[0.14em] text-center text-[#BAE6FD] drop-shadow-[0_0_10px_#38BDF8] mt-3"
            />
          </div>
        );

      case 'rustic-wood':
        return (
          <div className={`w-[min(340px,86vw)] cs-rustic-wood ${scene.shadowClass}`}>
            <div className="bg-[#F5EFE4] p-3.5">
              <SwappablePhoto
                slotKey={`${scene.id}:0`}
                src={p0}
                alt={scene.title}
                className="aspect-[4/3]"
                onRequestSwap={handleRequestSwap}
                onDropFile={handleSwapFile}
              />
              <EditableCaption
                value={cap}
                onChange={setCap}
                className="font-decorative italic text-base text-center text-[#3D2E22] mt-2.5"
              />
            </div>
          </div>
        );

      case 'shape-hexagon':
        return (
          <div className="w-[min(330px,86vw)] drop-shadow-[0_22px_34px_rgba(48,44,42,0.2)]">
            <div className="bg-[#FFFEFA] p-3.5 cs-hexagon-clip">
              <SwappablePhoto
                slotKey={`${scene.id}:0`}
                src={p0}
                alt={scene.title}
                className="aspect-square cs-hexagon-clip"
                onRequestSwap={handleRequestSwap}
                onDropFile={handleSwapFile}
              />
            </div>
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-decorative italic text-lg text-center text-[#302C2A] mt-3"
            />
          </div>
        );

      case 'instax-pastel':
        return (
          <div
            className={`w-[254px] rounded-lg p-3.5 pb-10 border border-[#DDD2E6] ${scene.shadowClass}`}
            style={{ background: 'linear-gradient(160deg, #E8DFF1, #F5E6EC)' }}
          >
            <SwappablePhoto
              slotKey={`${scene.id}:0`}
              src={p0}
              alt={scene.title}
              className="aspect-[54/68] rounded-[3px]"
              onRequestSwap={handleRequestSwap}
              onDropFile={handleSwapFile}
            />
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-decorative italic text-[19px] text-center text-[#4B3E54] mt-3"
            />
          </div>
        );

      case 'ransom-note':
        return (
          <div
            className={`w-[min(350px,88vw)] bg-[#F5EFE2] p-4 border border-[#D6CEBE] ${scene.shadowClass}`}
          >
            <SwappablePhoto
              slotKey={`${scene.id}:0`}
              src={p0}
              alt={scene.title}
              className="aspect-[4/3]"
              onRequestSwap={handleRequestSwap}
              onDropFile={handleSwapFile}
            />
            <div className="flex flex-wrap justify-center gap-1 mt-3.5">
              {renderRansomLetters(cap)}
            </div>
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-mono text-[11px] text-center text-[#6C635E] mt-2.5"
              ariaLabel="Edit ransom note words"
            />
          </div>
        );

      case 'magazine-cover':
        return (
          <div
            className={`relative w-[min(330px,86vw)] bg-white p-3 ${scene.shadowClass}`}
          >
            <div className="relative">
              <div className="pointer-events-none absolute top-2.5 inset-x-0 z-10 text-center font-display text-3xl sm:text-4xl font-bold tracking-[0.14em] text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.5)]">
                CUTSCENE
              </div>
              <SwappablePhoto
                slotKey={`${scene.id}:0`}
                src={p0}
                alt={scene.title}
                className="aspect-[3/4]"
                onRequestSwap={handleRequestSwap}
                onDropFile={handleSwapFile}
              />
            </div>
            <div className="flex items-end justify-between gap-2 pt-2.5 text-[#262426]">
              <EditableCaption
                value={cap}
                onChange={setCap}
                className="font-display font-bold text-sm"
              />
              <span className="font-mono text-[10px] shrink-0 text-[#6C635E]">
                VOL. 09
              </span>
            </div>
          </div>
        );

      case 'floating-acrylic':
        return (
          <div
            className={`relative w-[min(340px,86vw)] p-5 rounded-[10px] bg-white/40 backdrop-blur-md border-[1.5px] border-white/85 ${scene.shadowClass}`}
          >
            {[
              'top-2 left-2',
              'top-2 right-2',
              'bottom-2 left-2',
              'bottom-2 right-2',
            ].map((pos, i) => (
              <span
                key={i}
                aria-hidden="true"
                className={`absolute ${pos} w-3 h-3 rounded-full shadow-sm`}
                style={{
                  background: 'linear-gradient(135deg, #F3DFA8, #A8843A)',
                }}
              />
            ))}
            <SwappablePhoto
              slotKey={`${scene.id}:0`}
              src={p0}
              alt={scene.title}
              className="aspect-[4/5]"
              onRequestSwap={handleRequestSwap}
              onDropFile={handleSwapFile}
            />
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-ui text-xs font-medium text-center text-[#302C2A] mt-3"
            />
          </div>
        );

      case 'shape-cloud':
        return (
          <div className="relative w-[min(325px,86vw)] group/svg drop-shadow-[0_18px_30px_rgba(72,88,118,0.2)]">
            <svg viewBox="0 0 100 100" className="w-full block">
              <defs>
                <clipPath
                  id={`react-cloud-${scene.id}`}
                  clipPathUnits="objectBoundingBox"
                >
                  <path d="M0.5,0.06 C0.60,0.06 0.67,0.12 0.72,0.18 C0.82,0.17 0.91,0.25 0.90,0.36 C0.96,0.44 0.95,0.58 0.88,0.65 C0.91,0.77 0.82,0.88 0.70,0.86 C0.64,0.94 0.56,0.95 0.5,0.93 C0.44,0.95 0.36,0.94 0.30,0.86 C0.18,0.88 0.09,0.77 0.12,0.65 C0.05,0.58 0.04,0.44 0.10,0.36 C0.09,0.25 0.18,0.17 0.28,0.18 C0.33,0.12 0.40,0.06 0.5,0.06 Z" />
                </clipPath>
              </defs>
              <path
                d="M50,3 C61,3 69,10 74,16 C85,15 95,24 93,36 C100,44 99,60 91,68 C94,81 84,92 71,90 C65,98 56,99 50,97 C44,99 35,98 29,90 C16,92 6,81 9,68 C1,60 0,44 7,36 C5,24 15,15 26,16 C31,10 39,3 50,3 Z"
                fill="#FFFEFA"
              />
              <foreignObject
                x="9"
                y="9"
                width="82"
                height="82"
                style={{ clipPath: `url(#react-cloud-${scene.id})` }}
              >
                <SwappablePhoto
                  slotKey={`${scene.id}:0`}
                  src={p0}
                  alt={scene.title}
                  className="w-full h-full"
                  hideInlineButton
                  onRequestSwap={handleRequestSwap}
                  onDropFile={handleSwapFile}
                />
              </foreignObject>
            </svg>
            <button
              type="button"
              onClick={() => handleRequestSwap(`${scene.id}:0`)}
              className="absolute top-4 right-5 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#201D1B]/75 hover:bg-[#201D1B]/95 text-[#FFFEFA] border border-white/35 font-ui text-[11px] font-semibold opacity-95 sm:opacity-0 sm:group-hover/svg:opacity-100 transition-opacity cursor-pointer"
            >
              <ImagePlus className="w-3 h-3" />
              <span>Swap</span>
            </button>
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-decorative italic text-lg text-center text-[#3D465C] mt-1.5"
            />
          </div>
        );

      case 'postage-stamp':
        return (
          <div className={`relative w-[min(306px,86vw)] cs-postage-edge ${scene.shadowClass}`}>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-4 right-4 z-10 w-16 h-16 rounded-full border-[1.5px] border-dashed border-[#5D4F63]/70 flex items-center justify-center text-center font-mono text-[9px] text-[#5D4F63]/85 -rotate-[16deg]"
            >
              PAR
              <br />
              AVION
              <br />
              1984
            </div>
            <SwappablePhoto
              slotKey={`${scene.id}:0`}
              src={p0}
              alt={scene.title}
              className="aspect-[4/5]"
              onRequestSwap={handleRequestSwap}
              onDropFile={handleSwapFile}
            />
            <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#4D4135] mt-2">
              <EditableCaption value={cap} onChange={setCap} />
              <span className="shrink-0 font-bold">45¢</span>
            </div>
          </div>
        );

      case 'notebook-doodles':
        return (
          <div
            className={`relative w-[min(345px,88vw)] cs-notebook-paper pl-14 pr-5 py-5 rounded-r-xl rounded-l-sm ${scene.shadowClass}`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-4 right-8 w-5 h-12 border-[3px] border-[#9BA1A8] rounded-full shadow-md z-10"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 left-2.5 text-[#5D4F63]/65 text-base"
            >
              ✎
            </span>
            <SwappablePhoto
              slotKey={`${scene.id}:0`}
              src={p0}
              alt={scene.title}
              className="aspect-[4/3] rounded"
              onRequestSwap={handleRequestSwap}
              onDropFile={handleSwapFile}
            />
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-decorative italic text-lg text-[#2E3545] mt-3"
            />
          </div>
        );

      case 'y2k-chrome':
        return (
          <div
            className={`relative w-[min(325px,86vw)] cs-y2k-sheen p-3.5 rounded-[22px] border-2 border-white overflow-hidden ${scene.shadowClass}`}
            style={{
              background:
                'linear-gradient(135deg, #F6FAFF 0%, #B8C4DA 25%, #FFFFFF 50%, #D9CBE8 75%, #9CA7BE 100%)',
            }}
          >
            <SwappablePhoto
              slotKey={`${scene.id}:0`}
              src={p0}
              alt={scene.title}
              className="aspect-square rounded-2xl border border-white/80"
              onRequestSwap={handleRequestSwap}
              onDropFile={handleSwapFile}
            />
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-mono text-xs font-bold text-center text-[#2A223D] mt-2.5"
            />
          </div>
        );

      case 'shadowbox-3d':
        return (
          <div
            className={`w-[min(340px,86vw)] bg-[#EAE2D6] p-4 border-[12px] border-[#4B3D34] ${scene.shadowClass}`}
            style={{
              boxShadow:
                'inset 0 18px 34px rgba(34,26,22,0.34), 0 28px 58px rgba(34,28,24,0.28)',
            }}
          >
            <div className="bg-[#FFFEFA] p-2.5 shadow-[0_12px_22px_rgba(0,0,0,0.24)]">
              <SwappablePhoto
                slotKey={`${scene.id}:0`}
                src={p0}
                alt={scene.title}
                className="aspect-[4/5]"
                onRequestSwap={handleRequestSwap}
                onDropFile={handleSwapFile}
              />
            </div>
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-decorative italic text-base text-center text-[#3D3129] mt-2.5"
            />
          </div>
        );

      case 'shape-oval':
        return (
          <div className="flex flex-col items-center">
            <div
              className={`w-[min(290px,82vw)] bg-[#FFFEFA] p-3.5 rounded-full border-[3px] border-[#C8B488] ${scene.shadowClass}`}
            >
              <SwappablePhoto
                slotKey={`${scene.id}:0`}
                src={p0}
                alt={scene.title}
                className="aspect-[3/4] rounded-full"
                onRequestSwap={handleRequestSwap}
                onDropFile={handleSwapFile}
              />
            </div>
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-decorative italic text-lg text-center text-[#493B42] mt-3.5"
            />
          </div>
        );

      case 'album-corners':
        return (
          <div
            className={`w-[min(350px,88vw)] bg-[#1E1C1B] p-6 ${scene.shadowClass}`}
          >
            <div className="relative p-1.5 bg-[#FFFEFA]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-0.5 -left-0.5 w-6 h-6 z-10"
                style={{
                  background: 'linear-gradient(135deg, #D9B96D, #8F6D2B)',
                  clipPath: 'polygon(0 0, 100% 0, 0 100%)',
                }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-0.5 -right-0.5 w-6 h-6 z-10"
                style={{
                  background: 'linear-gradient(135deg, #D9B96D, #8F6D2B)',
                  clipPath: 'polygon(0 0, 100% 0, 100% 100%)',
                }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-0.5 -left-0.5 w-6 h-6 z-10"
                style={{
                  background: 'linear-gradient(135deg, #D9B96D, #8F6D2B)',
                  clipPath: 'polygon(0 0, 0 100%, 100% 100%)',
                }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-0.5 -right-0.5 w-6 h-6 z-10"
                style={{
                  background: 'linear-gradient(135deg, #D9B96D, #8F6D2B)',
                  clipPath: 'polygon(100% 0, 0 100%, 100% 100%)',
                }}
              />
              <SwappablePhoto
                slotKey={`${scene.id}:0`}
                src={p0}
                alt={scene.title}
                className="aspect-[4/3]"
                onRequestSwap={handleRequestSwap}
                onDropFile={handleSwapFile}
              />
            </div>
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-decorative italic text-base text-center text-[#E6DEC8] mt-3"
            />
          </div>
        );

      case 'diecut-sticker':
        return (
          <div
            className={`w-[min(310px,84vw)] bg-white p-3 rounded-[28px] border-4 border-white ${scene.shadowClass}`}
          >
            <SwappablePhoto
              slotKey={`${scene.id}:0`}
              src={p0}
              alt={scene.title}
              className="aspect-square rounded-[20px]"
              onRequestSwap={handleRequestSwap}
              onDropFile={handleSwapFile}
            />
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-ui text-xs font-bold text-center text-[#302C2A] mt-2.5"
            />
          </div>
        );

      case 'pixel-8bit':
        return (
          <div className="w-[min(312px,84vw)] bg-[#1F2242] p-3.5 text-[#E7E9F8] font-mono cs-pixel-border">
            <div className="flex items-center justify-between text-[11px] mb-2">
              <span>PLAYER 01</span>
              <span className="text-[#F472B6]">♥♥♥</span>
            </div>
            <SwappablePhoto
              slotKey={`${scene.id}:0`}
              src={p0}
              alt={scene.title}
              className="aspect-square"
              onRequestSwap={handleRequestSwap}
              onDropFile={handleSwapFile}
            />
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="text-[11px] text-center text-[#E7E9F8] mt-2.5"
            />
          </div>
        );

      case 'gallery-wall-grid':
        return (
          <div className="w-[min(450px,92vw)]">
            <div className="grid grid-cols-2 gap-3.5 items-center">
              {[p0, p1, p2, p3].map((imgSrc, i) => (
                <div
                  key={i}
                  className="bg-[#FFFEFA] p-2.5 shadow-[0_16px_34px_rgba(48,44,42,0.18)]"
                  style={{
                    border: `6px solid ${i % 2 === 0 ? '#302C2A' : '#8A6D4B'}`,
                  }}
                >
                  <SwappablePhoto
                    slotKey={`${scene.id}:${i}`}
                    src={imgSrc}
                    alt={`${scene.title} tile ${i + 1}`}
                    className={i % 2 === 0 ? 'aspect-[4/5]' : 'aspect-square'}
                    onRequestSwap={handleRequestSwap}
                    onDropFile={handleSwapFile}
                  />
                </div>
              ))}
            </div>
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-decorative italic text-lg text-center text-[#302C2A] mt-4"
            />
          </div>
        );

      case 'shape-circle':
        return (
          <div className="flex flex-col items-center">
            <div
              className={`w-[min(310px,84vw)] bg-[#FFFEFA] p-3.5 rounded-full border border-[#C8D0C2] ${scene.shadowClass}`}
            >
              <SwappablePhoto
                slotKey={`${scene.id}:0`}
                src={p0}
                alt={scene.title}
                className="aspect-square rounded-full"
                onRequestSwap={handleRequestSwap}
                onDropFile={handleSwapFile}
              />
            </div>
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-decorative italic text-lg text-center text-[#302C2A] mt-3.5"
            />
          </div>
        );

      case 'cyanotype-print': {
        const isSepia = Boolean(persisted.sepiaMode);
        return (
          <div
            className={`relative w-[min(335px,88vw)] bg-[#EFF3F7] p-4 ${scene.shadowClass}`}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[6]"
              style={{
                background:
                  'linear-gradient(128deg, transparent 48%, rgba(255,255,255,0.34) 49.5%, rgba(12,24,42,0.22) 50.5%, transparent 52%), linear-gradient(38deg, transparent 48.5%, rgba(255,255,255,0.25) 50%, rgba(12,24,42,0.18) 51%, transparent 52.5%)',
              }}
            />
            <SwappablePhoto
              slotKey={`${scene.id}:0`}
              src={p0}
              alt={scene.title}
              className="aspect-[4/5]"
              imgStyle={{
                filter: isSepia
                  ? 'sepia(88%) contrast(1.06) brightness(0.96)'
                  : 'sepia(100%) hue-rotate(178deg) saturate(210%) contrast(1.1)',
              }}
              onRequestSwap={handleRequestSwap}
              onDropFile={handleSwapFile}
            />
            <div className="flex items-center justify-between gap-2 mt-3 text-[#223447] font-mono text-[11px]">
              <EditableCaption value={cap} onChange={setCap} />
              <button
                type="button"
                onClick={() =>
                  setPersisted((prev) => ({
                    ...prev,
                    sepiaMode: !prev.sepiaMode,
                  }))
                }
                className="shrink-0 px-2.5 py-1 rounded-md bg-[#223447] text-[#FFFEFA] font-ui text-[10px] font-semibold cursor-pointer hover:bg-[#314A63]"
              >
                {isSepia ? 'Cyanotype' : 'Sepia'}
              </button>
            </div>
          </div>
        );
      }

      case 'glassmorphism':
        return (
          <div
            className={`w-[min(335px,88vw)] p-4 rounded-3xl bg-white/42 backdrop-blur-xl border border-white/80 ${scene.shadowClass}`}
          >
            <SwappablePhoto
              slotKey={`${scene.id}:0`}
              src={p0}
              alt={scene.title}
              className="aspect-[4/3] rounded-2xl"
              onRequestSwap={handleRequestSwap}
              onDropFile={handleSwapFile}
            />
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-ui text-[13px] font-semibold text-[#2B3034] mt-3"
            />
          </div>
        );

      case 'pressed-flowers':
        return (
          <div
            className={`relative w-[min(335px,88vw)] bg-[#FAF7EE] p-5 border border-[#DDD3BE] ${scene.shadowClass}`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1.5 left-2.5 text-xl text-[#8A7562]"
            >
              ✿
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 right-3 text-xl text-[#6F8273]"
            >
              ❀
            </span>
            <SwappablePhoto
              slotKey={`${scene.id}:0`}
              src={p0}
              alt={scene.title}
              className="aspect-[4/5]"
              onRequestSwap={handleRequestSwap}
              onDropFile={handleSwapFile}
            />
            <EditableCaption
              value={cap}
              onChange={setCap}
              className="font-decorative italic text-lg text-center text-[#302C2A] mt-3"
            />
          </div>
        );

      case 'boarding-passport':
        return (
          <div
            className={`w-[min(440px,92vw)] bg-[#FAF6EA] rounded-2xl p-4 border border-[#D6CBB8] grid grid-cols-1 sm:grid-cols-[1.2fr_0.9fr] gap-3.5 ${scene.shadowClass}`}
          >
            <SwappablePhoto
              slotKey={`${scene.id}:0`}
              src={p0}
              alt={scene.title}
              className="aspect-[4/3] rounded-lg"
              onRequestSwap={handleRequestSwap}
              onDropFile={handleSwapFile}
            />
            <div className="border-t-2 sm:border-t-0 sm:border-l-2 border-dashed border-[#CBBFA8] pt-3 sm:pt-0 sm:pl-3.5 flex flex-col justify-between gap-3 font-mono text-[#302C2A]">
              <div>
                <div className="text-[10px] opacity-60">BOARDING PASS</div>
                <div className="text-base font-bold mt-0.5">MIL → KIX</div>
              </div>
              <div className="self-start border-2 border-[#8A4A42] text-[#8A4A42] rounded-full px-3 py-1.5 text-center text-[10px] font-bold -rotate-6">
                APPROVED
                <br />
                14 AUG
              </div>
              <EditableCaption
                value={cap}
                onChange={setCap}
                className="text-[11px] leading-snug"
              />
            </div>
          </div>
        );

      case 'comic-panel':
        return (
          <div
            className={`relative w-[min(340px,88vw)] bg-[#FFFDF6] border-4 border-[#241E1C] p-2.5 ${scene.shadowClass}`}
          >
            <div className="relative z-10 -mt-7 ml-auto mb-2 max-w-[230px] bg-white border-[3px] border-[#241E1C] rounded-2xl px-3 py-1.5 shadow-[4px_4px_0_#241E1C]">
              <EditableCaption
                value={cap}
                onChange={setCap}
                className="font-ui font-bold text-xs text-[#241E1C]"
              />
            </div>
            <SwappablePhoto
              slotKey={`${scene.id}:0`}
              src={p0}
              alt={scene.title}
              className="aspect-[4/3] border-2 border-[#241E1C]"
              onRequestSwap={handleRequestSwap}
              onDropFile={handleSwapFile}
            />
            <div className="bg-[#F7DF72] border-2 border-[#241E1C] px-2.5 py-1 mt-2 font-ui font-bold text-[11px] text-[#241E1C]">
              {scene.secondaryCaption || 'ISSUE #35 · GOLDEN HOUR EDITION'}
            </div>
          </div>
        );

      case 'movie-ticket':
        return (
          <div
            className={`w-[min(430px,92vw)] bg-[#F5E7CC] text-[#4A1F26] p-3.5 rounded-xl border-2 border-dashed border-[#7D333C] flex flex-col sm:flex-row gap-3.5 ${scene.shadowClass}`}
          >
            <div className="flex-1">
              <SwappablePhoto
                slotKey={`${scene.id}:0`}
                src={p0}
                alt={scene.title}
                className="aspect-[4/3] rounded"
                onRequestSwap={handleRequestSwap}
                onDropFile={handleSwapFile}
              />
            </div>
            <div className="border-t-2 sm:border-t-0 sm:border-l-2 border-dashed border-[#7D333C] pt-3 sm:pt-0 sm:pl-3.5 flex flex-col justify-between gap-2 font-mono sm:w-40">
              <span className="text-[10px] font-bold tracking-widest">
                ADMIT ONE
              </span>
              <EditableCaption
                value={cap}
                onChange={setCap}
                className="text-xs font-bold leading-snug"
              />
              <span className="text-[10px] opacity-80">
                {scene.secondaryCaption || 'ROW G · SEAT 12'}
              </span>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="relative">
      {/* Top Reel Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] z-50 bg-[#E4D7DD]/45 pointer-events-none"
      >
        <div
          className="h-full bg-gradient-to-r from-[#B87386] to-[#4E2D58] transition-[width] duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Hidden File Inputs for Single Slot & Batch Swap */}
      <input
        ref={singleFileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          const slot = activeSwapSlotRef.current;
          if (file && slot) {
            handleSwapFile(slot, file);
          }
        }}
      />
      <input
        ref={batchFileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleBatchUpload(e.target.files)}
      />

      {/* Opening Cutscene Title Slate */}
      <section className="relative px-5 pt-10 pb-12 sm:pt-14 sm:pb-16 text-center bg-[radial-gradient(circle_at_50%_20%,#FFFDFA_0%,#F3EAE8_100%)] border-b border-[#E4D7DD]">
        <div className="max-w-3xl mx-auto">
          <p className="font-decorative italic text-lg sm:text-xl text-[#68436E] mb-2">
            36 Distinct Pinterest-Inspired Frames · One Continuous Cutscene
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#2B1D30] text-balance leading-[1.08] mb-4">
            Every frame has its own mood, entrance, and texture.
          </h1>
          <p className="font-body text-sm sm:text-base text-[#6C586E] max-w-2xl mx-auto leading-relaxed mb-7">
            Scroll naturally or press Auto-Play to watch analog prints, scrapbook
            spreads, gallery frames, shaped cutouts, and digital eras unfold in
            sequence. Click any caption to edit, or drop your own photos onto
            any frame.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                setIsAutoPlaying((prev) => !prev);
                if (!isAutoPlaying && scrollProgress < 5) {
                  scrollToScene(0);
                }
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4E2D58] hover:bg-[#3B2044] text-[#FAF6F2] font-ui text-sm font-semibold shadow-sm cursor-pointer transition-colors"
            >
              {isAutoPlaying ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Pause Cutscene</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>Start Auto-Play Cutscene</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenDiscover}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFFDFA] hover:bg-[#FAF6F2] text-[#2B1D30] border border-[#E4D7DD] font-ui text-sm font-semibold cursor-pointer transition-colors"
            >
              <Sparkles className="w-4 h-4 text-[#4E2D58]" />
              <span>Explore 360+ Studio Frames</span>
            </button>

            <button
              type="button"
              onClick={() => batchFileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EAE0EF]/85 hover:bg-[#EAE0EF] text-[#2B1D30] border border-[#E4D7DD] font-ui text-xs font-semibold cursor-pointer transition-colors"
            >
              <ImagePlus className="w-3.5 h-3.5 text-[#4E2D58]" />
              <span>Swap Batch Photos</span>
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs font-ui text-[#6C586E]">
            <span>Analog · Scrapbook · Gallery · Shaped · Digital</span>
            <span aria-hidden="true">·</span>
            <a
              href="/cutscene-reel.html"
              download="cutscene-reel.html"
              className="inline-flex items-center gap-1 text-[#4E2D58] hover:underline font-medium"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Single-File HTML</span>
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="/cutscene-reel.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#4E2D58] hover:underline font-medium"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open Standalone HTML</span>
            </a>
            {hasCustomEdits && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={handleResetEdits}
                  className="inline-flex items-center gap-1 text-[#9E4257] hover:underline font-medium cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset Swaps</span>
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Compact Sticky Cutscene Director Controls */}
      <div className="sticky top-1.5 md:top-[74px] z-30 px-3 sm:px-6 py-2 pointer-events-none">
        <div className="relative max-w-[780px] mx-auto rounded-xl bg-[#FFFDFA]/92 backdrop-blur-xl border border-[#E4D7DD] shadow-[0_8px_24px_rgba(43,29,48,0.08)] px-3 py-1.5 flex items-center justify-between gap-2 pointer-events-auto">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsAutoPlaying((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#4E2D58] hover:bg-[#3B2044] text-[#FAF6F2] font-ui text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              {isAutoPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Auto-Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsAutoPlaying(false);
                scrollToScene(activeSceneIdx - 1);
              }}
              aria-label="Previous scene"
              className="p-1.5 rounded-lg bg-[#FAF6F2] hover:bg-[#F3EAE8] border border-[#E4D7DD] text-[#2B1D30] cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setJumpOpen((prev) => !prev)}
              className="px-2 py-1 rounded-lg hover:bg-[#FAF6F2] font-ui text-xs font-semibold tabular-nums text-[#2B1D30] cursor-pointer whitespace-nowrap"
              title="Jump to any of the 36 frames"
            >
              {String(activeSceneIdx + 1).padStart(2, '0')} /{' '}
              {CUTSCENE_REEL_SCENES.length}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsAutoPlaying(false);
                scrollToScene(activeSceneIdx + 1);
              }}
              aria-label="Next scene"
              className="p-1.5 rounded-lg bg-[#FAF6F2] hover:bg-[#F3EAE8] border border-[#E4D7DD] text-[#2B1D30] cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-hidden">
            <span className="hidden sm:inline font-decorative italic text-sm text-[#6C586E] truncate max-w-[200px]">
              {CUTSCENE_REEL_SCENES[activeSceneIdx]?.title}
            </span>
            <button
              type="button"
              onClick={() => setPaceIndex((i) => (i + 1) % PACE_OPTIONS.length)}
              className="px-2.5 py-1 rounded-lg bg-[#FAF6F2] hover:bg-[#F3EAE8] border border-[#E4D7DD] font-ui text-[11px] font-semibold text-[#2B1D30] whitespace-nowrap cursor-pointer"
            >
              {PACE_OPTIONS[paceIndex].label}
            </button>
          </div>

          {jumpOpen && (
            <div className="absolute left-0 right-0 top-full mt-2 p-2.5 rounded-xl bg-[#FFFDFA]/98 backdrop-blur-xl border border-[#E4D7DD] shadow-xl max-h-64 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-1.5 z-40">
              {CUTSCENE_REEL_SCENES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setJumpOpen(false);
                    setIsAutoPlaying(false);
                    scrollToScene(idx);
                  }}
                  className={`text-left px-2.5 py-1.5 rounded-lg font-ui text-[11px] truncate cursor-pointer transition-colors ${
                    idx === activeSceneIdx
                      ? 'bg-[#4E2D58] text-[#FAF6F2] font-semibold'
                      : 'hover:bg-[#F3EAE8] text-[#2B1D30]'
                  }`}
                >
                  <span className="tabular-nums opacity-70 mr-1.5">
                    {String(s.index).padStart(2, '0')}
                  </span>
                  {s.title}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 36 Cutscene Stages */}
      <div>
        {CUTSCENE_REEL_SCENES.map((scene, idx) => {
          const isDark = Boolean(scene.isDarkBg);
          return (
            <section
              key={scene.id}
              ref={(el) => {
                sceneSectionRefs.current[idx] = el;
              }}
              data-scene-idx={idx}
              className={`relative min-h-[82vh] py-20 sm:py-24 px-5 flex flex-col items-center justify-center overflow-hidden border-b border-black/5 ${
                scene.bgThemeClass
              } ${isDark ? 'text-[#F5F2EC]' : 'text-[#302C2A]'}`}
            >
              <AmbientParticles ambient={scene.ambient} isDark={isDark} />

              <header className="relative z-[4] text-center mb-7 max-w-lg">
                <p className="font-ui text-[11px] uppercase tracking-[0.16em] opacity-75 font-semibold tabular-nums">
                  Scene {String(scene.index).padStart(2, '0')} /{' '}
                  {CUTSCENE_REEL_SCENES.length} · {scene.categoryLabel}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold mt-1 mb-1 text-balance">
                  {scene.title}
                </h2>
                <p className="font-body text-xs sm:text-sm opacity-75">
                  {scene.subtitle}
                </p>
              </header>

              <div
                ref={(el) => {
                  parallaxRefs.current[idx] = el;
                }}
                className="relative z-[5] will-change-transform"
              >
                <div
                  ref={(el) => {
                    stageRefs.current[idx] = el;
                  }}
                  data-entrance={scene.entrance}
                  className="cs-frame-stage"
                  style={
                    {
                      '--cs-tilt': `${scene.tiltDeg}deg`,
                    } as React.CSSProperties
                  }
                >
                  {renderFrame(scene)}
                </div>
              </div>

              <footer className="relative z-[4] mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] font-ui opacity-75">
                {scene.metaTag && <span>{scene.metaTag}</span>}
                <span aria-hidden="true">·</span>
                <span>Click caption to edit or drop a photo</span>
                {onCustomizeInStudio && (
                  <>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() =>
                        onCustomizeInStudio(
                          scene.studioMatchHint,
                          persisted.photos[`${scene.id}:0`]
                        )
                      }
                      className={`inline-flex items-center gap-1 font-semibold underline-offset-2 hover:underline cursor-pointer ${
                        isDark ? 'text-[#F3C8D6]' : 'text-[#4E2D58]'
                      }`}
                    >
                      <Wand2 className="w-3 h-3" />
                      <span>Customize in Studio</span>
                    </button>
                  </>
                )}
              </footer>
            </section>
          );
        })}
      </div>
    </div>
  );
};
