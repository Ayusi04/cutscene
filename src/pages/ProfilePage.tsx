import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Bookmark,
  Disc3,
  FileEdit,
  FolderHeart,
  Heart,
  Image as ImageIcon,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  DiscoverFrameTemplate,
  FrameDraft,
  NavPage,
  PersonalCollection,
  SavedCaptionItem,
  StudioCreation,
} from '../types/cutscene';
import { DISCOVER_FRAME_TEMPLATES } from '../data/discoverFrames';
import { storageService } from '../services/storage';
import { EditorialPhoto } from '../components/EditorialArtwork';
import { TACTILE_SPRING, TactileButton } from '../components/InteractiveMotion';

interface ProfilePageProps {
  favouriteIds: string[];
  collections: PersonalCollection[];
  drafts: FrameDraft[];
  creations: StudioCreation[];
  savedCaptions: SavedCaptionItem[];
  onNavigate: (page: NavPage, sectionTarget?: 'top' | 'discover') => void;
  onPreviewFrame: (template: DiscoverFrameTemplate) => void;
  onResumeDraft: (draft: FrameDraft) => void;
  onOpenCaptionMatcher: (initialCaption?: string) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  favouriteIds,
  collections,
  drafts,
  creations,
  savedCaptions,
  onNavigate,
  onPreviewFrame,
  onResumeDraft,
  onOpenCaptionMatcher,
}) => {
  const prefersReduced = useReducedMotion();
  const musicPrefs = storageService.getMusicPreferences();

  const savedFrames = DISCOVER_FRAME_TEMPLATES.filter((t) =>
    favouriteIds.includes(t.id)
  ).slice(0, 4);

  const stats = [
    {
      label: 'Saved Frames',
      value: favouriteIds.length,
      icon: Heart,
      target: 'favourites' as NavPage,
    },
    {
      label: 'Collections',
      value: collections.length,
      icon: FolderHeart,
      target: 'favourites' as NavPage,
    },
    {
      label: 'Open Drafts',
      value: drafts.length,
      icon: FileEdit,
      target: 'favourites' as NavPage,
    },
    {
      label: 'Finished Creations',
      value: creations.length,
      icon: ImageIcon,
      target: 'creations' as NavPage,
    },
  ];

  return (
    <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-8 pt-8 pb-24 md:pb-16">
      {/* Editorial Studio Header */}
      <motion.div
        initial={prefersReduced ? undefined : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="pb-8 border-b border-[#E8D7C9] flex flex-col lg:flex-row lg:items-end justify-between gap-6"
      >
        <div>
          <p className="font-decorative italic text-lg text-[#572632] mb-1">
            Personal Creative Space
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#261B1D] leading-tight">
            Your Cutscene Studio
          </h1>
          <p className="font-body text-sm sm:text-base text-[#261B1D]/72 mt-2 max-w-xl">
            Your aesthetic archives, saved frames, unfinished drafts, and curated soundtrack preferences—kept together in one quiet corner.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <TactileButton
            type="button"
            rippleTone="light"
            onClick={() => onNavigate('explore', 'discover')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer hover:bg-[#572632]/90"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Discover Frames</span>
          </TactileButton>
          <TactileButton
            type="button"
            rippleTone="rose"
            onClick={() => onOpenCaptionMatcher()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] text-[#261B1D] font-ui text-xs font-semibold cursor-pointer hover:border-[#C58D98]"
          >
            <Wand2 className="w-3.5 h-3.5 text-[#572632]" />
            <span>Match by Caption</span>
          </TactileButton>
        </div>
      </motion.div>

      {/* Studio Metrics Overview */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-8">
        {stats.map((st, idx) => {
          const Icon = st.icon;
          return (
            <TactileButton
              key={st.label}
              type="button"
              tapScale={0.96}
              rippleTone="rose"
              onClick={() => onNavigate(st.target)}
              initial={prefersReduced ? undefined : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06, duration: 0.35 }}
              whileHover={prefersReduced ? undefined : { y: -3, transition: TACTILE_SPRING }}
              className="bg-[#FFFFFF] rounded-2xl border border-[#E8D7C9] p-5 text-left hover:border-[#C58D98] transition-colors cursor-pointer shadow-[0_6px_22px_rgba(38,27,29,0.04)]"
            >
              <div className="flex items-center justify-between text-[#572632]">
                <span className="font-ui text-xs font-medium text-[#261B1D]/65">
                  {st.label}
                </span>
                <Icon className="w-4 h-4 text-[#C58D98]" />
              </div>
              <p className="font-display text-3xl sm:text-4xl text-[#261B1D] mt-2 tabular-nums">
                {st.value}
              </p>
            </TactileButton>
          );
        })}
      </section>

      {/* Two-Column Editorial Summary: Recent Drafts / Creations & Soundtrack + Captions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-8">
        <div className="lg:col-span-7 bg-[#FFFFFF] rounded-3xl border border-[#E8D7C9] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-decorative italic text-base text-[#572632]">
                In Your Archive
              </p>
              <h2 className="font-display text-2xl text-[#261B1D]">
                Saved Frame Inspiration
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('favourites')}
              className="font-ui text-xs font-semibold text-[#572632] hover:underline cursor-pointer"
            >
              Open Library →
            </button>
          </div>

          {savedFrames.length === 0 ? (
            <p className="font-body text-sm text-[#261B1D]/65 py-6">
              You haven’t saved any frames yet. Explore our 360 templates and bookmark the ones that speak to you.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {savedFrames.map((tpl) => (
                <TactileButton
                  key={tpl.id}
                  type="button"
                  tapScale={0.96}
                  rippleTone="rose"
                  onClick={() => onPreviewFrame(tpl)}
                  className="group text-left rounded-2xl overflow-hidden border border-[#E8D7C9] bg-[#FAF4F0] cursor-pointer block"
                >
                  <div className="aspect-[3/4] overflow-hidden">
                    <EditorialPhoto
                      src={tpl.previewImage}
                      alt={tpl.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-2.5">
                    <p className="font-display text-xs text-[#261B1D] truncate">
                      {tpl.name}
                    </p>
                    <p className="font-ui text-[10px] text-[#261B1D]/60 truncate">
                      {tpl.subMood}
                    </p>
                  </div>
                </TactileButton>
              ))}
            </div>
          )}

          {drafts.length > 0 && (
            <div className="pt-4 border-t border-[#E8D7C9]/70 space-y-2.5">
              <p className="font-ui text-xs font-semibold text-[#572632]">
                Continue Recent Draft
              </p>
              <div className="flex flex-wrap gap-2.5">
                {drafts.slice(0, 2).map((d) => (
                  <TactileButton
                    key={d.id}
                    type="button"
                    tapScale={0.96}
                    rippleTone="rose"
                    onClick={() => onResumeDraft(d)}
                    className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#FAF4F0] border border-[#E8D7C9] hover:border-[#572632]/40 text-left cursor-pointer"
                  >
                    <FileEdit className="w-3.5 h-3.5 text-[#572632]" />
                    <div>
                      <p className="font-display text-xs text-[#261B1D]">
                        {d.templateName}
                      </p>
                      <p className="font-ui text-[10px] text-[#261B1D]/55">
                        Updated {d.updatedAt}
                      </p>
                    </div>
                  </TactileButton>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Music Vibe & Saved Captions */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#FAF4F0] rounded-3xl border border-[#E8D7C9] p-6 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-decorative italic text-base text-[#572632]">
                Studio Atmosphere
              </p>
              <Disc3 className="w-4 h-4 text-[#572632]" />
            </div>
            <h2 className="font-display text-2xl text-[#261B1D]">
              Soundtrack Preferences
            </h2>
            <p className="font-body text-xs text-[#261B1D]/70 leading-relaxed">
              Your floating vinyl player preserves your mood station, volume, and track choice across every page.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3 text-xs font-ui text-[#261B1D]/80">
              <span>Station: {musicPrefs.selectedMood || 'All'}</span>
              <span aria-hidden="true">·</span>
              <span>
                Volume: {musicPrefs.isMuted ? 'Muted' : `${Math.round(musicPrefs.volume * 100)}%`}
              </span>
            </div>
          </div>

          <div className="bg-[#FFFFFF] rounded-3xl border border-[#E8D7C9] p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl text-[#261B1D] flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-[#572632]" />
                <span>Saved Captions ({savedCaptions.length})</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('favourites')}
                className="font-ui text-xs font-semibold text-[#572632] hover:underline cursor-pointer"
              >
                View All →
              </button>
            </div>
            {savedCaptions.length === 0 ? (
              <p className="font-body text-xs text-[#261B1D]/60">
                Bookmark lines from the Caption Matcher or Frame Studio to collect words that match your mood.
              </p>
            ) : (
              <div className="space-y-2">
                {savedCaptions.slice(0, 3).map((cap) => (
                  <TactileButton
                    key={cap.id}
                    type="button"
                    tapScale={0.97}
                    rippleTone="rose"
                    onClick={() => onOpenCaptionMatcher(cap.text)}
                    className="w-full text-left p-3 rounded-xl bg-[#FAF4F0] border border-[#E8D7C9] hover:border-[#C58D98] cursor-pointer transition-colors block"
                  >
                    <p className="font-decorative italic text-base text-[#261B1D] truncate">
                      “{cap.text}”
                    </p>
                    <p className="font-ui text-[10px] text-[#572632]/70 mt-0.5">
                      {cap.theme || 'Saved Line'} · {cap.savedAt}
                    </p>
                  </TactileButton>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
