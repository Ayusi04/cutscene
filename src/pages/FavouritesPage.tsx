import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  Clock,
  Copy,
  FileEdit,
  FolderHeart,
  Heart,
  Plus,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { DISCOVER_FRAME_TEMPLATES } from '../data/discoverFrames';
import {
  DiscoverFrameTemplate,
  FrameDraft,
  NavPage,
  PersonalCollection,
  SavedCaptionItem,
} from '../types/cutscene';
import { DiscoverFrameCard } from '../components/DiscoverFrameCard';
import {
  DraggableHorizontalScroll,
  SLIDE_INDICATOR_SPRING,
  TactileButton,
} from '../components/InteractiveMotion';

interface FavouritesPageProps {
  favouriteIds: string[];
  selectedFrameId?: string | null;
  collections: PersonalCollection[];
  drafts: FrameDraft[];
  recentIds: string[];
  savedCaptions: SavedCaptionItem[];
  onToggleFavourite: (id: string) => void;
  onPreviewFrame: (template: DiscoverFrameTemplate) => void;
  onUseFrame: (template: DiscoverFrameTemplate) => void;
  onResumeDraft: (draft: FrameDraft) => void;
  onDeleteDraft: (draftId: string) => void;
  onCreateCollection: (name: string) => void;
  onDeleteCollection: (collectionId: string) => void;
  onRemoveFromCollection: (collectionId: string, frameId: string) => void;
  onDeleteSavedCaption: (id: string) => void;
  onMatchCaption: (captionText: string) => void;
  onNavigate: (page: NavPage) => void;
}

type LibraryTab =
  | 'favourites'
  | 'collections'
  | 'drafts'
  | 'recent'
  | 'captions';

const TAB_ORDER: Record<LibraryTab, number> = {
  favourites: 0,
  collections: 1,
  drafts: 2,
  recent: 3,
  captions: 4,
};

export const FavouritesPage: React.FC<FavouritesPageProps> = ({
  favouriteIds,
  selectedFrameId = null,
  collections,
  drafts,
  recentIds,
  savedCaptions,
  onToggleFavourite,
  onPreviewFrame,
  onUseFrame,
  onResumeDraft,
  onDeleteDraft,
  onCreateCollection,
  onDeleteCollection,
  onRemoveFromCollection,
  onDeleteSavedCaption,
  onMatchCaption,
  onNavigate,
}) => {
  const prefersReduced = useReducedMotion();
  const [activeTab, setActiveTab] = useState<LibraryTab>('favourites');
  const [tabDirection, setTabDirection] = useState<1 | -1>(1);
  const [newColName, setNewColName] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleTabChange = (nextTab: LibraryTab) => {
    setTabDirection(TAB_ORDER[nextTab] >= TAB_ORDER[activeTab] ? 1 : -1);
    setActiveTab(nextTab);
  };

  const savedFrames = DISCOVER_FRAME_TEMPLATES.filter((t) =>
    favouriteIds.includes(t.id)
  );
  const recentFrames = recentIds
    .map((id) => DISCOVER_FRAME_TEMPLATES.find((t) => t.id === id))
    .filter((t): t is DiscoverFrameTemplate => Boolean(t));

  const handleCreateCol = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim()) return;
    onCreateCollection(newColName);
    setNewColName('');
  };

  return (
    <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-8 pt-8 pb-24 md:pb-16">
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, x: -18, y: 8 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="pb-6 border-b border-[#E4D7DD] flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div>
          <p className="font-decorative italic text-lg text-[#4E2D58] mb-1">
            Personal Studio Library
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-[#2B1D30]">
            Saved &amp; Drafts
          </h1>
          <p className="font-body text-sm sm:text-base text-[#6C586E] mt-2">
            Your favourite frames, custom collections, unfinished drafts, and bookmarked captions.
          </p>
        </div>

        <span className="font-ui text-xs text-[#6C586E] tabular-nums">
          {savedFrames.length} saved · {collections.length} collections · {drafts.length} drafts
        </span>
      </motion.div>

      {/* Tabs with Sliding Highlight & Horizontal Swipe/Drag */}
      <DraggableHorizontalScroll className="flex items-center gap-2 pt-5 pb-2">
        {[
          { id: 'favourites' as const, label: `Saved Frames (${savedFrames.length})`, icon: Heart },
          { id: 'collections' as const, label: `Collections (${collections.length})`, icon: FolderHeart },
          { id: 'drafts' as const, label: `Drafts (${drafts.length})`, icon: FileEdit },
          { id: 'recent' as const, label: `Recently Viewed (${recentFrames.length})`, icon: Clock },
          { id: 'captions' as const, label: `Saved Captions (${savedCaptions.length})`, icon: Bookmark },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <TactileButton
              key={t.id}
              type="button"
              tapScale={0.95}
              rippleTone={active ? 'light' : 'sage'}
              onClick={() => handleTabChange(t.id)}
              className={`relative px-3.5 py-2 rounded-xl font-ui text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'text-[#FAF6F2]'
                  : 'bg-[#FFFDFA] border border-[#E4D7DD] text-[#6C586E] hover:border-[#B87386] hover:text-[#2B1D30]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="favourites-tab-highlight"
                  transition={SLIDE_INDICATOR_SPRING}
                  className="absolute inset-0 rounded-xl bg-[#4E2D58] shadow-xs"
                />
              )}
              <span className="relative z-[1] inline-flex items-center gap-1.5">
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </span>
            </TactileButton>
          );
        })}
      </DraggableHorizontalScroll>

      <AnimatePresence mode="wait" custom={tabDirection}>
        <motion.div
          key={activeTab}
          custom={tabDirection}
          variants={{
            enter: (dir: number) =>
              prefersReduced ? { opacity: 0 } : { opacity: 0, x: dir * 22 },
            center: { opacity: 1, x: 0 },
            exit: (dir: number) =>
              prefersReduced ? { opacity: 0 } : { opacity: 0, x: -dir * 16 },
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        >
      {/* TAB 1: SAVED FRAMES */}
      {activeTab === 'favourites' && (
        <div className="pt-6">
          {savedFrames.length === 0 ? (
            <EmptyBox
              icon={Heart}
              title="No favourite frames yet"
              body="Tap Save on any frame in Explore or Categories to keep your favourites right here."
              ctaLabel="Explore Frames"
              onAction={() => onNavigate('explore')}
            />
          ) : (
            <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-3.5 sm:gap-5">
              {savedFrames.map((tpl, idx) => (
                <DiscoverFrameCard
                  key={tpl.id}
                  template={tpl}
                  index={idx}
                  isSaved={true}
                  isSelected={selectedFrameId === tpl.id}
                  onPreview={onPreviewFrame}
                  onUseFrame={onUseFrame}
                  onToggleSave={onToggleFavourite}
                  onFindSimilar={() => onNavigate('categories')}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PERSONAL COLLECTIONS */}
      {activeTab === 'collections' && (
        <div className="pt-6 space-y-6">
          <form
            onSubmit={handleCreateCol}
            className="flex flex-col sm:flex-row gap-2.5 max-w-md"
          >
            <input
              type="text"
              value={newColName}
              onChange={(e) => setNewColName(e.target.value)}
              placeholder="New moodboard collection name..."
              className="flex-1 h-10 px-3.5 rounded-xl bg-[#FFFDFA] border border-[#E4D7DD] font-body text-sm text-[#2B1D30] focus:outline-none focus:ring-2 focus:ring-[#4E2D58]/25"
            />
            <TactileButton
              type="submit"
              rippleTone="light"
              className="h-10 px-4 rounded-xl bg-[#4E2D58] hover:bg-[#3B2044] text-[#FAF6F2] font-ui text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Collection</span>
            </TactileButton>
          </form>

          {collections.length === 0 ? (
            <EmptyBox
              icon={FolderHeart}
              title="No personal collections yet"
              body="Group frames into custom moodboards like 'Summer Goa', '21st Birthday', or 'Saree Fits'."
              ctaLabel="Browse Frames"
              onAction={() => onNavigate('explore')}
            />
          ) : (
            <div className="space-y-6">
              {collections.map((col, colIdx) => {
                const items = col.frameIds
                  .map((fid) => DISCOVER_FRAME_TEMPLATES.find((t) => t.id === fid))
                  .filter((t): t is DiscoverFrameTemplate => Boolean(t));
                return (
                  <motion.div
                    key={col.id}
                    initial={
                      prefersReduced
                        ? false
                        : { opacity: 0, x: colIdx % 2 === 0 ? -20 : 20, y: 18 }
                    }
                    whileInView={prefersReduced ? undefined : { opacity: 1, x: 0, y: 0 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="bg-[#FFFDFA] rounded-3xl border border-[#E4D7DD] p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h2 className="font-display text-2xl text-[#2B1D30]">
                          {col.name}
                        </h2>
                        <p className="font-ui text-xs text-[#6C586E]">
                          {items.length} {items.length === 1 ? 'frame' : 'frames'}
                        </p>
                      </div>
                      <TactileButton
                        type="button"
                        tapScale={0.9}
                        rippleTone="lavender"
                        onClick={() => onDeleteCollection(col.id)}
                        aria-label={`Delete collection ${col.name}`}
                        className="p-2 rounded-xl bg-[#FAF6F2] border border-[#E4D7DD] text-[#68436E] hover:bg-[#EAE0EF] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </TactileButton>
                    </div>

                    {items.length === 0 ? (
                      <p className="font-body text-xs text-[#6C586E] py-2">
                        Open any frame preview and click “Add to Collection” to pin designs here.
                      </p>
                    ) : (
                      <div className="columns-2 md:columns-3 lg:columns-4 gap-4">
                        {items.map((tpl, idx) => (
                          <div key={tpl.id} className="relative">
                            <DiscoverFrameCard
                              template={tpl}
                              index={idx}
                              isSaved={favouriteIds.includes(tpl.id)}
                              isSelected={selectedFrameId === tpl.id}
                              onPreview={onPreviewFrame}
                              onUseFrame={onUseFrame}
                              onToggleSave={() =>
                                onRemoveFromCollection(col.id, tpl.id)
                              }
                              onFindSimilar={() => onNavigate('categories')}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SAVED DRAFTS */}
      {activeTab === 'drafts' && (
        <div className="pt-6">
          {drafts.length === 0 ? (
            <EmptyBox
              icon={FileEdit}
              title="No unfinished drafts yet"
              body="Click 'Save Draft' inside the Frame Studio to pause your edit and resume anytime."
              ctaLabel="Open a Frame"
              onAction={() => onNavigate('explore')}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {drafts.map((draft, dIdx) => (
                <motion.div
                  key={draft.id}
                  initial={
                    prefersReduced
                      ? false
                      : { opacity: 0, x: dIdx % 2 === 0 ? -16 : 16, y: 18 }
                  }
                  whileInView={prefersReduced ? undefined : { opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: 0.42,
                    delay: Math.min((dIdx % 4) * 0.05, 0.2),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="bg-[#FFFDFA] rounded-2xl border border-[#E4D7DD] p-3.5 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="aspect-[4/5] rounded-xl overflow-hidden bg-[#FAF6F2] mb-3">
                      <img
                        src={draft.previewThumb}
                        alt={draft.templateName}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <p className="font-ui text-[10px] text-[#4E2D58]">
                      {draft.category} · Updated {draft.updatedAt}
                    </p>
                    <h3 className="font-display text-base text-[#2B1D30] truncate mt-0.5">
                      {draft.templateName}
                    </h3>
                  </div>

                  <div className="flex gap-2">
                    <TactileButton
                      type="button"
                      rippleTone="light"
                      onClick={() => onResumeDraft(draft)}
                      className="flex-1 py-2 rounded-xl bg-[#4E2D58] hover:bg-[#3B2044] text-[#FAF6F2] font-ui text-xs font-semibold cursor-pointer"
                    >
                      Resume Edit
                    </TactileButton>
                    <TactileButton
                      type="button"
                      tapScale={0.9}
                      rippleTone="lavender"
                      onClick={() => onDeleteDraft(draft.id)}
                      aria-label="Delete draft"
                      className="p-2 rounded-xl bg-[#FAF6F2] border border-[#E4D7DD] text-[#68436E] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </TactileButton>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: RECENTLY VIEWED */}
      {activeTab === 'recent' && (
        <div className="pt-6">
          {recentFrames.length === 0 ? (
            <EmptyBox
              icon={Clock}
              title="No recently opened frames"
              body="Frames you open in the editor appear here for quick access."
              ctaLabel="Explore Frames"
              onAction={() => onNavigate('explore')}
            />
          ) : (
            <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-3.5 sm:gap-5">
              {recentFrames.map((tpl, idx) => (
                <DiscoverFrameCard
                  key={tpl.id}
                  template={tpl}
                  index={idx}
                  isSaved={favouriteIds.includes(tpl.id)}
                  isSelected={selectedFrameId === tpl.id}
                  onPreview={onPreviewFrame}
                  onUseFrame={onUseFrame}
                  onToggleSave={onToggleFavourite}
                  onFindSimilar={() => onNavigate('categories')}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: SAVED CAPTIONS */}
      {activeTab === 'captions' && (
        <div className="pt-6">
          {savedCaptions.length === 0 ? (
            <EmptyBox
              icon={Bookmark}
              title="No saved captions yet"
              body="Bookmark lines you love from the AI Caption Generator or Caption-to-Frame Matcher."
              ctaLabel="Find Frames by Caption"
              onAction={() => onMatchCaption('Wish I could pause this moment')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {savedCaptions.map((cap, cIdx) => {
                const isCopied = copiedId === cap.id;
                return (
                  <motion.div
                    key={cap.id}
                    initial={
                      prefersReduced
                        ? false
                        : { opacity: 0, x: cIdx % 2 === 0 ? -16 : 16, y: 18 }
                    }
                    whileInView={prefersReduced ? undefined : { opacity: 1, x: 0, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{
                      duration: 0.42,
                      delay: Math.min((cIdx % 3) * 0.05, 0.15),
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="bg-[#FFFDFA] rounded-2xl border border-[#E4D7DD] p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <p className="font-ui text-[10px] uppercase tracking-wider text-[#4E2D58]">
                        {cap.theme || 'Saved Line'} · {cap.savedAt}
                      </p>
                      <p className="font-decorative italic text-xl text-[#2B1D30] mt-1 leading-snug">
                        “{cap.text}”
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-[#E4D7DD]/70">
                      <TactileButton
                        type="button"
                        rippleTone="light"
                        onClick={() => onMatchCaption(cap.text)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#4E2D58] hover:bg-[#3B2044] text-[#FAF6F2] font-ui text-xs font-semibold cursor-pointer"
                      >
                        <Wand2 className="w-3 h-3" />
                        <span>Find Frame</span>
                      </TactileButton>
                      <TactileButton
                        type="button"
                        rippleTone="sage"
                        onClick={() => {
                          navigator.clipboard?.writeText(cap.text);
                          setCopiedId(cap.id);
                          setTimeout(() => setCopiedId(null), 1500);
                        }}
                        className="px-3 py-2 rounded-xl bg-[#FAF6F2] border border-[#E4D7DD] font-ui text-xs font-semibold text-[#2B1D30] inline-flex items-center gap-1 cursor-pointer"
                      >
                        {isCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>{isCopied ? 'Copied' : 'Copy'}</span>
                      </TactileButton>
                      <TactileButton
                        type="button"
                        tapScale={0.9}
                        rippleTone="lavender"
                        onClick={() => onDeleteSavedCaption(cap.id)}
                        aria-label="Delete saved caption"
                        className="p-2 rounded-xl bg-[#FAF6F2] border border-[#E4D7DD] text-[#68436E] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </TactileButton>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

interface EmptyBoxProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
  ctaLabel: string;
  onAction: () => void;
}

const EmptyBox: React.FC<EmptyBoxProps> = ({
  icon: Icon,
  title,
  body,
  ctaLabel,
  onAction,
}) => (
  <div className="bg-[#FFFDFA] rounded-3xl border border-[#E4D7DD] p-12 text-center max-w-xl mx-auto">
    <Icon className="w-8 h-8 text-[#B87386] mx-auto mb-3" />
    <h2 className="font-display text-2xl text-[#2B1D30] mb-2">{title}</h2>
    <p className="font-body text-sm text-[#6C586E] mb-6">{body}</p>
    <TactileButton
      type="button"
      rippleTone="light"
      onClick={onAction}
      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4E2D58] hover:bg-[#3B2044] text-[#FAF6F2] font-ui text-xs font-semibold cursor-pointer"
    >
      <Sparkles className="w-3.5 h-3.5" />
      <span>{ctaLabel}</span>
    </TactileButton>
  </div>
);
