import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Bookmark,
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
    <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-8 pt-8 pb-24 md:pb-16">
      {/* Editorial Studio Header */}
      <motion.div
        initial={prefersReduced ? undefined : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="pb-8 border-b border-[#DDD5C7] flex flex-col lg:flex-row lg:items-end justify-between gap-6"
      >
        <div>
          <p className="font-decorative italic text-lg text-[#4A5F5C] mb-1">
            Personal Creative Space
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#302C2A] leading-tight">
            Your Cutscene Studio
          </h1>
          <p className="font-body text-sm sm:text-base text-[#6C635E] mt-2 max-w-xl">
            Your aesthetic archives, saved frames, unfinished drafts, and saved captions—kept together in one quiet corner.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <TactileButton
            type="button"
            rippleTone="light"
            onClick={() => onNavigate('explore', 'discover')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4A5F5C] hover:bg-[#3A4D4A] text-[#FAF8F4] font-ui text-xs font-semibold cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Discover Frames</span>
          </TactileButton>
          <TactileButton
            type="button"
            rippleTone="lavender"
            onClick={() => onNavigate('favourites')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E7DFE9]/80 hover:bg-[#E7DFE9] border border-[#DDD5C7] text-[#302C2A] font-ui text-xs font-semibold cursor-pointer"
          >
            <Heart className="w-3.5 h-3.5 text-[#6D4C5D]" />
            <span>Saved &amp; Drafts</span>
          </TactileButton>
          <TactileButton
            type="button"
            rippleTone="sage"
            onClick={() => onOpenCaptionMatcher()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFFEFA] border border-[#DDD5C7] text-[#302C2A] font-ui text-xs font-semibold cursor-pointer hover:border-[#A8B9AB]"
          >
            <Wand2 className="w-3.5 h-3.5 text-[#4A5F5C]" />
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
              rippleTone="sage"
              onClick={() => onNavigate(st.target)}
              initial={
                prefersReduced
                  ? undefined
                  : { opacity: 0, x: idx % 2 === 0 ? -16 : 16, y: 18 }
              }
              whileInView={prefersReduced ? undefined : { opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ delay: idx * 0.06, duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              whileHover={prefersReduced ? undefined : { y: -3, transition: TACTILE_SPRING }}
              className="bg-[#FFFEFA] rounded-2xl border border-[#DDD5C7] p-5 text-left hover:border-[#A8B9AB] transition-colors cursor-pointer shadow-[0_4px_18px_rgba(48,44,42,0.035)]"
            >
              <div className="flex items-center justify-between text-[#4A5F5C]">
                <span className="font-ui text-xs font-medium text-[#6C635E]">
                  {st.label}
                </span>
                <Icon className="w-4 h-4 text-[#5D4F63]" />
              </div>
              <p className="font-display text-3xl sm:text-4xl text-[#302C2A] mt-2 tabular-nums">
                {st.value}
              </p>
            </TactileButton>
          );
        })}
      </section>

      {/* Two-Column Editorial Summary: Recent Drafts / Creations & Soundtrack + Captions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-8 items-start">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, x: -24, y: 14 }}
          whileInView={prefersReduced ? undefined : { opacity: 1, x: 0, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.48, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 bg-[#FFFEFA] rounded-3xl border border-[#DDD5C7] p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="font-decorative italic text-base text-[#4A5F5C]">
                In Your Archive
              </p>
              <h2 className="font-display text-2xl text-[#302C2A]">
                Saved Frame Inspiration
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('favourites')}
              className="font-ui text-xs font-semibold text-[#4A5F5C] hover:underline cursor-pointer"
            >
              Open Library →
            </button>
          </div>

          {savedFrames.length === 0 ? (
            <p className="font-body text-sm text-[#6C635E] py-6">
              You haven’t saved any frames yet. Explore our 360 templates and bookmark the ones that speak to you.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {savedFrames.map((tpl) => (
                <TactileButton
                  key={tpl.id}
                  type="button"
                  tapScale={0.96}
                  rippleTone="lavender"
                  onClick={() => onPreviewFrame(tpl)}
                  className="group text-left rounded-2xl overflow-hidden border border-[#DDD5C7] bg-[#F8F6F0] cursor-pointer block"
                >
                  <div className="aspect-[3/4] overflow-hidden">
                    <EditorialPhoto
                      src={tpl.previewImage}
                      alt={tpl.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-2.5">
                    <p className="font-display text-xs text-[#302C2A] truncate">
                      {tpl.name}
                    </p>
                    <p className="font-ui text-[10px] text-[#6C635E] truncate">
                      {tpl.subMood}
                    </p>
                  </div>
                </TactileButton>
              ))}
            </div>
          )}

          {drafts.length > 0 && (
            <div className="pt-4 border-t border-[#DDD5C7]/70 space-y-2.5">
              <p className="font-ui text-xs font-semibold text-[#4A5F5C]">
                Continue Recent Draft
              </p>
              <div className="flex flex-wrap gap-2.5">
                {drafts.slice(0, 2).map((d) => (
                  <TactileButton
                    key={d.id}
                    type="button"
                    tapScale={0.96}
                    rippleTone="sage"
                    onClick={() => onResumeDraft(d)}
                    className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#F8F6F0] border border-[#DDD5C7] hover:border-[#4A5F5C]/50 text-left cursor-pointer"
                  >
                    <FileEdit className="w-3.5 h-3.5 text-[#4A5F5C]" />
                    <div>
                      <p className="font-display text-xs text-[#302C2A]">
                        {d.templateName}
                      </p>
                      <p className="font-ui text-[10px] text-[#6C635E]">
                        Updated {d.updatedAt}
                      </p>
                    </div>
                  </TactileButton>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* Right Column: Collections & Saved Captions */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, x: 24, y: 14 }}
          whileInView={prefersReduced ? undefined : { opacity: 1, x: 0, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.48, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 space-y-6"
        >
          <div className="bg-[#EFE9DC]/55 rounded-3xl border border-[#DDD5C7] p-6 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-decorative italic text-base text-[#4A5F5C]">
                Curated Boards
              </p>
              <FolderHeart className="w-4 h-4 text-[#4A5F5C]" />
            </div>
            <h2 className="font-display text-2xl text-[#302C2A]">
              Personal Collections ({collections.length})
            </h2>
            <p className="font-body text-xs text-[#6C635E] leading-relaxed">
              Organize your favourite frames into custom moodboards for birthdays, travel diaries, and everyday aesthetics.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onNavigate('favourites')}
                className="font-ui text-xs font-semibold text-[#4A5F5C] hover:underline cursor-pointer"
              >
                Manage Collections →
              </button>
            </div>
          </div>

          <div className="bg-[#FFFEFA] rounded-3xl border border-[#DDD5C7] p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl text-[#302C2A] flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-[#5D4F63]" />
                <span>Saved Captions ({savedCaptions.length})</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('favourites')}
                className="font-ui text-xs font-semibold text-[#4A5F5C] hover:underline cursor-pointer"
              >
                View All →
              </button>
            </div>
            {savedCaptions.length === 0 ? (
              <p className="font-body text-xs text-[#6C635E]">
                Bookmark lines from the Caption Matcher or Frame Studio to collect words that match your mood.
              </p>
            ) : (
              <div className="space-y-2">
                {savedCaptions.slice(0, 3).map((cap) => (
                  <TactileButton
                    key={cap.id}
                    type="button"
                    tapScale={0.97}
                    rippleTone="lavender"
                    onClick={() => onOpenCaptionMatcher(cap.text)}
                    className="w-full text-left p-3 rounded-xl bg-[#F8F6F0] border border-[#DDD5C7] hover:border-[#A8B9AB] cursor-pointer transition-colors block"
                  >
                    <p className="font-decorative italic text-base text-[#302C2A] truncate">
                      “{cap.text}”
                    </p>
                    <p className="font-ui text-[10px] text-[#5D4F63] mt-0.5">
                      {cap.theme || 'Saved Line'} · {cap.savedAt}
                    </p>
                  </TactileButton>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </section>
    </div>
  );
};
