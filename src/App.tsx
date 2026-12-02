import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { Navbar } from './components/Navbar';
import { SearchOverlay } from './components/SearchOverlay';
import { InspirationModal } from './components/InspirationModal';
import { FramePreviewModal } from './components/FramePreviewModal';
import { FabricFrameEditor } from './components/FabricFrameEditor';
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
  DiscoverFrameTemplate,
  DiscoveryPreferences,
  EditorialCollectionId,
  InspirationItem,
  Moodboard,
  NavPage,
  StudioCreation,
  UserProfile,
} from './types/cutscene';

export default function App() {
  const [activePage, setActivePage] = useState<NavPage>('home');
  const [selectedCollection, setSelectedCollection] = useState<
    EditorialCollectionId | 'All'
  >('All');
  const [searchOpen, setSearchOpen] = useState(false);

  const [savedIds, setSavedIds] = useState<string[]>(() =>
    storageService.getSavedInspirationIds()
  );
  const [favouriteFrameIds, setFavouriteFrameIds] = useState<string[]>(() =>
    storageService.getFavouriteFrameIds()
  );
  const [discoveryPrefs, setDiscoveryPrefs] = useState<DiscoveryPreferences>(() =>
    storageService.getDiscoveryPreferences()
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
  const [previewFrame, setPreviewFrame] = useState<DiscoverFrameTemplate | null>(null);
  const [editorSession, setEditorSession] = useState<{
    template: DiscoverFrameTemplate;
    initialPhotoUrl?: string;
  } | null>(null);

  const [createSeed, setCreateSeed] = useState<CreateWorkspaceSeed | null>(null);
  const [frameLabSeed, setFrameLabSeed] = useState<{
    frameId?: string;
    imageUrl?: string;
  }>({});

  // Global keyboard shortcut Cmd/Ctrl + K for Search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = (page: NavPage) => {
    setEditorSession(null);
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

  const handleToggleSavedDiscoverFrame = (templateId: string) => {
    const updated = storageService.toggleSavedDiscoverFrame(templateId);
    setDiscoveryPrefs(updated);
  };

  const handleUseFrameTemplate = (
    template: DiscoverFrameTemplate,
    initialPhotoUrl?: string
  ) => {
    const updated = storageService.recordTemplateUsed(template.id);
    setDiscoveryPrefs(updated);
    setEditorSession({ template, initialPhotoUrl });
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  const handleSelectCollectionFromSearch = (colId: EditorialCollectionId) => {
    setEditorSession(null);
    setSelectedCollection(colId);
    setActivePage('home');
    setTimeout(() => {
      document
        .getElementById('discover-gallery')
        ?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#FAF4F0] text-[#261B1D] relative">
        <AmbientBackdrop />

        <Navbar
          activePage={activePage}
          onNavigate={navigate}
          onOpenSearch={() => setSearchOpen(true)}
        />

        <main className="flex-1 relative z-10">
          {editorSession ? (
            <div className="pt-4">
              <FabricFrameEditor
                key={`${editorSession.template.id}-${editorSession.initialPhotoUrl ? 'photo' : 'sample'}`}
                template={editorSession.template}
                initialPhotoUrl={editorSession.initialPhotoUrl}
                backLabel="Back to Discover"
                onBack={() => setEditorSession(null)}
                onSaveCreation={handleSaveCreation}
              />
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activePage}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                {activePage === 'home' && (
                  <HomePage
                    selectedCollection={selectedCollection}
                    onSelectCollection={setSelectedCollection}
                    savedFrameIds={discoveryPrefs.savedDiscoverFrameIds}
                    onToggleSaveFrame={handleToggleSavedDiscoverFrame}
                    onPreviewFrame={setPreviewFrame}
                    onUseFrame={handleUseFrameTemplate}
                    savedInspirationIds={savedIds}
                    onToggleSaveInspiration={handleToggleSave}
                    onOpenInspirationDetail={setDetailItem}
                    onRecreateInspiration={handleRecreateItem}
                    onNavigate={navigate}
                  />
                )}

                {activePage === 'discover' && (
                  <DiscoverPage
                    discoveryPrefs={discoveryPrefs}
                    onUpdatePrefs={setDiscoveryPrefs}
                    onPreviewFrame={setPreviewFrame}
                    onUseFrame={handleUseFrameTemplate}
                    onNavigate={navigate}
                  />
                )}

                {activePage === 'create' && (
                  <CreatePage
                    seed={createSeed}
                    onSaveCreation={handleSaveCreation}
                    onNavigate={navigate}
                  />
                )}

                {activePage === 'frame-lab' && (
                  <FrameLabPage
                    initialFrameId={frameLabSeed.frameId}
                    initialImageUrl={frameLabSeed.imageUrl}
                    favouriteFrameIds={favouriteFrameIds}
                    onToggleFavouriteFrame={handleToggleFavouriteFrame}
                    onSaveCreation={handleSaveCreation}
                    onNavigate={navigate}
                  />
                )}

                {activePage === 'scene-assistant' && (
                  <SceneAssistantPage
                    onApplyFilter={handleApplyFilterFromAssistant}
                    onApplyFrame={handleApplyFrameFromAssistant}
                    onNavigate={navigate}
                  />
                )}

                {activePage === 'my-studio' && (
                  <MyStudioPage
                    creations={creations}
                    savedIds={savedIds}
                    favouriteFrameIds={favouriteFrameIds}
                    savedDiscoverFrameIds={discoveryPrefs.savedDiscoverFrameIds}
                    moodboards={moodboards}
                    recentIds={recentIds}
                    onToggleSave={handleToggleSave}
                    onToggleFavouriteFrame={handleToggleFavouriteFrame}
                    onToggleSavedDiscoverFrame={handleToggleSavedDiscoverFrame}
                    onDeleteCreation={handleDeleteCreation}
                    onCreateMoodboard={handleCreateMoodboard}
                    onOpenDetail={setDetailItem}
                    onRecreate={handleRecreateItem}
                    onOpenFrameInLab={(frameId) => {
                      setFrameLabSeed({ frameId });
                      navigate('frame-lab');
                    }}
                    onUseDiscoverFrame={(tpl) => handleUseFrameTemplate(tpl)}
                    onNavigate={navigate}
                  />
                )}

                {activePage === 'profile' && (
                  <ProfilePage
                    profile={profile}
                    savedCount={savedIds.length}
                    creationsCount={creations.length}
                    moodboardsCount={moodboards.length}
                    favouriteFramesCount={
                      favouriteFrameIds.length +
                      discoveryPrefs.savedDiscoverFrameIds.length
                    }
                    onSaveProfile={handleSaveProfile}
                    onNavigate={navigate}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="hidden md:block relative z-10 border-t border-[#E8D7C9] py-6 mt-auto bg-[#FAF4F0]/70">
          <div className="max-w-[1360px] mx-auto px-8 flex items-center justify-between text-xs font-ui text-[#261B1D]/65">
            <span className="font-display text-sm text-[#261B1D]">
              Cutscene — Make Every Moment a Scene.
            </span>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => navigate('home')}
                className="hover:text-[#572632] cursor-pointer transition-colors"
              >
                Discover
              </button>
              <button
                type="button"
                onClick={() => navigate('discover')}
                className="hover:text-[#572632] cursor-pointer transition-colors"
              >
                Categories
              </button>
              <button
                type="button"
                onClick={() => navigate('frame-lab')}
                className="hover:text-[#572632] cursor-pointer transition-colors"
              >
                Collections
              </button>
              <button
                type="button"
                onClick={() => navigate('scene-assistant')}
                className="hover:text-[#572632] cursor-pointer transition-colors"
              >
                Scene Assistant
              </button>
            </div>
          </div>
        </footer>

        {/* Global Live Search Overlay */}
        <SearchOverlay
          isOpen={searchOpen}
          onClose={() => setSearchOpen(false)}
          onSelectFrame={setPreviewFrame}
          onSelectCollection={handleSelectCollectionFromSearch}
          onSelectInspiration={setDetailItem}
        />

        {/* Interactive Frame Preview & Upload Modal */}
        <FramePreviewModal
          template={previewFrame}
          isSaved={
            previewFrame
              ? discoveryPrefs.savedDiscoverFrameIds.includes(previewFrame.id)
              : false
          }
          onClose={() => setPreviewFrame(null)}
          onSelectTemplate={setPreviewFrame}
          onToggleSave={handleToggleSavedDiscoverFrame}
          onUseFrame={handleUseFrameTemplate}
        />

        {/* Editorial Scene Note Modal */}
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
