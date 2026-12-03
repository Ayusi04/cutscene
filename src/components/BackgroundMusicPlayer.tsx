import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ChevronDown,
  ChevronUp,
  Disc3,
  ExternalLink,
  Loader2,
  Minus,
  Pause,
  Play,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  BackgroundTrack,
  MusicMoodStation,
  MusicPreferences,
} from '../types/cutscene';
import { fetchBackgroundTracks } from '../services/sceneApi';
import { storageService } from '../services/storage';
import {
  DraggableHorizontalScroll,
  SLIDE_INDICATOR_SPRING,
  TactileButton,
} from './InteractiveMotion';

const FADE_IN_MS = 420;
const FADE_OUT_MS = 260;

const MOOD_STATIONS: MusicMoodStation[] = [
  'All',
  'Bedroom Pop',
  'Ethereal & Nostalgic',
  'Vintage & Romantic',
  'Cozy Indian Indie',
];

export const BackgroundMusicPlayer: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const containerRef = useRef<HTMLElement | null>(null);
  const fadeRafRef = useRef<number | null>(null);
  const endingFadeStartedRef = useRef<boolean>(false);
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
  const [progress, setProgress] = useState<number>(0);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [showQuickVolume, setShowQuickVolume] = useState<boolean>(false);

  const selectedMood: MusicMoodStation = prefs.selectedMood || 'All';
  const isShuffled = Boolean(prefs.isShuffled);
  const isRepeating = Boolean(prefs.isRepeating);
  const isMinimized = Boolean(prefs.isMinimized);

  // Load curated authorized preview playlist once on mount (never autoplays)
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

  // Close drawer / quick volume popover gently when clicking outside
  useEffect(() => {
    if (!isExpanded && !showQuickVolume) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsExpanded(false);
        setShowQuickVolume(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [isExpanded, showQuickVolume]);

  const stationTracks = useMemo(() => {
    if (selectedMood === 'All') return tracks;
    const filtered = tracks.filter((t) => t.moodStation === selectedMood);
    return filtered.length > 0 ? filtered : tracks;
  }, [tracks, selectedMood]);

  const currentTrack = useMemo(() => {
    if (tracks.length === 0) return null;
    return tracks.find((t) => t.id === prefs.selectedTrackId) || tracks[0];
  }, [tracks, prefs.selectedTrackId]);

  const currentStationIndex = useMemo(() => {
    if (!currentTrack || stationTracks.length === 0) return -1;
    const idx = stationTracks.findIndex((t) => t.id === currentTrack.id);
    return idx >= 0 ? idx : 0;
  }, [stationTracks, currentTrack]);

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
        const p = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - p, 2);
        audio.volume = Math.max(
          0,
          Math.min(1, clampedFrom + (clampedTo - clampedFrom) * eased)
        );
        if (p < 1) {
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
    endingFadeStartedRef.current = false;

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

  const handleTogglePlay = useCallback(() => {
    if (!currentTrack || loadingTracks) return;
    if (isPlaying) {
      pausePlaybackWithFade();
    } else {
      startPlaybackWithFade();
    }
  }, [currentTrack, loadingTracks, isPlaying, pausePlaybackWithFade, startPlaybackWithFade]);

  const selectTrack = useCallback(
    (track: BackgroundTrack, forcePlay?: boolean) => {
      const shouldPlay = forcePlay ?? isPlaying;
      const audio = audioRef.current;
      setPlaybackError(null);
      setProgress(0);
      endingFadeStartedRef.current = false;
      shouldAutoPlayOnTrackLoadRef.current = shouldPlay;

      if (audio && isPlaying) {
        fadeAudioVolume(audio.volume, 0, 160, () => {
          audio.pause();
          updatePrefs((prev) => ({
            ...prev,
            selectedTrackId: track.id,
            isMinimized: false,
          }));
        });
      } else {
        updatePrefs((prev) => ({
          ...prev,
          selectedTrackId: track.id,
          isMinimized: false,
        }));
      }
    },
    [isPlaying, fadeAudioVolume, updatePrefs]
  );

  // Listen for Creative Corner song card selections across the page
  useEffect(() => {
    const handleSelectTrackEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ trackId?: string; autoPlay?: boolean }>)
        .detail;
      if (!detail || tracks.length === 0) return;
      const found =
        tracks.find((t) => t.id === detail.trackId) || tracks[0];
      if (!found) return;
      if (currentTrack?.id === found.id) {
        if (!isPlaying && (detail.autoPlay ?? true)) {
          startPlaybackWithFade();
        }
        return;
      }
      selectTrack(found, detail.autoPlay ?? true);
    };

    window.addEventListener('cutscene:select-track', handleSelectTrackEvent);
    return () =>
      window.removeEventListener('cutscene:select-track', handleSelectTrackEvent);
  }, [tracks, currentTrack?.id, isPlaying, selectTrack, startPlaybackWithFade]);

  const getNextTrack = useCallback((): BackgroundTrack | null => {
    if (stationTracks.length === 0) return null;
    if (stationTracks.length === 1) return stationTracks[0];
    if (isShuffled) {
      const candidates = stationTracks.filter((t) => t.id !== currentTrack?.id);
      const pool = candidates.length > 0 ? candidates : stationTracks;
      return pool[Math.floor(Math.random() * pool.length)];
    }
    const nextIdx = (currentStationIndex + 1) % stationTracks.length;
    return stationTracks[nextIdx];
  }, [stationTracks, isShuffled, currentTrack?.id, currentStationIndex]);

  const handlePrevTrack = useCallback(() => {
    if (stationTracks.length === 0) return;
    const prevIdx =
      (currentStationIndex - 1 + stationTracks.length) % stationTracks.length;
    selectTrack(stationTracks[prevIdx]);
  }, [stationTracks, currentStationIndex, selectTrack]);

  const handleNextTrack = useCallback(() => {
    const next = getNextTrack();
    if (next) selectTrack(next);
  }, [getNextTrack, selectTrack]);

  // Trigger playback cleanly once the new track source loads if user triggered play
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    audio.load();
    setProgress(0);
    endingFadeStartedRef.current = false;
    if (shouldAutoPlayOnTrackLoadRef.current) {
      shouldAutoPlayOnTrackLoadRef.current = false;
      startPlaybackWithFade();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack?.previewUrl]);

  // OS Media Session API integration when track updates
  useEffect(() => {
    if (!currentTrack || typeof navigator === 'undefined' || !('mediaSession' in navigator)) {
      return;
    }
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist,
        album: 'Cutscene Radio',
        artwork: currentTrack.artworkUrl
          ? [{ src: currentTrack.artworkUrl, sizes: '200x200', type: 'image/jpeg' }]
          : [],
      });
      navigator.mediaSession.setActionHandler('play', handleTogglePlay);
      navigator.mediaSession.setActionHandler('pause', handleTogglePlay);
      navigator.mediaSession.setActionHandler('previoustrack', handlePrevTrack);
      navigator.mediaSession.setActionHandler('nexttrack', handleNextTrack);
    } catch {
      // Ignore environments without full MediaSession support
    }
  }, [currentTrack, handleTogglePlay, handlePrevTrack, handleNextTrack]);

  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const ratio = Math.max(0, Math.min(1, audio.currentTime / audio.duration));
    setProgress(ratio);

    const remaining = audio.duration - audio.currentTime;
    if (
      isPlaying &&
      remaining <= 1.15 &&
      remaining > 0.05 &&
      !endingFadeStartedRef.current
    ) {
      endingFadeStartedRef.current = true;
      fadeAudioVolume(audio.volume, 0.04, Math.min(950, remaining * 850));
    }
  };

  const handleTrackEnded = () => {
    setProgress(0);
    endingFadeStartedRef.current = false;

    if (isRepeating && currentTrack) {
      const audio = audioRef.current;
      if (audio) {
        audio.currentTime = 0;
        startPlaybackWithFade();
        return;
      }
    }

    const next = getNextTrack();
    if (next && stationTracks.length > 1) {
      shouldAutoPlayOnTrackLoadRef.current = true;
      updatePrefs((prev) => ({
        ...prev,
        selectedTrackId: next.id,
      }));
    } else if (next) {
      const audio = audioRef.current;
      if (audio) {
        audio.currentTime = 0;
        startPlaybackWithFade();
      }
    } else {
      setIsPlaying(false);
    }
  };

  const handleSelectMood = (mood: MusicMoodStation) => {
    updatePrefs((prev) => ({ ...prev, selectedMood: mood }));
    if (mood !== 'All') {
      const matching = tracks.filter((t) => t.moodStation === mood);
      if (
        matching.length > 0 &&
        currentTrack &&
        currentTrack.moodStation !== mood
      ) {
        selectTrack(matching[0], isPlaying);
      }
    }
  };

  const effectivePercent = Math.round((prefs.isMuted ? 0 : prefs.volume) * 100);

  return (
    <>
      <audio
        ref={audioRef}
        src={currentTrack?.previewUrl || undefined}
        preload="none"
        onWaiting={() => setIsBuffering(true)}
        onCanPlay={() => setIsBuffering(false)}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnded}
        onError={() => {
          setIsPlaying(false);
          setIsBuffering(false);
          setPlaybackError('Preview unavailable — try next song.');
        }}
      />

      {/* Floating Vintage Vinyl Music Widget */}
      <aside
        ref={containerRef}
        aria-label="Background music player"
        className="fixed bottom-[4.6rem] right-3 md:bottom-5 md:left-5 md:right-auto z-30 flex flex-col items-end md:items-start gap-2 max-w-[calc(100vw-1.5rem)]"
      >
        {/* Expandable Volume, Mood Stations & Playlist Drawer */}
        <AnimatePresence>
          {isExpanded && !isMinimized && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="w-[304px] sm:w-[332px] rounded-2xl bg-[#FFFEFA]/96 backdrop-blur-xl border border-[#DDD5C7] shadow-[0_20px_50px_rgba(48,44,42,0.16)] p-4 text-[#302C2A]"
            >
              {/* Drawer Header */}
              <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#DDD5C7]">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-decorative italic text-base text-[#5D4F63] leading-tight">
                      Cutscene Vinyl Radio
                    </p>
                    <SoundWaveIndicator
                      isPlaying={isPlaying}
                      prefersReduced={Boolean(prefersReduced)}
                    />
                  </div>
                  <p className="font-ui text-[10px] text-[#6C635E] mt-0.5">
                    Soft indie, bedroom pop &amp; cozy vocals
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <TactileButton
                    type="button"
                    tapScale={0.88}
                    rippleTone={isShuffled ? 'light' : 'dark'}
                    onClick={() =>
                      updatePrefs((prev) => ({
                        ...prev,
                        isShuffled: !prev.isShuffled,
                      }))
                    }
                    aria-label={isShuffled ? 'Disable shuffle' : 'Shuffle playlist'}
                    title={isShuffled ? 'Shuffle on' : 'Shuffle off'}
                    className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                      isShuffled
                        ? 'bg-[#4A5F5C] border-[#4A5F5C] text-[#FAF8F4]'
                        : 'bg-[#F8F6F0] border-[#DDD5C7] text-[#4A5F5C] hover:bg-[#EFE9DC]'
                    }`}
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                  </TactileButton>

                  <TactileButton
                    type="button"
                    tapScale={0.88}
                    rippleTone={isRepeating ? 'light' : 'dark'}
                    onClick={() =>
                      updatePrefs((prev) => ({
                        ...prev,
                        isRepeating: !prev.isRepeating,
                      }))
                    }
                    aria-label={
                      isRepeating ? 'Disable repeat song' : 'Repeat current song'
                    }
                    title={isRepeating ? 'Repeating current song' : 'Repeat song'}
                    className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                      isRepeating
                        ? 'bg-[#4A5F5C] border-[#4A5F5C] text-[#FAF8F4]'
                        : 'bg-[#F8F6F0] border-[#DDD5C7] text-[#4A5F5C] hover:bg-[#EFE9DC]'
                    }`}
                  >
                    <Repeat1 className="w-3.5 h-3.5" />
                  </TactileButton>

                  <TactileButton
                    type="button"
                    tapScale={0.88}
                    rippleTone="dark"
                    onClick={() => setIsExpanded(false)}
                    aria-label="Collapse music playlist"
                    className="w-7 h-7 rounded-lg bg-[#F8F6F0] border border-[#DDD5C7] flex items-center justify-center text-[#302C2A] hover:bg-[#EFE9DC] cursor-pointer"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </TactileButton>
                </div>
              </div>

              {/* Volume Slider & Mute */}
              <div className="py-2.5 flex items-center gap-2.5 border-b border-[#DDD5C7]/80">
                <TactileButton
                  type="button"
                  tapScale={0.88}
                  rippleTone="dark"
                  onClick={() =>
                    updatePrefs((prev) => ({ ...prev, isMuted: !prev.isMuted }))
                  }
                  aria-label={prefs.isMuted ? 'Unmute music' : 'Mute music'}
                  className="w-7 h-7 rounded-lg bg-[#F8F6F0] border border-[#DDD5C7] flex items-center justify-center text-[#4A5F5C] hover:bg-[#EFE9DC] cursor-pointer shrink-0"
                >
                  {prefs.isMuted || prefs.volume === 0 ? (
                    <VolumeX className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                </TactileButton>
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
                  className="flex-1 accent-[#4A5F5C] cursor-pointer h-1.5"
                />
                <span className="font-ui text-[10px] text-[#6C635E] tabular-nums w-8 text-right">
                  {effectivePercent}%
                </span>
              </div>

              {/* Mood Station Filter Tabs */}
              <DraggableHorizontalScroll
                role="tablist"
                aria-label="Music mood stations"
                className="flex items-center gap-1.5 py-2.5 border-b border-[#DDD5C7]/80"
              >
                {MOOD_STATIONS.map((mood) => {
                  const active = selectedMood === mood;
                  return (
                    <TactileButton
                      key={mood}
                      type="button"
                      role="tab"
                      tapScale={0.94}
                      rippleTone={active ? 'light' : 'sage'}
                      aria-selected={active}
                      onClick={() => handleSelectMood(mood)}
                      className={`relative px-2.5 py-1 rounded-lg font-ui text-[10px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'text-[#FAF8F4]'
                          : 'bg-[#F8F6F0] text-[#6C635E] hover:text-[#302C2A] border border-[#DDD5C7]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="music-mood-highlight"
                          transition={SLIDE_INDICATOR_SPRING}
                          className="absolute inset-0 rounded-lg bg-[#4A5F5C]"
                        />
                      )}
                      <span className="relative z-[1]">{mood}</span>
                    </TactileButton>
                  );
                })}
              </DraggableHorizontalScroll>

              {/* Track List */}
              {loadError ? (
                <div className="py-5 text-center space-y-2">
                  <p className="font-body text-xs text-[#5D4F63]">{loadError}</p>
                  <button
                    type="button"
                    onClick={loadPlaylist}
                    className="px-3 py-1.5 rounded-lg bg-[#4A5F5C] text-[#FAF8F4] font-ui text-[11px] font-semibold cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <div className="pt-2 space-y-1 max-h-[228px] overflow-y-auto pr-0.5">
                  {stationTracks.map((track) => {
                    const active = currentTrack?.id === track.id;
                    return (
                      <div
                        key={track.id}
                        className={`flex items-center gap-2.5 p-1.5 rounded-xl transition-colors ${
                          active
                            ? 'bg-[#E7DFE9]/55 border border-[#C6B8CD]/75'
                            : 'hover:bg-[#F8F6F0] border border-transparent'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => selectTrack(track, true)}
                          className="flex items-center gap-2.5 flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <div className="relative shrink-0">
                            {track.artworkUrl ? (
                              <img
                                src={track.artworkUrl}
                                alt={track.title}
                                referrerPolicy="no-referrer"
                                className="w-8 h-8 rounded-lg object-cover border border-[#DDD5C7]"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-lg bg-[#E7DFE9] flex items-center justify-center">
                                <Disc3 className="w-4 h-4 text-[#5D4F63]" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <p className="font-ui text-xs font-semibold text-[#302C2A] truncate">
                                {track.title}
                              </p>
                              {active && isPlaying && (
                                <SoundWaveIndicator
                                  isPlaying={true}
                                  prefersReduced={Boolean(prefersReduced)}
                                />
                              )}
                            </div>
                            <p className="font-body text-[10px] text-[#6C635E] truncate">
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
                            className="p-1.5 rounded-lg text-[#6C635E] hover:text-[#4A5F5C] hover:bg-[#F8F6F0] shrink-0"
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
                <p className="font-ui text-[10px] text-[#5D4F63] pt-2 text-center">
                  {playbackError}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick Inline Volume Popover */}
        <AnimatePresence>
          {showQuickVolume && !isExpanded && !isMinimized && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              className="w-[228px] rounded-xl bg-[#FFFEFA]/96 backdrop-blur-xl border border-[#DDD5C7] shadow-[0_12px_30px_rgba(48,44,42,0.14)] px-3 py-2 flex items-center gap-2"
            >
              <button
                type="button"
                onClick={() =>
                  updatePrefs((prev) => ({ ...prev, isMuted: !prev.isMuted }))
                }
                aria-label={prefs.isMuted ? 'Unmute music' : 'Mute music'}
                className="w-6 h-6 rounded-md hover:bg-[#EFE9DC] text-[#4A5F5C] flex items-center justify-center cursor-pointer shrink-0"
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
                aria-label="Quick music volume"
                className="flex-1 accent-[#4A5F5C] cursor-pointer h-1.5"
              />
              <span className="font-ui text-[10px] text-[#6C635E] tabular-nums w-7 text-right">
                {effectivePercent}%
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Compact Floating Vintage Widget */}
        {isMinimized ? (
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`relative flex items-center gap-1.5 p-1.5 rounded-full bg-[#FFFEFA]/94 backdrop-blur-xl border transition-shadow duration-300 ${
              isPlaying
                ? 'border-[#A8B9AB] shadow-[0_0_24px_rgba(168,185,171,0.45),0_8px_24px_rgba(48,44,42,0.12)]'
                : 'border-[#DDD5C7] shadow-[0_8px_22px_rgba(48,44,42,0.08)]'
            }`}
          >
            <button
              type="button"
              onClick={handleTogglePlay}
              disabled={loadingTracks || !currentTrack}
              aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
              className="relative cursor-pointer shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A5F5C]"
            >
              <VinylDisc
                artworkUrl={currentTrack?.artworkUrl}
                isPlaying={isPlaying}
                prefersReduced={Boolean(prefersReduced)}
                sizeClass="w-10 h-10"
              />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="w-5 h-5 rounded-full bg-[#4A5F5C]/92 text-[#FAF8F4] flex items-center justify-center shadow-xs">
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

            {isPlaying && (
              <div className="px-0.5">
                <SoundWaveIndicator
                  isPlaying={isPlaying}
                  prefersReduced={Boolean(prefersReduced)}
                />
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                updatePrefs((prev) => ({ ...prev, isMinimized: false }))
              }
              aria-label="Expand music player"
              className="w-7 h-7 rounded-full hover:bg-[#EFE9DC] text-[#4A5F5C] flex items-center justify-center cursor-pointer"
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ) : (
          <motion.div
            layout
            className={`relative overflow-hidden rounded-2xl bg-[#FFFEFA]/94 backdrop-blur-xl border px-2.5 py-2 flex items-center gap-2 sm:gap-2.5 transition-all duration-300 ${
              isPlaying
                ? 'border-[#A8B9AB] shadow-[0_0_26px_rgba(168,185,171,0.4),0_10px_28px_rgba(48,44,42,0.12)]'
                : 'border-[#DDD5C7] shadow-[0_10px_28px_rgba(48,44,42,0.08)]'
            }`}
          >
            {/* Circular Rotating Vinyl Record */}
            <button
              type="button"
              onClick={() => {
                setShowQuickVolume(false);
                setIsExpanded((v) => !v);
              }}
              aria-label="Toggle music playlist"
              className="relative shrink-0 cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A5F5C]"
            >
              {isPlaying && !prefersReduced && (
                <motion.span
                  aria-hidden="true"
                  className="absolute -inset-1 rounded-full bg-[#E7DFE9]/70 blur-[4px]"
                  animate={{ opacity: [0.45, 0.85, 0.45], scale: [0.98, 1.05, 0.98] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                />
              )}
              <VinylDisc
                artworkUrl={currentTrack?.artworkUrl}
                isPlaying={isPlaying}
                prefersReduced={Boolean(prefersReduced)}
                sizeClass="w-10 h-10 sm:w-11 sm:h-11"
              />
            </button>

            {/* Song Title, Artist & Animated Sound Wave Indicator */}
            <button
              type="button"
              onClick={() => {
                setShowQuickVolume(false);
                setIsExpanded((v) => !v);
              }}
              className="min-w-0 max-w-[106px] sm:max-w-[144px] text-left cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <p className="font-display text-xs sm:text-[13px] font-semibold text-[#302C2A] truncate">
                  {loadingTracks
                    ? 'Tuning vinyl...'
                    : currentTrack?.title || 'Cutscene Radio'}
                </p>
                <SoundWaveIndicator
                  isPlaying={isPlaying}
                  prefersReduced={Boolean(prefersReduced)}
                />
              </div>
              <p className="font-body text-[10px] text-[#5D4F63] truncate">
                {loadError
                  ? 'Tap to retry'
                  : currentTrack?.artist || 'Dreamy Indie Mix'}
              </p>
            </button>

            {/* Prev / Play-Pause / Next */}
            <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
              <TactileButton
                type="button"
                tapScale={0.86}
                rippleTone="dark"
                onClick={handlePrevTrack}
                disabled={stationTracks.length < 2}
                aria-label="Previous song"
                className="w-7 h-7 rounded-lg hover:bg-[#EFE9DC] text-[#6C635E] hover:text-[#4A5F5C] flex items-center justify-center cursor-pointer disabled:opacity-35"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </TactileButton>

              <TactileButton
                type="button"
                tapScale={0.86}
                rippleTone="light"
                onClick={handleTogglePlay}
                disabled={loadingTracks || !currentTrack}
                aria-label={isPlaying ? 'Pause music' : 'Play music'}
                className="w-8 h-8 rounded-full bg-[#4A5F5C] hover:bg-[#3A4D4A] text-[#FAF8F4] flex items-center justify-center shadow-xs cursor-pointer disabled:opacity-45"
              >
                {isBuffering || loadingTracks ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5 ml-0.5" />
                )}
              </TactileButton>

              <TactileButton
                type="button"
                tapScale={0.86}
                rippleTone="dark"
                onClick={handleNextTrack}
                disabled={stationTracks.length < 2}
                aria-label="Next song"
                className="w-7 h-7 rounded-lg hover:bg-[#EFE9DC] text-[#6C635E] hover:text-[#4A5F5C] flex items-center justify-center cursor-pointer disabled:opacity-35"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </TactileButton>
            </div>

            {/* Mute, Quick Volume, Drawer & Minimize */}
            <div className="flex items-center gap-0.5 pl-1 border-l border-[#DDD5C7] shrink-0">
              <TactileButton
                type="button"
                tapScale={0.86}
                rippleTone="dark"
                onClick={() =>
                  updatePrefs((prev) => ({ ...prev, isMuted: !prev.isMuted }))
                }
                aria-label={prefs.isMuted ? 'Unmute music' : 'Mute music'}
                title={prefs.isMuted ? 'Unmute' : 'Mute'}
                className="w-7 h-7 rounded-lg hover:bg-[#EFE9DC] text-[#4A5F5C] flex items-center justify-center cursor-pointer"
              >
                {prefs.isMuted || prefs.volume === 0 ? (
                  <VolumeX className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </TactileButton>

              {!isExpanded && (
                <TactileButton
                  type="button"
                  tapScale={0.86}
                  rippleTone="dark"
                  onClick={() => setShowQuickVolume((v) => !v)}
                  aria-label="Adjust volume"
                  title="Volume slider"
                  className={`hidden sm:flex w-7 h-7 rounded-lg items-center justify-center cursor-pointer transition-colors ${
                    showQuickVolume
                      ? 'bg-[#E7DFE9] text-[#5D4F63]'
                      : 'hover:bg-[#EFE9DC] text-[#6C635E] hover:text-[#4A5F5C]'
                  }`}
                >
                  <SlidersHorizontal className="w-3 h-3" />
                </TactileButton>
              )}

              <TactileButton
                type="button"
                tapScale={0.86}
                rippleTone="dark"
                onClick={() => {
                  setShowQuickVolume(false);
                  setIsExpanded((v) => !v);
                }}
                aria-label={
                  isExpanded
                    ? 'Hide tracklist and volume'
                    : 'Show tracklist and volume'
                }
                title="Playlist & mood stations"
                className="w-7 h-7 rounded-lg hover:bg-[#EFE9DC] text-[#6C635E] flex items-center justify-center cursor-pointer"
              >
                {isExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronUp className="w-3.5 h-3.5" />
                )}
              </TactileButton>

              <TactileButton
                type="button"
                tapScale={0.86}
                rippleTone="dark"
                onClick={() => {
                  setIsExpanded(false);
                  setShowQuickVolume(false);
                  updatePrefs((prev) => ({ ...prev, isMinimized: true }));
                }}
                aria-label="Minimize music widget"
                className="hidden sm:flex w-6 h-7 rounded-lg hover:bg-[#EFE9DC] text-[#6C635E] hover:text-[#302C2A] items-center justify-center cursor-pointer"
                title="Minimize player"
              >
                <Minus className="w-3 h-3" />
              </TactileButton>
            </div>

            {/* Delicate Bottom Progress Hairline */}
            <div
              aria-hidden="true"
              className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#DDD5C7]/60"
            >
              <div
                className="h-full bg-gradient-to-r from-[#C6B8CD] to-[#4A5F5C] transition-[width] duration-200"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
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
      className={`${sizeClass} rounded-full relative flex items-center justify-center shadow-sm border border-[#302C2A]/35 overflow-hidden vinyl-grooves vinyl-spin ${
        !isPlaying || prefersReduced ? 'vinyl-paused' : ''
      }`}
    >
      {/* Center Album Label */}
      <div className="w-[52%] h-[52%] rounded-full overflow-hidden border border-[#E7DFE9] bg-[#E7DFE9] flex items-center justify-center relative">
        {artworkUrl ? (
          <img
            src={artworkUrl}
            alt="Album cover"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : (
          <Disc3 className="w-3.5 h-3.5 text-[#5D4F63]" />
        )}
        <span className="absolute w-1.5 h-1.5 rounded-full bg-[#FFFEFA] border border-[#302C2A]/35" />
      </div>
    </div>
  );
};

const SoundWaveIndicator: React.FC<{
  isPlaying: boolean;
  prefersReduced: boolean;
}> = ({ isPlaying, prefersReduced }) => {
  const bars = [
    { heights: ['4px', '12px', '5px'], duration: 0.65, delay: 0 },
    { heights: ['6px', '14px', '4px'], duration: 0.78, delay: 0.14 },
    { heights: ['4px', '10px', '6px'], duration: 0.6, delay: 0.25 },
    { heights: ['5px', '11px', '4px'], duration: 0.72, delay: 0.08 },
  ];

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-end gap-[2px] h-3.5 shrink-0 transition-opacity duration-200 ${
        isPlaying ? 'opacity-100' : 'opacity-30'
      }`}
    >
      {bars.map((b, i) => (
        <motion.span
          key={i}
          className="w-[2px] rounded-full bg-[#4A5F5C]"
          animate={
            isPlaying && !prefersReduced
              ? { height: b.heights }
              : { height: i % 2 === 0 ? '5px' : '8px' }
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
