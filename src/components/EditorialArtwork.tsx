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
  const [isLoaded, setIsLoaded] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#FAF6F2] via-[#EAE0EF]/50 to-[#E4D7DD]/65 text-[#2B1D30] p-6 text-center ${className}`}
        style={style}
      >
        <Camera className="w-6 h-6 mb-2 text-[#4E2D58]/70" strokeWidth={1.5} />
        <p className="font-display text-sm italic opacity-80">
          {fallbackTitle || alt}
        </p>
      </div>
    );
  }

  return (
    <span className="relative block w-full h-full overflow-hidden">
      {!isLoaded && (
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#F3EAE8] via-[#FFFDFA] to-[#F3EAE8] animate-pulse"
        />
      )}
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
        className={`${className} transition-opacity duration-500 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
        style={style}
        loading="lazy"
        decoding="async"
      />
    </span>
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
        <span className="inline-block font-mono text-[10px] tracking-widest text-[#E8D7C9] bg-[#261B1D]/85 px-2 py-0.5 rounded">
          ’98 08 14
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
    case 'tape-pink':
      return (
        <svg viewBox="0 0 72 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 3L68 2L65 21L2 20L4 3Z"
            fill="#EBC9CD"
            fillOpacity="0.82"
            stroke="#C58D98"
            strokeWidth="1"
          />
          <path d="M12 7H60M10 13H58" stroke="#FAF4F0" strokeOpacity="0.5" strokeWidth="1" />
        </svg>
      );
    case 'music-note':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M19 34V12L38 8V30"
            stroke="#572632"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="14.5" cy="35.5" r="4.5" fill="#EBC9CD" stroke="#572632" strokeWidth="1.6" />
          <circle cx="33.5" cy="31.5" r="4.5" fill="#EBC9CD" stroke="#572632" strokeWidth="1.6" />
        </svg>
      );
    case 'shell':
      return (
        <svg viewBox="0 0 56 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M28 10C15 10 7 20 11 32L20 39H36L45 32C49 20 41 10 28 10Z"
            fill="#FAF4F0"
            stroke="#572632"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M28 10V39M20 13L24 39M36 13L32 39" stroke="#C58D98" strokeWidth="1.3" />
        </svg>
      );
    case 'coffee-cup':
      return (
        <svg viewBox="0 0 56 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 18H38V28C38 34 33 38 25 38C17 38 12 34 12 28V18Z"
            fill="#FAF4F0"
            stroke="#572632"
            strokeWidth="1.5"
          />
          <path
            d="M38 20H43C45.5 20 47 22 47 24.5C47 27 45.5 29 43 29H38"
            stroke="#572632"
            strokeWidth="1.5"
          />
          <path d="M9 41H41" stroke="#572632" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M21 9C20 12 22 13 21 15M29 9C28 12 30 13 29 15" stroke="#C58D98" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'heart-doodle':
      return (
        <svg viewBox="0 0 48 44" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 39C24 39 7 28 7 16.5C7 11.5 11 8 15.5 8C19 8 22 10 24 13C26 10 29 8 32.5 8C37 8 41 11.5 41 16.5C41 28 24 39 24 39Z"
            fill="#EBC9CD"
            stroke="#572632"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'butterfly':
      return (
        <svg viewBox="0 0 56 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M28 22C21 10 8 9 9 19C10 26 20 27 28 24C21 28 14 34 18 39C22 43 27 36 28 29C29 36 34 43 38 39C42 34 35 28 28 24C36 27 46 26 47 19C48 9 35 10 28 22Z"
            fill="#EBC9CD"
            stroke="#572632"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M28 16V35" stroke="#572632" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
  }
};
