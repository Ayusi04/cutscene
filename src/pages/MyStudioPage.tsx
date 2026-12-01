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
  Trash2,
} from 'lucide-react';
import { AESTHETIC_CATEGORIES, INSPIRATION_ITEMS } from '../data/inspirations';
import { FRAME_TEMPLATES } from '../data/frames';
import {
  AestheticCategory,
  InspirationItem,
  Moodboard,
  NavPage,
  StudioCreation,
} from '../types/cutscene';
import { InspirationCard } from '../components/InspirationCard';
import { triggerDownload } from '../utils/canvasExport';

interface MyStudioPageProps {
  creations: StudioCreation[];
  savedIds: string[];
  favouriteFrameIds: string[];
  moodboards: Moodboard[];
  recentIds: string[];
  onToggleSave: (id: string) => void;
  onToggleFavouriteFrame: (id: string) => void;
  onDeleteCreation: (id: string) => void;
  onCreateMoodboard: (name: string, aesthetic: Exclude<AestheticCategory, 'All'>) => void;
  onOpenDetail: (item: InspirationItem) => void;
  onRecreate: (item: InspirationItem) => void;
  onOpenFrameInLab: (frameId: string) => void;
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
  moodboards,
  recentIds,
  onToggleSave,
  onToggleFavouriteFrame,
  onDeleteCreation,
  onCreateMoodboard,
  onOpenDetail,
  onRecreate,
  onOpenFrameInLab,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('saved');
  const [newBoardName, setNewBoardName] = useState('');
  const [newBoardAesthetic, setNewBoardAesthetic] =
    useState<Exclude<AestheticCategory, 'All'>>('Coquette');

  const publishedCreations = creations.filter((c) => !c.isDraft);
  const draftCreations = creations.filter((c) => c.isDraft);
  const savedInspirations = INSPIRATION_ITEMS.filter((i) => savedIds.includes(i.id));
  const favFrames = FRAME_TEMPLATES.filter((f) => favouriteFrameIds.includes(f.id));
  const recentItems = recentIds
    .map((id) => INSPIRATION_ITEMS.find((i) => i.id === id))
    .filter((x): x is InspirationItem => Boolean(x));

  const tabs: { id: StudioTab; label: string; count: number; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'creations', label: 'My Creations', count: publishedCreations.length, icon: ImageIcon },
    { id: 'saved', label: 'Saved Inspirations', count: savedInspirations.length, icon: Bookmark },
    { id: 'moodboards', label: 'Moodboards', count: moodboards.length, icon: FolderPlus },
    { id: 'frames', label: 'Favourite Frames', count: favFrames.length, icon: Frame },
    { id: 'drafts', label: 'Draft Projects', count: draftCreations.length, icon: FileEdit },
    { id: 'recent', label: 'Recently Edited', count: recentItems.length, icon: Clock },
  ];

  const handleBoardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBoardName.trim()) return;
    onCreateMoodboard(newBoardName.trim(), newBoardAesthetic);
    setNewBoardName('');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 pt-8 pb-24 md:pb-16">
      <div className="pb-6 border-b border-[#352C2A]/10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-decorative italic text-lg text-[#352C2A]/70 mb-1">
            Personal Creative Archive
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-[#352C2A]">My Studio</h1>
          <p className="font-body text-sm sm:text-base text-[#352C2A]/70 mt-2">
            Your saved inspirations, custom moodboards, favourite frames, and exported visuals.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('create')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#352C2A] text-[#FAF7F0] font-ui text-xs font-semibold cursor-pointer self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Scene</span>
        </button>
      </div>

      {/* Studio Navigation Tabs */}
      <div className="py-4 flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[#352C2A]/8">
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
                  ? 'bg-[#352C2A] text-[#FAF7F0]'
                  : 'bg-[#FFFFFF] text-[#352C2A]/75 border border-[#352C2A]/12 hover:bg-[#E8C9CC]/20'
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
              <div className="bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-12 text-center">
                <p className="font-display text-2xl text-[#352C2A] mb-2">
                  {activeTab === 'creations'
                    ? 'No exported scenes saved yet'
                    : 'No draft projects yet'}
                </p>
                <p className="font-body text-sm text-[#352C2A]/65 mb-5 max-w-md mx-auto">
                  Edit a photograph, design a story, or customize a Polaroid frame and click
                  Save to Studio to build your personal gallery.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('create')}
                  className="px-5 py-2.5 rounded-xl bg-[#352C2A] text-[#FAF7F0] font-ui text-xs font-semibold cursor-pointer"
                >
                  Open Create Workspace
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {(activeTab === 'creations' ? publishedCreations : draftCreations).map((cr) => (
                  <div
                    key={cr.id}
                    className="bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#352C2A]/10 shadow-xs"
                  >
                    <div className="aspect-[4/3] bg-[#FAF7F0] overflow-hidden">
                      <img
                        src={cr.dataUrl}
                        alt={cr.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-ui text-[11px] text-[#352C2A]/60">
                          {cr.aesthetic} · {cr.createdAt}
                        </p>
                        <h3 className="font-display text-lg text-[#352C2A] truncate">
                          {cr.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => triggerDownload(cr.dataUrl, `${cr.title}.png`)}
                          aria-label="Download creation"
                          className="p-2 rounded-lg bg-[#FAF7F0] hover:bg-[#F2E6B9] text-[#352C2A] cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCreation(cr.id)}
                          aria-label="Delete creation"
                          className="p-2 rounded-lg bg-[#FAF7F0] hover:bg-[#E8C9CC] text-[#352C2A] cursor-pointer"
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

        {/* SAVED INSPIRATIONS */}
        {activeTab === 'saved' && (
          <div>
            {savedInspirations.length === 0 ? (
              <div className="bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-12 text-center">
                <p className="font-display text-2xl text-[#352C2A] mb-2">
                  Your saved board is empty
                </p>
                <p className="font-body text-sm text-[#352C2A]/65 mb-5">
                  Tap Save on any scene from Home or Discover to collect inspiration here.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('discover')}
                  className="px-5 py-2.5 rounded-xl bg-[#352C2A] text-[#FAF7F0] font-ui text-xs font-semibold cursor-pointer"
                >
                  Explore Discover
                </button>
              </div>
            ) : (
              <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6">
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
              className="bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-5 flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
            >
              <div className="flex-1">
                <label className="block font-ui text-xs font-semibold text-[#352C2A]/75 mb-1">
                  New Moodboard Title
                </label>
                <input
                  type="text"
                  value={newBoardName}
                  onChange={(e) => setNewBoardName(e.target.value)}
                  placeholder="e.g., Autumn Kyoto Diary"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-[#352C2A]/15 font-body text-sm text-[#352C2A]"
                />
              </div>
              <div className="sm:w-48">
                <label className="block font-ui text-xs font-semibold text-[#352C2A]/75 mb-1">
                  Aesthetic
                </label>
                <select
                  value={newBoardAesthetic}
                  onChange={(e) =>
                    setNewBoardAesthetic(
                      e.target.value as Exclude<AestheticCategory, 'All'>
                    )
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF7F0] border border-[#352C2A]/15 font-ui text-xs text-[#352C2A]"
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
                className="px-5 py-2.5 rounded-xl bg-[#352C2A] text-[#FAF7F0] font-ui text-xs font-semibold cursor-pointer"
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
                    className="bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-5"
                  >
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div>
                        <p className="font-ui text-xs text-[#352C2A]/60">
                          {board.aesthetic} · {items.length} scenes
                        </p>
                        <h3 className="font-display text-2xl text-[#352C2A]">
                          {board.name}
                        </h3>
                        <p className="font-body text-xs text-[#352C2A]/70 mt-1">
                          {board.description}
                        </p>
                      </div>
                    </div>

                    {items.length === 0 ? (
                      <div className="rounded-xl bg-[#FAF7F0] p-6 text-center text-xs font-body text-[#352C2A]/60">
                        Open any inspiration scene and assign it to this moodboard.
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2.5">
                        {items.map((it) => (
                          <button
                            key={it.id}
                            type="button"
                            onClick={() => onOpenDetail(it)}
                            className="aspect-[3/4] rounded-xl overflow-hidden bg-[#FAF7F0] cursor-pointer"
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

        {/* FAVOURITE FRAMES */}
        {activeTab === 'frames' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {favFrames.map((frame) => (
              <div
                key={frame.id}
                className="bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="font-ui text-xs text-[#352C2A]/60 mb-1">
                    {frame.category}
                  </p>
                  <h3 className="font-display text-xl text-[#352C2A]">{frame.name}</h3>
                  <p className="font-body text-xs text-[#352C2A]/70 mt-1.5">
                    {frame.description}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenFrameInLab(frame.id)}
                    className="flex-1 px-4 py-2 rounded-xl bg-[#352C2A] text-[#FAF7F0] font-ui text-xs font-semibold cursor-pointer"
                  >
                    Customize Frame
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavouriteFrame(frame.id)}
                    className="px-3 py-2 rounded-xl bg-[#E8C9CC] text-[#352C2A] font-ui text-xs font-semibold cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* RECENTLY EDITED */}
        {activeTab === 'recent' && (
          <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6">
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
