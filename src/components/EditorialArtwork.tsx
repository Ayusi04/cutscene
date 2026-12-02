import React, { useState } from 'react';
import { Camera } from 'lucide-react';
import { StickerId } from '../types/cutscene';

interface EditorialPhotoProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  fallbackTitle?: string;
}

export const EditorialPhoto: React.FC<EditorialPhotoProps> = ({
  src,
  alt,
  className = '',
  style,
  fallbackTitle,
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#FAF4F0] via-[#EBC9CD]/40 to-[#E8D7C9]/55 text-[#261B1D] p-6 text-center ${className}`}
        style={style}
      >
        <Camera className="w-6 h-6 mb-2 text-[#572632]/65" strokeWidth={1.5} />
        <p className="font-display text-sm italic opacity-80">
          {fallbackTitle || alt}
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      style={style}
      loading="lazy"
    />
  );
};

export const StickerGraphic: React.FC<{ id: StickerId; className?: string }> = ({
  id,
  className = 'w-10 h-10',
}) => {
  switch (id) {
    case 'bow':
      return (
        <svg viewBox="0 0 64 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M32 24C22 10 8 10 8 20C8 29 22 28 32 24ZM32 24C42 10 56 10 56 20C56 29 42 28 32 24Z"
            fill="#EBC9CD"
            stroke="#572632"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M29 26L20 43M35 26L44 43"
            stroke="#572632"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="32" cy="24" r="4" fill="#FAF4F0" stroke="#572632" strokeWidth="1.5" />
        </svg>
      );
    case 'flower':
      return (
        <svg viewBox="0 0 56 56" fill="none" className={className} aria-hidden="true">
          <circle cx="28" cy="14" r="7" fill="#EBC9CD" stroke="#261B1D" strokeWidth="1.3" />
          <circle cx="40" cy="24" r="7" fill="#E8D7C9" stroke="#261B1D" strokeWidth="1.3" />
          <circle cx="35" cy="38" r="7" fill="#EBC9CD" stroke="#261B1D" strokeWidth="1.3" />
          <circle cx="21" cy="38" r="7" fill="#E8D7C9" stroke="#261B1D" strokeWidth="1.3" />
          <circle cx="16" cy="24" r="7" fill="#EBC9CD" stroke="#261B1D" strokeWidth="1.3" />
          <circle cx="28" cy="27" r="5" fill="#C58D98" stroke="#261B1D" strokeWidth="1.3" />
        </svg>
      );
    case 'stamp':
      return (
        <svg viewBox="0 0 64 52" fill="none" className={className} aria-hidden="true">
          <rect
            x="4"
            y="4"
            width="56"
            height="44"
            rx="2"
            fill="#FAF4F0"
            stroke="#572632"
            strokeWidth="1.4"
            strokeDasharray="3 2"
          />
          <rect x="9" y="9" width="46" height="34" fill="#E8D7C9" fillOpacity="0.55" />
          <path
            d="M14 33C20 26 26 26 32 33C38 24 44 24 50 31"
            stroke="#572632"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <circle cx="43" cy="18" r="3.5" fill="#EBC9CD" stroke="#572632" strokeWidth="1.1" />
        </svg>
      );
    case 'film-date':
      return (
        <span className="inline-block font-mono text-[11px] tracking-widest text-[#E8D7C9] bg-[#261B1D]/85 px-2 py-0.5 rounded">
          ’26 12 01
        </span>
      );
    case 'wax-seal':
      return (
        <svg viewBox="0 0 56 56" fill="none" className={className} aria-hidden="true">
          <path
            d="M28 6C35 5 44 10 47 18C50 25 48 36 42 42C36 48 25 50 18 46C10 42 6 33 8 24C10 15 19 7 28 6Z"
            fill="#C58D98"
            stroke="#572632"
            strokeWidth="1.4"
          />
          <circle cx="28" cy="28" r="11" stroke="#FAF4F0" strokeWidth="1.2" />
          <path d="M28 21V35M23 28H33" stroke="#FAF4F0" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'starlight':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 4L27.5 20.5L44 24L27.5 27.5L24 44L20.5 27.5L4 24L20.5 20.5L24 4Z"
            fill="#E8D7C9"
            stroke="#572632"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
};
