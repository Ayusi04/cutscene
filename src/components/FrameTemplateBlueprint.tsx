import React from 'react';
import { Camera } from 'lucide-react';
import { DiscoverFrameTemplate, FrameBackgroundPattern } from '../types/cutscene';
import { StickerGraphic } from './EditorialArtwork';

interface FrameTemplateBlueprintProps {
  template: DiscoverFrameTemplate;
  compact?: boolean;
  showSlotHints?: boolean;
}

export function getPatternStyle(
  pattern: FrameBackgroundPattern,
  baseColor: string
): React.CSSProperties {
  switch (pattern) {
    case 'gingham-rose':
      return {
        backgroundColor: baseColor,
        backgroundImage:
          'linear-gradient(90deg, rgba(232,201,204,0.38) 50%, transparent 50%), linear-gradient(rgba(232,201,204,0.38) 50%, transparent 50%)',
        backgroundSize: '20px 20px',
      };
    case 'gingham-sage':
      return {
        backgroundColor: '#FAF7F0',
        backgroundImage:
          'linear-gradient(90deg, rgba(201,213,194,0.45) 50%, transparent 50%), linear-gradient(rgba(201,213,194,0.45) 50%, transparent 50%)',
        backgroundSize: '20px 20px',
      };
    case 'checker-y2k':
      return {
        backgroundColor: baseColor,
        backgroundImage:
          'linear-gradient(45deg, rgba(255,255,255,0.4) 25%, transparent 25%), linear-gradient(-45deg, rgba(255,255,255,0.4) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(255,255,255,0.4) 75%), linear-gradient(-45deg, transparent 75%, rgba(255,255,255,0.4) 75%)',
        backgroundSize: '22px 22px',
        backgroundPosition: '0 0, 0 11px, 11px -11px, -11px 0',
      };
    case 'kraft':
      return {
        backgroundColor: '#EAE0D0',
        backgroundImage:
          'radial-gradient(rgba(53,44,42,0.06) 1px, transparent 0), radial-gradient(rgba(139,115,91,0.06) 1px, transparent 0)',
        backgroundSize: '14px 14px',
        backgroundPosition: '0 0, 7px 7px',
      };
    case 'floral-wash':
      return {
        backgroundColor: baseColor,
        backgroundImage:
          'radial-gradient(circle at 20% 20%, rgba(232,201,204,0.45), transparent 45%), radial-gradient(circle at 80% 80%, rgba(220,213,238,0.45), transparent 45%)',
      };
    case 'paper-grain':
      return {
        backgroundColor: baseColor,
        backgroundImage:
          'radial-gradient(rgba(53,44,42,0.04) 1px, transparent 0)',
        backgroundSize: '10px 10px',
      };
    case 'film-dark':
      return {
        backgroundColor: '#352C2A',
      };
    default:
      return {
        backgroundColor: baseColor,
      };
  }
}

export const FrameTemplateBlueprint: React.FC<FrameTemplateBlueprintProps> = ({
  template,
  compact = false,
  showSlotHints = true,
}) => {
  const { background, slots, decorations, textPlaceholders, canvasDimensions } = template;
  const isFilm = template.layoutType === 'film-strip' || background.pattern === 'film-dark';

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
                className="w-1.5 h-2.5 rounded-[1px] bg-[#FAF7F0]/35"
              />
            ))}
          </div>
          <div className="absolute inset-y-2 right-1.5 flex flex-col justify-between pointer-events-none z-10">
            {Array.from({ length: compact ? 7 : 10 }).map((_, i) => (
              <span
                key={i}
                className="w-1.5 h-2.5 rounded-[1px] bg-[#FAF7F0]/35"
              />
            ))}
          </div>
        </>
      )}

      {/* Photo Slots */}
      {slots.map((slot, idx) => (
        <div
          key={slot.id}
          className="absolute bg-[#FFFFFF] p-[3px] shadow-[0_3px_12px_rgba(53,44,42,0.12)] overflow-hidden"
          style={{
            left: `${slot.x * 100}%`,
            top: `${slot.y * 100}%`,
            width: `${slot.width * 100}%`,
            height: `${slot.height * 100}%`,
            transform: slot.rotation ? `rotate(${slot.rotation}deg)` : undefined,
          }}
        >
          <div className="w-full h-full relative overflow-hidden bg-[#FAF7F0]">
            {slot.sampleImage && (
              <img
                src={slot.sampleImage}
                alt={slot.label}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-88"
                loading="lazy"
              />
            )}
            {showSlotHints && (
              <div className="absolute inset-0 border border-dashed border-[#FAF7F0]/80 bg-[#352C2A]/12 flex flex-col items-center justify-center p-1 text-center">
                <div className="px-2 py-0.5 rounded bg-[#FAF7F0]/90 text-[#352C2A] inline-flex items-center gap-1 shadow-xs">
                  <Camera className="w-2.5 h-2.5" />
                  <span className="font-ui text-[9px] font-semibold whitespace-nowrap">
                    {compact ? `Photo ${idx + 1}` : slot.label}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      ))}

      {/* Decorative Stickers & Tape */}
      {decorations.map((dec, idx) => {
        if (dec.type === 'tape') {
          return (
            <div
              key={idx}
              className="absolute w-10 h-3.5 bg-[#F2E6B9]/85 border border-[#352C2A]/15 pointer-events-none z-20"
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
            <StickerGraphic id={dec.type} className="w-9 h-9" />
          </div>
        );
      })}

      {/* Typography Placeholders */}
      {textPlaceholders.map((tp) => {
        const scaledSize = compact
          ? Math.max(9, Math.round(tp.fontSize * 0.34))
          : Math.max(11, Math.round(tp.fontSize * 0.48));
        return (
          <div
            key={tp.id}
            className={`absolute pointer-events-none z-20 px-2 w-[90%] truncate ${fontClass(tp.fontFamily)}`}
            style={{
              left: `${tp.x * 100}%`,
              top: `${tp.y * 100}%`,
              transform: 'translate(-50%, -50%)',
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
