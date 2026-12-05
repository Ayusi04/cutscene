import React from 'react';
import { Camera, Pause, SkipBack, SkipForward } from 'lucide-react';
import {
  DiscoverFrameTemplate,
  FrameBackgroundPattern,
  FrameSlotShape,
} from '../types/cutscene';
import { StickerGraphic } from './EditorialArtwork';

interface FrameTemplateBlueprintProps {
  template: DiscoverFrameTemplate;
  compact?: boolean;
  showSlotHints?: boolean;
  overrideFirstPhoto?: string;
}

const TORN_POLYGON =
  'polygon(1% 2%, 9% 0%, 17% 2%, 26% 0%, 35% 2%, 44% 0%, 53% 2%, 62% 0%, 71% 2%, 80% 0%, 89% 2%, 98% 0%, 100% 9%, 98% 18%, 100% 27%, 98% 36%, 100% 45%, 98% 54%, 100% 63%, 98% 72%, 100% 81%, 98% 90%, 100% 98%, 91% 100%, 82% 98%, 73% 100%, 64% 98%, 55% 100%, 46% 98%, 37% 100%, 28% 98%, 19% 100%, 10% 98%, 1% 100%, 0% 91%, 2% 82%, 0% 73%, 2% 64%, 0% 55%, 2% 46%, 0% 37%, 2% 28%, 0% 19%, 2% 10%)';

const HEART_POLYGON =
  'polygon(50% 93%, 34% 81%, 20% 68%, 10% 54%, 4% 40%, 3% 27%, 8% 15%, 18% 8%, 30% 7%, 41% 12%, 50% 22%, 59% 12%, 70% 7%, 82% 8%, 92% 15%, 97% 27%, 96% 40%, 90% 54%, 80% 68%, 66% 81%)';

export function getPatternStyle(
  pattern: FrameBackgroundPattern,
  baseColor: string
): React.CSSProperties {
  switch (pattern) {
    case 'gingham-rose':
      return {
        backgroundColor: baseColor,
        backgroundImage:
          'linear-gradient(90deg, rgba(235,201,205,0.42) 50%, transparent 50%), linear-gradient(rgba(235,201,205,0.42) 50%, transparent 50%)',
        backgroundSize: '20px 20px',
      };
    case 'gingham-sage':
      return {
        backgroundColor: baseColor,
        backgroundImage:
          'linear-gradient(90deg, rgba(201,213,194,0.45) 50%, transparent 50%), linear-gradient(rgba(201,213,194,0.45) 50%, transparent 50%)',
        backgroundSize: '20px 20px',
      };
    case 'gingham-lavender':
      return {
        backgroundColor: baseColor,
        backgroundImage:
          'linear-gradient(90deg, rgba(212,202,235,0.46) 50%, transparent 50%), linear-gradient(rgba(212,202,235,0.46) 50%, transparent 50%)',
        backgroundSize: '20px 20px',
      };
    case 'gingham-butter':
      return {
        backgroundColor: baseColor,
        backgroundImage:
          'linear-gradient(90deg, rgba(242,226,175,0.5) 50%, transparent 50%), linear-gradient(rgba(242,226,175,0.5) 50%, transparent 50%)',
        backgroundSize: '20px 20px',
      };
    case 'checker-y2k':
      return {
        backgroundColor: baseColor,
        backgroundImage:
          'linear-gradient(45deg, rgba(255,255,255,0.28) 25%, transparent 25%), linear-gradient(-45deg, rgba(255,255,255,0.28) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(255,255,255,0.28) 75%), linear-gradient(-45deg, transparent 75%, rgba(255,255,255,0.28) 75%)',
        backgroundSize: '22px 22px',
        backgroundPosition: '0 0, 0 11px, 11px -11px, -11px 0',
      };
    case 'kraft':
      return {
        backgroundColor: baseColor || '#E8D7C9',
        backgroundImage:
          'radial-gradient(rgba(38,27,29,0.06) 1px, transparent 0), radial-gradient(rgba(139,115,91,0.07) 1px, transparent 0)',
        backgroundSize: '14px 14px',
        backgroundPosition: '0 0, 7px 7px',
      };
    case 'floral-wash':
      return {
        backgroundColor: baseColor,
        backgroundImage:
          'radial-gradient(circle at 20% 20%, rgba(235,201,205,0.44), transparent 45%), radial-gradient(circle at 80% 80%, rgba(215,222,202,0.44), transparent 45%)',
      };
    case 'paper-grain':
      return {
        backgroundColor: baseColor,
        backgroundImage:
          'radial-gradient(rgba(38,27,29,0.045) 1px, transparent 0)',
        backgroundSize: '10px 10px',
      };
    case 'linen-warm':
      return {
        backgroundColor: baseColor,
        backgroundImage:
          'linear-gradient(0deg, rgba(38,27,29,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(38,27,29,0.025) 1px, transparent 1px)',
        backgroundSize: '8px 8px',
      };
    case 'grid-notebook':
      return {
        backgroundColor: baseColor,
        backgroundImage:
          'linear-gradient(to right, rgba(87,38,50,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(87,38,50,0.07) 1px, transparent 1px)',
        backgroundSize: '18px 18px',
      };
    case 'lined-diary':
      return {
        backgroundColor: baseColor,
        backgroundImage:
          'linear-gradient(to bottom, transparent 92%, rgba(87,38,50,0.12) 93%), linear-gradient(to right, transparent 13%, rgba(197,141,152,0.28) 13%, rgba(197,141,152,0.28) 13.8%, transparent 14%)',
        backgroundSize: '100% 20px, 100% 100%',
      };
    case 'newsprint':
      return {
        backgroundColor: baseColor || '#F3EFE6',
        backgroundImage:
          'radial-gradient(rgba(38,27,29,0.055) 1px, transparent 0), linear-gradient(to bottom, rgba(38,27,29,0.025) 1px, transparent 1px)',
        backgroundSize: '8px 8px, 100% 14px',
      };
    case 'marigold-festive':
      return {
        backgroundColor: baseColor || '#FAF0E1',
        backgroundImage:
          'radial-gradient(circle at 12% 12%, rgba(217,139,38,0.2) 0%, transparent 24%), radial-gradient(circle at 88% 88%, rgba(158,71,32,0.16) 0%, transparent 28%), radial-gradient(rgba(158,71,32,0.08) 1px, transparent 0)',
        backgroundSize: '100% 100%, 100% 100%, 14px 14px',
      };
    case 'monochrome-grain':
      return {
        backgroundColor: baseColor || '#181416',
        backgroundImage:
          'radial-gradient(rgba(255,255,255,0.06) 1px, transparent 0), radial-gradient(rgba(255,255,255,0.04) 1px, transparent 0)',
        backgroundSize: '12px 12px',
        backgroundPosition: '0 0, 6px 6px',
      };
    case 'sunset-gradient':
      return {
        backgroundColor: baseColor,
        backgroundImage:
          'linear-gradient(155deg, rgba(242,230,185,0.72) 0%, rgba(235,201,205,0.58) 52%, rgba(197,141,152,0.42) 100%)',
      };
    case 'film-dark':
      return {
        backgroundColor: baseColor && baseColor.startsWith('#1') ? baseColor : '#261B1D',
      };
    default:
      return {
        backgroundColor: baseColor,
      };
  }
}

function getSlotShapeStyle(shape?: FrameSlotShape): React.CSSProperties {
  switch (shape) {
    case 'arch':
      return {
        borderTopLeftRadius: '50% 42%',
        borderTopRightRadius: '50% 42%',
        borderBottomLeftRadius: '4px',
        borderBottomRightRadius: '4px',
      };
    case 'circle':
      return { borderRadius: '9999px' };
    case 'oval':
      return { borderRadius: '50%' };
    case 'heart':
      return { clipPath: HEART_POLYGON };
    case 'rounded':
      return { borderRadius: '12px' };
    case 'torn':
      return { clipPath: TORN_POLYGON };
    default:
      return { borderRadius: '2px' };
  }
}

export const FrameTemplateBlueprint: React.FC<FrameTemplateBlueprintProps> = ({
  template,
  compact = false,
  showSlotHints = true,
  overrideFirstPhoto,
}) => {
  const {
    background,
    slots,
    decorations,
    textPlaceholders,
    canvasDimensions,
    cameraEffect,
    overlayStyle,
    musicMeta,
  } = template;

  const isFilm =
    template.layoutType === 'film-strip' || background.pattern === 'film-dark';
  const isDark =
    background.pattern === 'film-dark' ||
    background.pattern === 'monochrome-grain' ||
    background.color.toLowerCase().startsWith('#1') ||
    background.color.toLowerCase().startsWith('#2') ||
    background.color.toLowerCase().startsWith('#3') ||
    background.color.toLowerCase().startsWith('#57');

  const fontClass = (family: 'display' | 'decorative' | 'body' | 'ui') => {
    if (family === 'display') return 'font-display font-semibold tracking-tight';
    if (family === 'decorative') return 'font-decorative italic';
    if (family === 'ui') return 'font-ui font-semibold tracking-[0.14em]';
    return 'font-body';
  };

  return (
    <div
      className={`relative w-full overflow-hidden select-none ${canvasDimensions.aspectClass}`}
      style={{
        ...getPatternStyle(background.pattern, background.color),
        border: `${Math.max(1, background.borderWidth)}px solid ${background.borderColor}`,
      }}
    >
      {/* Film sprocket holes for film templates */}
      {isFilm && (
        <>
          <div className="absolute inset-y-2 left-1.5 flex flex-col justify-between pointer-events-none z-10">
            {Array.from({ length: compact ? 7 : 10 }).map((_, i) => (
              <span
                key={i}
                className="w-1.5 h-2.5 rounded-[1px] bg-[#FAF4F0]/35"
              />
            ))}
          </div>
          <div className="absolute inset-y-2 right-1.5 flex flex-col justify-between pointer-events-none z-10">
            {Array.from({ length: compact ? 7 : 10 }).map((_, i) => (
              <span
                key={i}
                className="w-1.5 h-2.5 rounded-[1px] bg-[#FAF4F0]/35"
              />
            ))}
          </div>
        </>
      )}

      {/* Floral / Festive inner hairline border */}
      {overlayStyle === 'floral-border' && (
        <div
          aria-hidden="true"
          className="absolute inset-2.5 border rounded-lg pointer-events-none z-10 opacity-55"
          style={{ borderColor: background.borderColor }}
        />
      )}

      {/* Editorial magazine hairline rules & subtle bottom corner barcode */}
      {overlayStyle === 'editorial-stripe' && (
        <div aria-hidden="true" className="pointer-events-none">
          <div
            className="absolute inset-x-4 top-[13.5%] h-[1px] opacity-35 z-10"
            style={{ backgroundColor: background.borderColor }}
          />
          <div
            className="absolute inset-x-4 bottom-[12%] h-[1px] opacity-35 z-10"
            style={{ backgroundColor: background.borderColor }}
          />
          <div className="absolute bottom-2.5 right-3.5 flex items-end gap-[1.5px] opacity-45 z-10">
            {[10, 6, 12, 8, 12, 5, 10, 8].map((h, i) => (
              <span
                key={i}
                style={{ height: `${h}px`, backgroundColor: background.borderColor }}
                className="w-[1.5px] inline-block"
              />
            ))}
          </div>
        </div>
      )}

      {/* Broadsheet Newspaper Double Rules */}
      {overlayStyle === 'newspaper' && (
        <div aria-hidden="true" className="pointer-events-none">
          <div
            className="absolute inset-x-4 top-[13.5%] border-t-2 border-b h-1 opacity-60 z-10"
            style={{ borderColor: background.borderColor }}
          />
          <div
            className="absolute inset-x-4 top-[19.5%] h-[1px] opacity-35 z-10"
            style={{ backgroundColor: background.borderColor }}
          />
          <div
            className="absolute inset-x-4 bottom-[10%] h-[1px] opacity-35 z-10"
            style={{ backgroundColor: background.borderColor }}
          />
        </div>
      )}

      {/* Retro OS Desktop Window Bar */}
      {overlayStyle === 'retro-window' && (
        <div
          aria-hidden="true"
          className="absolute inset-x-2 top-2 h-[9.5%] rounded-t-md border-b flex items-center justify-between px-2.5 pointer-events-none z-10"
          style={{
            backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(38,27,29,0.07)',
            borderColor: background.borderColor,
          }}
        >
          <span
            className="w-2 h-2 rounded-full opacity-55"
            style={{ backgroundColor: background.borderColor }}
          />
          <div className="flex items-center gap-1">
            {['_', '□', '×'].map((glyph, i) => (
              <span
                key={i}
                className="w-3.5 h-3.5 text-[8px] font-mono leading-none flex items-center justify-center border rounded-[2px] opacity-70"
                style={{ borderColor: background.borderColor, color: isDark ? '#FAF4F0' : '#261B1D' }}
              >
                {glyph}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Vintage CRT Television Dials & Grille */}
      {overlayStyle === 'vintage-tv' && (
        <div
          aria-hidden="true"
          className="absolute right-[5%] top-[14%] bottom-[20%] w-[18%] flex flex-col items-center justify-between py-2 pointer-events-none z-10"
        >
          <div className="flex flex-col gap-2 items-center">
            <span className="w-6 h-6 rounded-full border-2 border-[#E8D7C9]/65 bg-[#261B1D]" />
            <span className="w-5 h-5 rounded-full border-2 border-[#E8D7C9]/55 bg-[#261B1D]" />
          </div>
          <div className="w-full space-y-1 px-1 opacity-45">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-[2px] w-full bg-[#E8D7C9] rounded-full" />
            ))}
          </div>
        </div>
      )}

      {/* Boarding Pass Perforation & Stub */}
      {overlayStyle === 'boarding-pass' && (
        <div aria-hidden="true" className="pointer-events-none">
          <div
            className="absolute top-3 bottom-3 left-[67%] border-l border-dashed opacity-50 z-10"
            style={{ borderColor: background.borderColor }}
          />
          <div className="absolute bottom-3 right-4 flex items-end gap-[2px] opacity-55 z-10">
            {[12, 8, 14, 7, 13, 9, 14, 6, 11].map((h, i) => (
              <span
                key={i}
                style={{ height: `${h}px`, backgroundColor: background.borderColor }}
                className="w-[1.5px] inline-block"
              />
            ))}
          </div>
        </div>
      )}

      {/* Love Letter Envelope Diagonal Creases */}
      {overlayStyle === 'love-letter' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none z-10 opacity-35"
        >
          <path
            d="M 4 70 L 50 56 L 96 70"
            fill="none"
            stroke={background.borderColor}
            strokeWidth="0.6"
            strokeDasharray="2 1.5"
          />
        </svg>
      )}

      {/* Photo Slots */}
      {slots.map((slot, idx) => {
        const imgSrc =
          idx === 0 && overrideFirstPhoto ? overrideFirstPhoto : slot.sampleImage;
        const shapeCss = getSlotShapeStyle(slot.shape);

        return (
          <div
            key={slot.id}
            className="absolute bg-[#FFFFFF] p-[3px] shadow-[0_3px_12px_rgba(38,27,29,0.12)] overflow-hidden"
            style={{
              left: `${slot.x * 100}%`,
              top: `${slot.y * 100}%`,
              width: `${slot.width * 100}%`,
              height: `${slot.height * 100}%`,
              transform: slot.rotation ? `rotate(${slot.rotation}deg)` : undefined,
              ...shapeCss,
            }}
          >
            <div
              className="w-full h-full relative overflow-hidden bg-[#FAF4F0]"
              style={shapeCss}
            >
              {imgSrc && (
                <img
                  src={imgSrc}
                  alt={slot.label}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              )}

              {/* Subtle vinyl spindle dot if circle vinyl frame */}
              {slot.shape === 'circle' && template.layoutType === 'music-card' && (
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#FAF4F0] border-2 border-[#572632]/70 shadow-xs pointer-events-none"
                />
              )}

              {showSlotHints && (
                <div className="absolute inset-0 border border-dashed border-[#FAF4F0]/80 bg-[#261B1D]/12 flex flex-col items-center justify-center p-1 text-center">
                  <div className="px-2 py-0.5 rounded bg-[#FAF4F0]/90 text-[#261B1D] inline-flex items-center gap-1 shadow-xs">
                    <Camera className="w-2.5 h-2.5 text-[#572632]" />
                    <span className="font-ui text-[9px] font-semibold whitespace-nowrap">
                      {compact ? `Photo ${idx + 1}` : slot.label}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Full-bleed bottom contrast scrim */}
      {overlayStyle === 'full-bleed' && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[36%] bg-gradient-to-t from-[#161113]/85 via-[#161113]/35 to-transparent pointer-events-none z-10"
        />
      )}

      {/* Film Poster bottom credit hairline */}
      {overlayStyle === 'film-poster' && (
        <div
          aria-hidden="true"
          className="absolute inset-x-5 bottom-[18.5%] h-[1px] opacity-40 pointer-events-none z-10"
          style={{ backgroundColor: background.borderColor }}
        />
      )}

      {/* Camera Viewfinder / Camcorder / CRT / Film Light-Leak Effects */}
      {cameraEffect === 'film-leak' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-10"
          style={{
            background:
              'radial-gradient(circle at 8% 16%, rgba(235, 168, 120, 0.24) 0%, transparent 44%), radial-gradient(circle at 92% 84%, rgba(235, 201, 205, 0.18) 0%, transparent 40%)',
          }}
        />
      )}

      {cameraEffect === 'crt-scanlines' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-20 opacity-30"
          style={{
            backgroundImage:
              'repeating-linear-gradient(to bottom, rgba(255,255,255,0.14) 0px, rgba(255,255,255,0.14) 1px, transparent 1px, transparent 4px)',
          }}
        />
      )}

      {(cameraEffect === 'viewfinder' || cameraEffect === 'camcorder') && (
        <div aria-hidden="true" className="absolute inset-3 pointer-events-none z-20">
          <span className="absolute top-0 left-0 w-3.5 h-3.5 border-t-2 border-l-2 border-[#FAF4F0]/80" />
          <span className="absolute top-0 right-0 w-3.5 h-3.5 border-t-2 border-r-2 border-[#FAF4F0]/80" />
          <span className="absolute bottom-7 left-0 w-3.5 h-3.5 border-b-2 border-l-2 border-[#FAF4F0]/80" />
          <span className="absolute bottom-7 right-0 w-3.5 h-3.5 border-b-2 border-r-2 border-[#FAF4F0]/80" />

          {cameraEffect === 'camcorder' && (
            <div className="absolute top-1.5 left-2.5 right-2.5 flex items-center justify-between font-mono text-[8px] text-[#FAF4F0] drop-shadow">
              <span className="inline-flex items-center gap-1 bg-[#261B1D]/65 px-1.5 py-0.5 rounded">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C85A67]" />
                REC
              </span>
              <span className="bg-[#261B1D]/65 px-1.5 py-0.5 rounded">SP 00:18</span>
            </div>
          )}
        </div>
      )}

      {/* Translucent Frosted Caption Glass Card */}
      {overlayStyle === 'frosted-caption' && (
        <div
          aria-hidden="true"
          className={`absolute inset-x-3.5 bottom-3 h-[17%] rounded-xl backdrop-blur-md border pointer-events-none z-10 ${
            isDark
              ? 'bg-[#261B1D]/65 border-[#FAF4F0]/20'
              : 'bg-[#FFFFFF]/72 border-[#FFFFFF]/85 shadow-[0_6px_18px_rgba(38,27,29,0.06)]'
          }`}
        />
      )}

      {/* Music Player Overlay Scrubber */}
      {overlayStyle === 'music-player' && (
        <div
          aria-hidden="true"
          className="absolute inset-x-[12%] bottom-[5%] pointer-events-none z-20 flex flex-col gap-1"
        >
          <div className="flex items-center justify-between text-[8px] font-mono opacity-65" style={{ color: isDark ? '#FAF4F0' : '#261B1D' }}>
            <span>{musicMeta?.timestamp || '01:24'}</span>
            <span>03:18</span>
          </div>
          <div className="h-[2.5px] w-full rounded-full bg-[#C58D98]/35 relative overflow-hidden">
            <div className="h-full w-[44%] rounded-full bg-[#572632]" />
          </div>
          <div className="flex items-center justify-center gap-3 pt-0.5 opacity-75" style={{ color: isDark ? '#FAF4F0' : '#572632' }}>
            <SkipBack className="w-2.5 h-2.5" />
            <span className="w-4 h-4 rounded-full bg-[#572632] text-[#FAF4F0] flex items-center justify-center">
              <Pause className="w-2 h-2" />
            </span>
            <SkipForward className="w-2.5 h-2.5" />
          </div>
        </div>
      )}

      {/* Decorative Stickers & Tape */}
      {decorations.map((dec, idx) => {
        if (dec.type === 'tape') {
          return (
            <div
              key={idx}
              className="absolute w-10 h-3.5 bg-[#E8D7C9]/85 border border-[#261B1D]/15 pointer-events-none z-20"
              style={{
                left: `${dec.x * 100}%`,
                top: `${dec.y * 100}%`,
                transform: `translate(-50%, -50%) rotate(${dec.rotation || 0}deg)`,
              }}
            />
          );
        }
        if (dec.type === 'sparkles' || dec.type === 'floral-corner') {
          return (
            <div
              key={idx}
              className="absolute pointer-events-none z-20"
              style={{
                left: `${dec.x * 100}%`,
                top: `${dec.y * 100}%`,
                transform: `translate(-50%, -50%) rotate(${dec.rotation || 0}deg) scale(${compact ? 0.72 : dec.scale || 1})`,
              }}
            >
              <StickerGraphic
                id={dec.type === 'sparkles' ? 'starlight' : 'flower'}
                className="w-8 h-8"
              />
            </div>
          );
        }
        return (
          <div
            key={idx}
            className="absolute pointer-events-none z-20"
            style={{
              left: `${dec.x * 100}%`,
              top: `${dec.y * 100}%`,
              transform: `translate(-50%, -50%) rotate(${dec.rotation || 0}deg) scale(${compact ? 0.72 : dec.scale || 1})`,
            }}
          >
            <StickerGraphic id={dec.type} className="w-8 h-8" />
          </div>
        );
      })}

      {/* Typography Placeholders */}
      {textPlaceholders.map((tp) => {
        const scaledSize = compact
          ? Math.max(9, Math.round(tp.fontSize * 0.32))
          : Math.max(11, Math.round(tp.fontSize * 0.46));
        return (
          <div
            key={tp.id}
            className={`absolute pointer-events-none z-20 px-2 w-[90%] truncate ${fontClass(tp.fontFamily)}`}
            style={{
              left: `${tp.x * 100}%`,
              top: `${tp.y * 100}%`,
              transform: `translate(-50%, -50%) ${tp.rotation ? `rotate(${tp.rotation}deg)` : ''}`,
              fontSize: `${scaledSize}px`,
              color: tp.color,
              textAlign: tp.align || 'center',
            }}
          >
            {tp.text}
          </div>
        );
      })}
    </div>
  );
};
