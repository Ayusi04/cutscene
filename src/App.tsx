import { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Navbar } from './components/Navbar';
import { InspirationModal } from './components/InspirationModal';
import { HomePage } from './pages/HomePage';
import { DiscoverPage } from './pages/DiscoverPage';
import { CreatePage } from './pages/CreatePage';
import { FrameLabPage } from './pages/FrameLabPage';
import { SceneAssistantPage } from './pages/SceneAssistantPage';
import { MyStudioPage } from './pages/MyStudioPage';
import { ProfilePage } from './pages/ProfilePage';
import { storageService } from './services/storage';
import {
  AestheticCategory,
  CreateWorkspaceSeed,
  InspirationItem,
  Moodboard,
  NavPage,
  StudioCreation,
  UserProfile,
} from './types/cutscene';

export default function App() {
  const [activePage, setActivePage] = useState<NavPage>('home');
  const [homeSearch, setHomeSearch] = useState('');
  const [homeAesthetic, setHomeAesthetic] = useState<AestheticCategory>('All');

  const [savedIds, setSavedIds] = useState<string[]>(() =>
    storageService.getSavedInspirationIds()
  );
  const [favouriteFrameIds, setFavouriteFrameIds] = useState<string[]>(() =>
    storageService.getFavouriteFrameIds()
  );
  const [creations, setCreations] = useState<StudioCreation[]>(() =>
    storageService.getCreations()
  );
  const [moodboards, setMoodboards] = useState<Moodboard[]>(() =>
    storageService.getMoodboards()
  );
  const [recentIds, setRecentIds] = useState<string[]>(() =>
    storageService.getRecentlyEditedIds()
  );
  const [profile, setProfile] = useState<UserProfile>(() =>
    storageService.getProfile()
  );

  const [detailItem, setDetailItem] = useState<InspirationItem | null>(null);
  const [createSeed, setCreateSeed] = useState<CreateWorkspaceSeed | null>(null);
  const [frameLabSeed, setFrameLabSeed] = useState<{
    frameId?: string;
    imageUrl?: string;
  }>({});

  const navigate = (page: NavPage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      storageService.setSavedInspirationIds(next);
      return next;
    });
  };

  const handleToggleFavouriteFrame = (id: string) => {
    setFavouriteFrameIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      storageService.setFavouriteFrameIds(next);
      return next;
    });
  };

  const handleSaveCreation = (creation: StudioCreation) => {
    const next = storageService.saveCreation(creation);
    setCreations(next);
  };

  const handleDeleteCreation = (id: string) => {
    const next = storageService.deleteCreation(id);
    setCreations(next);
  };

  const handleAssignMoodboard = (moodboardId: string, itemId: string) => {
    setMoodboards((prev) => {
      const next = prev.map((mb) => {
        if (mb.id !== moodboardId) return mb;
        const exists = mb.inspirationIds.includes(itemId);
        return {
          ...mb,
          inspirationIds: exists
            ? mb.inspirationIds.filter((id) => id !== itemId)
            : [...mb.inspirationIds, itemId],
        };
      });
      storageService.setMoodboards(next);
      return next;
    });
  };

  const handleCreateMoodboard = (
    name: string,
    aesthetic: Exclude<AestheticCategory, 'All'>
  ) => {
    const newBoard: Moodboard = {
      id: `mb-${Date.now()}`,
      name,
      description: `Curated ${aesthetic.toLowerCase()} inspiration board.`,
      aesthetic,
      inspirationIds: [],
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setMoodboards((prev) => {
      const next = [newBoard, ...prev];
      storageService.setMoodboards(next);
      return next;
    });
  };

  const handleRecreateItem = (item: InspirationItem) => {
    const updatedRecent = storageService.pushRecentlyEditedId(item.id);
    setRecentIds(updatedRecent);

    setCreateSeed({
      mode: item.kind === 'story-spread' ? 'story' : 'edit',
      imageUrl: item.imageUrl,
      filterId: item.recommendedFilterId,
      caption: item.captionPrompt,
      palette: item.palette,
      frameId: item.recommendedFrameId,
    });
    navigate('create');
  };

  const handleRecreatePalette = (
    paletteHexes: string[],
    aesthetic: AestheticCategory
  ) => {
    setCreateSeed({
      mode: 'story',
      palette: paletteHexes,
      caption: `${aesthetic} palette study`,
    });
    navigate('create');
  };

  const handleApplyFilterFromAssistant = (filterId: string, imageUrl?: string) => {
    setCreateSeed({
      mode: 'edit',
      filterId,
      imageUrl,
    });
    navigate('create');
  };

  const handleApplyFrameFromAssistant = (frameId: string, imageUrl?: string) => {
    setFrameLabSeed({ frameId, imageUrl });
    navigate('frame-lab');
  };

  const handleSaveProfile = (updated: UserProfile) => {
    setProfile(updated);
    storageService.saveProfile(updated);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#352C2A]">
        <Navbar activePage={activePage} onNavigate={navigate} />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {activePage === 'home' && (
                <HomePage
                  searchQuery={homeSearch}
                  onSearchChange={setHomeSearch}
                  selectedAesthetic={homeAesthetic}
                  onSelectAesthetic={setHomeAesthetic}
                  savedIds={savedIds}
                  onToggleSave={handleToggleSave}
                  onOpenDetail={setDetailItem}
                  onRecreate={handleRecreateItem}
                  onNavigate={navigate}
                />
              )}

              {activePage === 'discover' && (
                <DiscoverPage
                  savedIds={savedIds}
                  onToggleSave={handleToggleSave}
                  onOpenDetail={setDetailItem}
                  onRecreate={handleRecreateItem}
                  onRecreatePalette={handleRecreatePalette}
                />
              )}

              {activePage === 'create' && (
                <CreatePage
                  seed={createSeed}
                  onSaveCreation={handleSaveCreation}
                />
              )}

              {activePage === 'frame-lab' && (
                <FrameLabPage
                  initialFrameId={frameLabSeed.frameId}
                  initialImageUrl={frameLabSeed.imageUrl}
                  favouriteFrameIds={favouriteFrameIds}
                  onToggleFavouriteFrame={handleToggleFavouriteFrame}
                  onSaveCreation={handleSaveCreation}
                />
              )}

              {activePage === 'scene-assistant' && (
                <SceneAssistantPage
                  onApplyFilter={handleApplyFilterFromAssistant}
                  onApplyFrame={handleApplyFrameFromAssistant}
                />
              )}

              {activePage === 'my-studio' && (
                <MyStudioPage
                  creations={creations}
                  savedIds={savedIds}
                  favouriteFrameIds={favouriteFrameIds}
                  moodboards={moodboards}
                  recentIds={recentIds}
                  onToggleSave={handleToggleSave}
                  onToggleFavouriteFrame={handleToggleFavouriteFrame}
                  onDeleteCreation={handleDeleteCreation}
                  onCreateMoodboard={handleCreateMoodboard}
                  onOpenDetail={setDetailItem}
                  onRecreate={handleRecreateItem}
                  onOpenFrameInLab={(frameId) => {
                    setFrameLabSeed({ frameId });
                    navigate('frame-lab');
                  }}
                  onNavigate={navigate}
                />
              )}

              {activePage === 'profile' && (
                <ProfilePage
                  profile={profile}
                  savedCount={savedIds.length}
                  creationsCount={creations.length}
                  moodboardsCount={moodboards.length}
                  favouriteFramesCount={favouriteFrameIds.length}
                  onSaveProfile={handleSaveProfile}
                  onNavigate={navigate}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="hidden md:block border-t border-[#352C2A]/10 py-6 mt-auto">
          <div className="max-w-[1360px] mx-auto px-8 flex items-center justify-between text-xs font-ui text-[#352C2A]/60">
            <span className="font-display text-sm text-[#352C2A]">
              CUTSCENE — Make Every Moment a Scene.
            </span>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => navigate('discover')}
                className="hover:text-[#352C2A] cursor-pointer"
              >
                Discover
              </button>
              <button
                type="button"
                onClick={() => navigate('frame-lab')}
                className="hover:text-[#352C2A] cursor-pointer"
              >
                Frame Lab
              </button>
              <button
                type="button"
                onClick={() => navigate('scene-assistant')}
                className="hover:text-[#352C2A] cursor-pointer"
              >
                Scene Assistant
              </button>
            </div>
          </div>
        </footer>

        <InspirationModal
          item={detailItem}
          isSaved={detailItem ? savedIds.includes(detailItem.id) : false}
          moodboards={moodboards}
          onClose={() => setDetailItem(null)}
          onToggleSave={handleToggleSave}
          onAssignMoodboard={handleAssignMoodboard}
          onRecreate={handleRecreateItem}
        />
      </div>
    </MotionConfig>
  );
}
