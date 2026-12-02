import React, { useState } from 'react';
import {
  Bookmark,
  Clock,
  Download,
  FileEdit,
  FolderPlus,
  Frame,
  Image as ImageIcon,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AESTHETIC_CATEGORIES, INSPIRATION_ITEMS } from '../data/inspirations';
import { FRAME_TEMPLATES } from '../data/frames';
import { DISCOVER_FRAME_TEMPLATES } from '../data/discoverFrames';
import {
  AestheticCategory,
  DiscoverFrameTemplate,
  InspirationItem,
  Moodboard,
  NavPage,
  StudioCreation,
} from '../types/cutscene';
import { InspirationCard } from '../components/InspirationCard';
import { FrameTemplateBlueprint } from '../components/FrameTemplateBlueprint';
import { triggerDownload } from '../utils/canvasExport';

interface MyStudioPageProps {
  creations: StudioCreation[];
  savedIds: string[];
  favouriteFrameIds: string[];
  savedDiscoverFrameIds: string[];
  moodboards: Moodboard[];
  recentIds: string[];
  onToggleSave: (id: string) => void;
  onToggleFavouriteFrame: (id: string) => void;
  onToggleSavedDiscoverFrame: (id: string) => void;
  onDeleteCreation: (id: string) => void;
  onCreateMoodboard: (name: string, aesthetic: Exclude<AestheticCategory, 'All'>) => void;
  onOpenDetail: (item: InspirationItem) => void;
  onRecreate: (item: InspirationItem) => void;
  onOpenFrameInLab: (frameId: string) => void;
  onUseDiscoverFrame: (template: DiscoverFrameTemplate) => void;
  onNavigate: (page: NavPage) => void;
}

type StudioTab =
  | 'creations'
  | 'saved'
  | 'moodboards'
  | 'frames'
  | 'drafts'
  | 'recent';

export const MyStudioPage: React.FC<MyStudioPageProps> = ({
  creations,
  savedIds,
  favouriteFrameIds,
  savedDiscoverFrameIds,
  moodboards,
  recentIds,
  onToggleSave,
  onToggleFavouriteFrame,
  onToggleSavedDiscoverFrame,
  onDeleteCreation,
  onCreateMoodboard,
  onOpenDetail,
  onRecreate,
  onOpenFrameInLab,
  onUseDiscoverFrame,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('creations');
  const [newBoardName, setNewBoardName] = useState('');
  const [newBoardAesthetic, setNewBoardAesthetic] =
    useState<Exclude<AestheticCategory, 'All'>>('Coquette');

  const publishedCreations = creations.filter((c) => !c.isDraft);
  const draftCreations = creations.filter((c) => c.isDraft);
  const savedInspirations = INSPIRATION_ITEMS.filter((i) => savedIds.includes(i.id));
  const favFrames = FRAME_TEMPLATES.filter((f) => favouriteFrameIds.includes(f.id));
  const favDiscoverFrames = DISCOVER_FRAME_TEMPLATES.filter((f) =>
    savedDiscoverFrameIds.includes(f.id)
  );
  const totalFavFrames = favFrames.length + favDiscoverFrames.length;

  const recentItems = recentIds
    .map((id) => INSPIRATION_ITEMS.find((i) => i.id === id))
    .filter((x): x is InspirationItem => Boolean(x));

  const tabs: {
    id: StudioTab;
    label: string;
    count: number;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'creations', label: 'My Creations', count: publishedCreations.length, icon: ImageIcon },
    { id: 'frames', label: 'Saved Frames', count: totalFavFrames, icon: Frame },
    { id: 'saved', label: 'Saved Scenes', count: savedInspirations.length, icon: Bookmark },
    { id: 'moodboards', label: 'Moodboards', count: moodboards.length, icon: FolderPlus },
    { id: 'drafts', label: 'Drafts', count: draftCreations.length, icon: FileEdit },
    { id: 'recent', label: 'Recently Edited', count: recentItems.length, icon: Clock },
  ];

  const handleBoardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBoardName.trim()) return;
    onCreateMoodboard(newBoardName.trim(), newBoardAesthetic);
    setNewBoardName('');
  };

  return (
    <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-8 pt-8 pb-24 md:pb-16">
      <div className="pb-6 border-b border-[#E8D7C9] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-decorative italic text-lg text-[#572632] mb-1">
            Personal Creative Archive
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-[#261B1D]">
            My Creations
          </h1>
          <p className="font-body text-sm sm:text-base text-[#261B1D]/70 mt-2">
            Your saved frames, visual moodboards, inspiration notes, and exported artwork.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('create')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer self-start md:self-auto hover:bg-[#572632]/90"
        >
          <Plus className="w-4 h-4" />
          <span>New Scene</span>
        </button>
      </div>

      {/* Studio Navigation Tabs */}
      <div className="py-4 flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[#E8D7C9]/70">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl font-ui text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#572632] text-[#FAF4F0]'
                  : 'bg-[#FFFFFF] text-[#261B1D]/75 border border-[#E8D7C9] hover:bg-[#EBC9CD]/25'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              <span className="tabular-nums opacity-75">{tab.count}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="pt-8">
        {/* MY CREATIONS & DRAFTS */}
        {(activeTab === 'creations' || activeTab === 'drafts') && (
          <div>
            {(activeTab === 'creations' ? publishedCreations : draftCreations).length === 0 ? (
              <div className="bg-[#FFFFFF] rounded-2xl border border-[#E8D7C9] p-12 text-center">
                <p className="font-display text-2xl text-[#261B1D] mb-2">
                  {activeTab === 'creations'
                    ? 'No exported scenes saved yet'
                    : 'No draft projects yet'}
                </p>
                <p className="font-body text-sm text-[#261B1D]/65 mb-5 max-w-md mx-auto">
                  Pick any frame from Discover or edit a photograph in Studio and click Save to
                  build your gallery.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('home')}
                    className="px-5 py-2.5 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer"
                  >
                    Discover Frames
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('create')}
                    className="px-5 py-2.5 rounded-xl bg-[#FAF4F0] border border-[#E8D7C9] text-[#261B1D] font-ui text-xs font-semibold cursor-pointer"
                  >
                    Open Photo Studio
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {(activeTab === 'creations' ? publishedCreations : draftCreations).map((cr) => (
                  <div
                    key={cr.id}
                    className="bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#E8D7C9] shadow-xs"
                  >
                    <div className="aspect-[4/3] bg-[#FAF4F0] overflow-hidden">
                      <img
                        src={cr.dataUrl}
                        alt={cr.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-ui text-[11px] text-[#572632]/75">
                          {cr.aesthetic} · {cr.createdAt}
                        </p>
                        <h3 className="font-display text-lg text-[#261B1D] truncate">
                          {cr.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => triggerDownload(cr.dataUrl, `${cr.title}.png`)}
                          aria-label="Download creation"
                          className="p-2 rounded-lg bg-[#FAF4F0] hover:bg-[#E8D7C9] text-[#261B1D] cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCreation(cr.id)}
                          aria-label="Delete creation"
                          className="p-2 rounded-lg bg-[#FAF4F0] hover:bg-[#EBC9CD] text-[#572632] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* FAVOURITE FRAMES (Discover Templates + Frame Lab) */}
        {activeTab === 'frames' && (
          <div className="space-y-8">
            {totalFavFrames === 0 ? (
              <div className="bg-[#FFFFFF] rounded-2xl border border-[#E8D7C9] p-12 text-center">
                <p className="font-display text-2xl text-[#261B1D] mb-2">
                  No favourite frames yet
                </p>
                <p className="font-body text-sm text-[#261B1D]/65 mb-5">
                  Tap the heart button on any frame in Discover to keep your favourites close.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="px-5 py-2.5 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer"
                >
                  Browse Frames
                </button>
              </div>
            ) : (
              <>
                {favDiscoverFrames.length > 0 && (
                  <div>
                    <h2 className="font-display text-xl text-[#261B1D] mb-4">
                      Saved Frame Templates
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                      {favDiscoverFrames.map((tpl) => (
                        <div
                          key={tpl.id}
                          className="bg-[#FFFFFF] rounded-2xl border border-[#E8D7C9] p-3 flex flex-col justify-between gap-3"
                        >
                          <div className="rounded-xl overflow-hidden">
                            <FrameTemplateBlueprint
                              template={tpl}
                              compact={true}
                              showSlotHints={false}
                            />
                          </div>
                          <div>
                            <p className="font-ui text-[10px] text-[#572632] truncate">
                              {tpl.collectionCategories[0] || tpl.occasionTags[0]}
                            </p>
                            <h3 className="font-display text-base text-[#261B1D] truncate">
                              {tpl.name}
                            </h3>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onUseDiscoverFrame(tpl)}
                              className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer"
                            >
                              <Sparkles className="w-3 h-3" />
                              <span>Use Frame</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleSavedDiscoverFrame(tpl.id)}
                              className="px-3 py-2 rounded-xl bg-[#EBC9CD] text-[#572632] font-ui text-xs font-semibold cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {favFrames.length > 0 && (
                  <div>
                    <h2 className="font-display text-xl text-[#261B1D] mb-4">
                      Classic Studio Borders
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {favFrames.map((frame) => (
                        <div
                          key={frame.id}
                          className="bg-[#FFFFFF] rounded-2xl border border-[#E8D7C9] p-5 flex flex-col justify-between gap-4"
                        >
                          <div>
                            <p className="font-ui text-xs text-[#572632] mb-1">
                              {frame.category}
                            </p>
                            <h3 className="font-display text-xl text-[#261B1D]">{frame.name}</h3>
                            <p className="font-body text-xs text-[#261B1D]/70 mt-1.5">
                              {frame.description}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onOpenFrameInLab(frame.id)}
                              className="flex-1 px-4 py-2 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer"
                            >
                              Customize Frame
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleFavouriteFrame(frame.id)}
                              className="px-3 py-2 rounded-xl bg-[#EBC9CD] text-[#572632] font-ui text-xs font-semibold cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* SAVED INSPIRATIONS */}
        {activeTab === 'saved' && (
          <div>
            {savedInspirations.length === 0 ? (
              <div className="bg-[#FFFFFF] rounded-2xl border border-[#E8D7C9] p-12 text-center">
                <p className="font-display text-2xl text-[#261B1D] mb-2">
                  Your saved board is empty
                </p>
                <p className="font-body text-sm text-[#261B1D]/65 mb-5">
                  Tap Save on any editorial scene to collect inspiration here.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="px-5 py-2.5 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer"
                >
                  Explore Discover
                </button>
              </div>
            ) : (
              <div className="columns-2 lg:columns-3 xl:columns-4 gap-4 sm:gap-6">
                {savedInspirations.map((item, idx) => (
                  <InspirationCard
                    key={item.id}
                    item={item}
                    index={idx}
                    isSaved={true}
                    onToggleSave={onToggleSave}
                    onOpenDetail={onOpenDetail}
                    onRecreate={onRecreate}
                    ctaLabel="Recreate"
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* MOODBOARDS */}
        {activeTab === 'moodboards' && (
          <div className="space-y-8">
            <form
              onSubmit={handleBoardSubmit}
              className="bg-[#FFFFFF] rounded-2xl border border-[#E8D7C9] p-5 flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
            >
              <div className="flex-1">
                <label className="block font-ui text-xs font-semibold text-[#261B1D]/75 mb-1">
                  New Moodboard Title
                </label>
                <input
                  type="text"
                  value={newBoardName}
                  onChange={(e) => setNewBoardName(e.target.value)}
                  placeholder="e.g., Autumn Kyoto Diary"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF4F0] border border-[#E8D7C9] font-body text-sm text-[#261B1D]"
                />
              </div>
              <div className="sm:w-48">
                <label className="block font-ui text-xs font-semibold text-[#261B1D]/75 mb-1">
                  Aesthetic
                </label>
                <select
                  value={newBoardAesthetic}
                  onChange={(e) =>
                    setNewBoardAesthetic(
                      e.target.value as Exclude<AestheticCategory, 'All'>
                    )
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF4F0] border border-[#E8D7C9] font-ui text-xs text-[#261B1D]"
                >
                  {AESTHETIC_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer"
              >
                Create Moodboard
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {moodboards.map((board) => {
                const items = INSPIRATION_ITEMS.filter((i) =>
                  board.inspirationIds.includes(i.id)
                );
                return (
                  <div
                    key={board.id}
                    className="bg-[#FFFFFF] rounded-2xl border border-[#E8D7C9] p-5"
                  >
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div>
                        <p className="font-ui text-xs text-[#572632]/75">
                          {board.aesthetic} · {items.length} scenes
                        </p>
                        <h3 className="font-display text-2xl text-[#261B1D]">
                          {board.name}
                        </h3>
                        <p className="font-body text-xs text-[#261B1D]/70 mt-1">
                          {board.description}
                        </p>
                      </div>
                    </div>

                    {items.length === 0 ? (
                      <div className="rounded-xl bg-[#FAF4F0] p-6 text-center text-xs font-body text-[#261B1D]/60">
                        Open any inspiration scene and assign it to this moodboard.
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2.5">
                        {items.map((it) => (
                          <button
                            key={it.id}
                            type="button"
                            onClick={() => onOpenDetail(it)}
                            className="aspect-[3/4] rounded-xl overflow-hidden bg-[#FAF4F0] cursor-pointer"
                          >
                            <img
                              src={it.imageUrl}
                              alt={it.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover hover:scale-105 transition-transform"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* RECENTLY EDITED */}
        {activeTab === 'recent' && (
          <div className="columns-2 lg:columns-3 xl:columns-4 gap-4 sm:gap-6">
            {recentItems.map((item, idx) => (
              <InspirationCard
                key={item.id}
                item={item}
                index={idx}
                isSaved={savedIds.includes(item.id)}
                onToggleSave={onToggleSave}
                onOpenDetail={onOpenDetail}
                onRecreate={onRecreate}
                ctaLabel="Continue"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
