import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ChevronDown,
  ChevronUp,
  Disc3,
  ExternalLink,
  Loader2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BackgroundTrack, MusicPreferences } from '../types/cutscene';
import { fetchBackgroundTracks } from '../services/sceneApi';
import { storageService } from '../services/storage';

const FADE_IN_MS = 380;
const FADE_OUT_MS = 260;

export const BackgroundMusicPlayer: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRafRef = useRef<number | null>(null);
  const shouldAutoPlayOnTrackLoadRef = useRef<boolean>(false);

  const [tracks, setTracks] = useState<BackgroundTrack[]>([]);
  const [loadingTracks, setLoadingTracks] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [prefs, setPrefs] = useState<MusicPreferences>(() =>
    storageService.getMusicPreferences()
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(false);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);

  // Load curated authorized preview playlist once on mount
  const loadPlaylist = useCallback(async () => {
    setLoadingTracks(true);
    setLoadError(null);
    try {
      const list = await fetchBackgroundTracks();
      setTracks(list);
      if (list.length > 0 && !list.some((t) => t.id === prefs.selectedTrackId)) {
        const nextPrefs = { ...prefs, selectedTrackId: list[0].id };
        setPrefs(nextPrefs);
        storageService.saveMusicPreferences(nextPrefs);
      }
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Unable to load music previews.'
      );
    } finally {
      setLoadingTracks(false);
    }
  }, [prefs]);

  useEffect(() => {
    loadPlaylist();
    // Only run on mount so preference updates never re-trigger API calls
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentIndex = useMemo(() => {
    if (tracks.length === 0) return -1;
    const idx = tracks.findIndex((t) => t.id === prefs.selectedTrackId);
    return idx >= 0 ? idx : 0;
  }, [tracks, prefs.selectedTrackId]);

  const currentTrack = currentIndex >= 0 ? tracks[currentIndex] : null;
  const effectiveTargetVolume = prefs.isMuted ? 0 : prefs.volume;

  const cancelFade = useCallback(() => {
    if (fadeRafRef.current !== null) {
      cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  }, []);

  const fadeAudioVolume = useCallback(
    (from: number, to: number, durationMs: number, onDone?: () => void) => {
      const audio = audioRef.current;
      if (!audio) {
        onDone?.();
        return;
      }
      cancelFade();
      const clampedFrom = Math.max(0, Math.min(1, from));
      const clampedTo = Math.max(0, Math.min(1, to));
      audio.volume = clampedFrom;

      if (durationMs <= 0 || Math.abs(clampedTo - clampedFrom) < 0.005) {
        audio.volume = clampedTo;
        onDone?.();
        return;
      }

      const startTime = performance.now();
      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - progress, 2);
        audio.volume = Math.max(
          0,
          Math.min(1, clampedFrom + (clampedTo - clampedFrom) * eased)
        );
        if (progress < 1) {
          fadeRafRef.current = requestAnimationFrame(tick);
        } else {
          fadeRafRef.current = null;
          onDone?.();
        }
      };
      fadeRafRef.current = requestAnimationFrame(tick);
    },
    [cancelFade]
  );

  useEffect(() => {
    return () => cancelFade();
  }, [cancelFade]);

  // Keep live volume in sync when slider or mute changes while playing
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !isPlaying) return;
    cancelFade();
    audio.volume = effectiveTargetVolume;
  }, [effectiveTargetVolume, isPlaying, cancelFade]);

  const updatePrefs = useCallback(
    (updater: (prev: MusicPreferences) => MusicPreferences) => {
      setPrefs((prev) => {
        const next = updater(prev);
        storageService.saveMusicPreferences(next);
        return next;
      });
    },
    []
  );

  const startPlaybackWithFade = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    setPlaybackError(null);
    setIsBuffering(true);

    try {
      audio.volume = 0;
      await audio.play();
      setIsPlaying(true);
      setIsBuffering(false);
      fadeAudioVolume(0, effectiveTargetVolume, FADE_IN_MS);
    } catch (err) {
      setIsPlaying(false);
      setIsBuffering(false);
      setPlaybackError(
        err instanceof Error
          ? 'Tap play again to start audio.'
          : 'Unable to play this preview.'
      );
    }
  }, [currentTrack, effectiveTargetVolume, fadeAudioVolume]);

  const pausePlaybackWithFade = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const startVol = audio.volume;
    setIsPlaying(false);
    setIsBuffering(false);
    fadeAudioVolume(startVol, 0, FADE_OUT_MS, () => {
      audio.pause();
    });
  }, [fadeAudioVolume]);

  const handleTogglePlay = () => {
    if (!currentTrack || loadingTracks) return;
    if (isPlaying) {
      pausePlaybackWithFade();
    } else {
      startPlaybackWithFade();
    }
  };

  const selectTrack = useCallback(
    (track: BackgroundTrack, forcePlay?: boolean) => {
      const shouldPlay = forcePlay ?? isPlaying;
      const audio = audioRef.current;
      setPlaybackError(null);
      shouldAutoPlayOnTrackLoadRef.current = shouldPlay;

      if (audio && isPlaying) {
        fadeAudioVolume(audio.volume, 0, 140, () => {
          audio.pause();
          updatePrefs((prev) => ({ ...prev, selectedTrackId: track.id }));
        });
      } else {
        updatePrefs((prev) => ({ ...prev, selectedTrackId: track.id }));
      }
    },
    [isPlaying, fadeAudioVolume, updatePrefs]
  );

  const handlePrevTrack = () => {
    if (tracks.length === 0) return;
    const prevIdx = (currentIndex - 1 + tracks.length) % tracks.length;
    selectTrack(tracks[prevIdx]);
  };

  const handleNextTrack = useCallback(() => {
    if (tracks.length === 0) return;
    const nextIdx = (currentIndex + 1) % tracks.length;
    selectTrack(tracks[nextIdx]);
  }, [tracks, currentIndex, selectTrack]);

  // Trigger playback cleanly once the new track source loads if user was already playing
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    audio.load();
    if (shouldAutoPlayOnTrackLoadRef.current) {
      shouldAutoPlayOnTrackLoadRef.current = false;
      startPlaybackWithFade();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack?.previewUrl]);

  const handleTrackEnded = () => {
    if (tracks.length > 1) {
      shouldAutoPlayOnTrackLoadRef.current = true;
      const nextIdx = (currentIndex + 1) % tracks.length;
      updatePrefs((prev) => ({
        ...prev,
        selectedTrackId: tracks[nextIdx].id,
      }));
    } else {
      setIsPlaying(false);
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={currentTrack?.previewUrl || undefined}
        preload="none"
        onWaiting={() => setIsBuffering(true)}
        onCanPlay={() => setIsBuffering(false)}
        onEnded={handleTrackEnded}
        onError={() => {
          setIsPlaying(false);
          setIsBuffering(false);
          setPlaybackError('Preview unavailable — try next song.');
        }}
      />

      {/* Floating Vintage Vinyl Music Widget */}
      <aside
        aria-label="Background music player"
        className="fixed bottom-[4.6rem] right-3 md:bottom-5 md:left-5 md:right-auto z-30 flex flex-col items-end md:items-start gap-2 max-w-[calc(100vw-1.5rem)]"
      >
        {/* Expandable Volume & Playlist Drawer */}
        <AnimatePresence>
          {isExpanded && !isMinimized && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-[292px] sm:w-[310px] rounded-2xl bg-[#FAF4F0]/95 backdrop-blur-xl border border-[#EBC9CD] shadow-[0_18px_46px_rgba(87,38,50,0.18)] p-3.5 text-[#261B1D]"
            >
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E8D7C9]">
                <div>
                  <p className="font-decorative italic text-sm text-[#572632]">
                    Cutscene Vinyl Radio
                  </p>
                  <p className="font-ui text-[10px] text-[#261B1D]/60">
                    Dreamy Indie & Soft Romantic Previews
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsExpanded(false)}
                  aria-label="Collapse music playlist"
                  className="w-7 h-7 rounded-lg bg-[#FFFFFF] border border-[#E8D7C9] flex items-center justify-center text-[#572632] hover:bg-[#EBC9CD]/35 cursor-pointer"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Volume Control */}
              <div className="py-2.5 flex items-center gap-2.5 border-b border-[#E8D7C9]/70">
                <button
                  type="button"
                  onClick={() =>
                    updatePrefs((prev) => ({ ...prev, isMuted: !prev.isMuted }))
                  }
                  aria-label={prefs.isMuted ? 'Unmute music' : 'Mute music'}
                  className="w-7 h-7 rounded-lg bg-[#FFFFFF] border border-[#E8D7C9] flex items-center justify-center text-[#572632] hover:bg-[#EBC9CD]/35 cursor-pointer shrink-0"
                >
                  {prefs.isMuted || prefs.volume === 0 ? (
                    <VolumeX className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={prefs.isMuted ? 0 : prefs.volume}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    updatePrefs((prev) => ({
                      ...prev,
                      volume: v,
                      isMuted: v === 0,
                    }));
                  }}
                  aria-label="Music volume"
                  className="flex-1 accent-[#572632] cursor-pointer"
                />
                <span className="font-ui text-[10px] text-[#261B1D]/65 tabular-nums w-7 text-right">
                  {Math.round((prefs.isMuted ? 0 : prefs.volume) * 100)}%
                </span>
              </div>

              {/* Track List */}
              {loadError ? (
                <div className="py-4 text-center space-y-2">
                  <p className="font-body text-xs text-[#572632]">{loadError}</p>
                  <button
                    type="button"
                    onClick={loadPlaylist}
                    className="px-3 py-1.5 rounded-lg bg-[#572632] text-[#FAF4F0] font-ui text-[11px] font-semibold cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <div className="pt-2 space-y-1 max-h-[220px] overflow-y-auto pr-0.5">
                  {tracks.map((track) => {
                    const active = currentTrack?.id === track.id;
                    return (
                      <div
                        key={track.id}
                        className={`flex items-center gap-2.5 p-1.5 rounded-xl transition-colors ${
                          active
                            ? 'bg-[#EBC9CD]/50 border border-[#C58D98]/60'
                            : 'hover:bg-[#FFFFFF]/80 border border-transparent'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => selectTrack(track, true)}
                          className="flex items-center gap-2.5 flex-1 min-w-0 text-left cursor-pointer"
                        >
                          {track.artworkUrl ? (
                            <img
                              src={track.artworkUrl}
                              alt={track.title}
                              referrerPolicy="no-referrer"
                              className="w-8 h-8 rounded-lg object-cover shrink-0 border border-[#E8D7C9]"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-lg bg-[#EBC9CD] flex items-center justify-center shrink-0">
                              <Disc3 className="w-4 h-4 text-[#572632]" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="font-ui text-xs font-semibold text-[#261B1D] truncate">
                              {track.title}
                            </p>
                            <p className="font-body text-[10px] text-[#261B1D]/65 truncate">
                              {track.artist} · {track.vibe}
                            </p>
                          </div>
                        </button>

                        {track.appleMusicUrl && (
                          <a
                            href={track.appleMusicUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Listen to full song ${track.title} on Apple Music`}
                            className="p-1.5 rounded-lg text-[#572632]/70 hover:text-[#572632] hover:bg-[#FFFFFF] shrink-0"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {playbackError && (
                <p className="font-ui text-[10px] text-[#572632] pt-2 text-center">
                  {playbackError}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Compact Floating Vintage Widget */}
        {isMinimized ? (
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`flex items-center gap-1.5 p-1.5 rounded-full bg-[#FAF4F0]/92 backdrop-blur-xl border transition-shadow duration-300 ${
              isPlaying
                ? 'border-[#C58D98] shadow-[0_0_24px_rgba(235,201,205,0.9),0_8px_24px_rgba(87,38,50,0.18)]'
                : 'border-[#E8D7C9] shadow-[0_8px_22px_rgba(38,27,29,0.1)]'
            }`}
          >
            <button
              type="button"
              onClick={handleTogglePlay}
              disabled={loadingTracks || !currentTrack}
              aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
              className="relative cursor-pointer shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#572632]"
            >
              <VinylDisc
                artworkUrl={currentTrack?.artworkUrl}
                isPlaying={isPlaying}
                prefersReduced={Boolean(prefersReduced)}
                sizeClass="w-10 h-10"
              />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="w-5 h-5 rounded-full bg-[#572632]/90 text-[#FAF4F0] flex items-center justify-center shadow-xs">
                  {isBuffering || loadingTracks ? (
                    <Loader2 className="w-2.5 h-2.5 animate-spin" />
                  ) : isPlaying ? (
                    <Pause className="w-2.5 h-2.5" />
                  ) : (
                    <Play className="w-2.5 h-2.5 ml-0.5" />
                  )}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsMinimized(false)}
              aria-label="Show music player details"
              className="w-7 h-7 rounded-full hover:bg-[#EBC9CD]/40 text-[#572632] flex items-center justify-center cursor-pointer"
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ) : (
          <motion.div
            layout
            className={`rounded-2xl bg-[#FAF4F0]/92 backdrop-blur-xl border px-2.5 py-2 flex items-center gap-2.5 transition-all duration-300 ${
              isPlaying
                ? 'border-[#C58D98] shadow-[0_0_26px_rgba(235,201,205,0.88),0_10px_28px_rgba(87,38,50,0.16)]'
                : 'border-[#E8D7C9] shadow-[0_10px_28px_rgba(38,27,29,0.1)]'
            }`}
          >
            {/* Circular Rotating Vinyl Record */}
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              aria-label="Toggle track list"
              className="shrink-0 cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#572632]"
            >
              <VinylDisc
                artworkUrl={currentTrack?.artworkUrl}
                isPlaying={isPlaying}
                prefersReduced={Boolean(prefersReduced)}
                sizeClass="w-10 h-10 sm:w-11 sm:h-11"
              />
            </button>

            {/* Song Title, Artist & Sound Wave Indicator */}
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              className="min-w-0 max-w-[118px] sm:max-w-[148px] text-left cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <p className="font-display text-xs sm:text-[13px] font-semibold text-[#261B1D] truncate">
                  {loadingTracks
                    ? 'Tuning vinyl...'
                    : currentTrack?.title || 'Cutscene Radio'}
                </p>
                <SoundWaveIndicator
                  isPlaying={isPlaying}
                  prefersReduced={Boolean(prefersReduced)}
                />
              </div>
              <p className="font-body text-[10px] text-[#572632]/80 truncate">
                {loadError
                  ? 'Tap to retry'
                  : currentTrack?.artist || 'Dreamy Indie Mix'}
              </p>
            </button>

            {/* Prev / Play-Pause / Next */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handlePrevTrack}
                disabled={tracks.length < 2}
                aria-label="Previous song"
                className="hidden sm:flex w-7 h-7 rounded-lg hover:bg-[#EBC9CD]/45 text-[#261B1D]/75 hover:text-[#572632] items-center justify-center cursor-pointer disabled:opacity-35"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={handleTogglePlay}
                disabled={loadingTracks || !currentTrack}
                aria-label={isPlaying ? 'Pause music' : 'Play music'}
                className="w-8 h-8 rounded-full bg-[#572632] hover:bg-[#572632]/90 text-[#FAF4F0] flex items-center justify-center shadow-xs cursor-pointer disabled:opacity-45"
              >
                {isBuffering || loadingTracks ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5 ml-0.5" />
                )}
              </motion.button>

              <button
                type="button"
                onClick={handleNextTrack}
                disabled={tracks.length < 2}
                aria-label="Next song"
                className="w-7 h-7 rounded-lg hover:bg-[#EBC9CD]/45 text-[#261B1D]/75 hover:text-[#572632] flex items-center justify-center cursor-pointer disabled:opacity-35"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Mute + Expand/Minimize */}
            <div className="flex items-center gap-0.5 pl-1 border-l border-[#E8D7C9] shrink-0">
              <button
                type="button"
                onClick={() =>
                  updatePrefs((prev) => ({ ...prev, isMuted: !prev.isMuted }))
                }
                aria-label={prefs.isMuted ? 'Unmute music' : 'Mute music'}
                className="w-7 h-7 rounded-lg hover:bg-[#EBC9CD]/40 text-[#572632] flex items-center justify-center cursor-pointer"
              >
                {prefs.isMuted || prefs.volume === 0 ? (
                  <VolumeX className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsExpanded((v) => !v)}
                aria-label={isExpanded ? 'Hide tracklist and volume' : 'Show tracklist and volume'}
                className="w-7 h-7 rounded-lg hover:bg-[#EBC9CD]/40 text-[#261B1D]/70 flex items-center justify-center cursor-pointer"
              >
                {isExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronUp className="w-3.5 h-3.5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsExpanded(false);
                  setIsMinimized(true);
                }}
                aria-label="Minimize music widget"
                className="hidden sm:flex w-6 h-7 rounded-lg hover:bg-[#EBC9CD]/40 text-[#261B1D]/55 hover:text-[#261B1D] items-center justify-center cursor-pointer text-xs font-ui"
                title="Minimize player"
              >
                –
              </button>
            </div>
          </motion.div>
        )}
      </aside>
    </>
  );
};

interface VinylDiscProps {
  artworkUrl?: string;
  isPlaying: boolean;
  prefersReduced: boolean;
  sizeClass: string;
}

const VinylDisc: React.FC<VinylDiscProps> = ({
  artworkUrl,
  isPlaying,
  prefersReduced,
  sizeClass,
}) => {
  return (
    <div
      className={`${sizeClass} rounded-full relative flex items-center justify-center shadow-sm border border-[#572632]/40 overflow-hidden vinyl-grooves vinyl-spin ${
        !isPlaying || prefersReduced ? 'vinyl-paused' : ''
      }`}
    >
      {/* Center Album Label */}
      <div className="w-[52%] h-[52%] rounded-full overflow-hidden border border-[#EBC9CD] bg-[#EBC9CD] flex items-center justify-center relative">
        {artworkUrl ? (
          <img
            src={artworkUrl}
            alt="Album cover"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : (
          <Disc3 className="w-3.5 h-3.5 text-[#572632]" />
        )}
        <span className="absolute w-1.5 h-1.5 rounded-full bg-[#FAF4F0] border border-[#261B1D]/40" />
      </div>
    </div>
  );
};

const SoundWaveIndicator: React.FC<{
  isPlaying: boolean;
  prefersReduced: boolean;
}> = ({ isPlaying, prefersReduced }) => {
  const bars = [
    { heights: ['4px', '11px', '5px'], duration: 0.65, delay: 0 },
    { heights: ['6px', '13px', '4px'], duration: 0.78, delay: 0.14 },
    { heights: ['4px', '10px', '6px'], duration: 0.6, delay: 0.25 },
  ];

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-end gap-[2px] h-3.5 shrink-0 transition-opacity duration-200 ${
        isPlaying ? 'opacity-100' : 'opacity-0 w-0 overflow-hidden'
      }`}
    >
      {bars.map((b, i) => (
        <motion.span
          key={i}
          className="w-[2px] rounded-full bg-[#572632]"
          animate={
            isPlaying && !prefersReduced
              ? { height: b.heights }
              : { height: '5px' }
          }
          transition={
            isPlaying && !prefersReduced
              ? {
                  duration: b.duration,
                  delay: b.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }
              : undefined
          }
        />
      ))}
    </span>
  );
};
