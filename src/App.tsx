import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { Navbar, NavLinkKey } from './components/Navbar';
import { SearchOverlay } from './components/SearchOverlay';
import { FramePreviewModal } from './components/FramePreviewModal';
import { CaptionMatcherModal } from './components/CaptionMatcherModal';
import { FabricFrameEditor } from './components/FabricFrameEditor';
import { BackgroundMusicPlayer } from './components/BackgroundMusicPlayer';
import { ExplorePage } from './pages/ExplorePage';
import { CutsceneShowreelPage } from './pages/CutsceneShowreelPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { FavouritesPage } from './pages/FavouritesPage';
import { CreationsPage } from './pages/CreationsPage';
import { ProfilePage } from './pages/ProfilePage';
import { DISCOVER_FRAME_TEMPLATES } from './data/discoverFrames';
import { storageService } from './services/storage';
import {
  DiscoverFrameTemplate,
  FrameCategoryId,
  FrameDraft,
  NavPage,
  PersonalCollection,
  SavedCaptionItem,
  StudioCreation,
} from './types/cutscene';

const PAGE_ORDER: Record<NavPage, number> = {
  explore: 0,
  cutscene: 1,
  categories: 2,
  favourites: 3,
  creations: 4,
  profile: 5,
};

export default function App() {
  const [activePage, setActivePage] = useState<NavPage>('explore');
  const [navDirection, setNavDirection] = useState<1 | -1>(1);
  const prevPageRef = useRef<NavPage>('explore');
  const [exploreNavKey, setExploreNavKey] = useState<'home' | 'discover'>('home');
  const [exploreCategory, setExploreCategory] = useState<FrameCategoryId | 'All'>('All');
  const [categoriesFilter, setCategoriesFilter] = useState<FrameCategoryId | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  const [captionMatcherOpen, setCaptionMatcherOpen] = useState(false);
  const [captionMatcherInitial, setCaptionMatcherInitial] = useState('');

  const [favouriteIds, setFavouriteIds] = useState<string[]>(() =>
    storageService.getFavouriteFrameIds()
  );
  const [collections, setCollections] = useState<PersonalCollection[]>(() =>
    storageService.getCollections()
  );
  const [drafts, setDrafts] = useState<FrameDraft[]>(() =>
    storageService.getDrafts()
  );
  const [recentIds, setRecentIds] = useState<string[]>(() =>
    storageService.getRecentFrameIds()
  );
  const [savedCaptions, setSavedCaptions] = useState<SavedCaptionItem[]>(() =>
    storageService.getSavedCaptions()
  );
  const [creations, setCreations] = useState<StudioCreation[]>(() =>
    storageService.getCreations()
  );

  const [previewFrame, setPreviewFrame] = useState<DiscoverFrameTemplate | null>(null);
  const [lastSelectedFrameId, setLastSelectedFrameId] = useState<string | null>(null);
  const [editorSession, setEditorSession] = useState<{
    template: DiscoverFrameTemplate;
    initialPhotoUrl?: string;
    initialDraft?: FrameDraft;
  } | null>(null);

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

  const navigate = (page: NavPage, sectionTarget?: 'top' | 'discover') => {
    const prevIdx = PAGE_ORDER[prevPageRef.current] ?? 0;
    const nextIdx = PAGE_ORDER[page] ?? 0;
    setNavDirection(nextIdx >= prevIdx ? 1 : -1);
    prevPageRef.current = page;

    setEditorSession(null);
    setActivePage(page);
    if (page === 'explore' && sectionTarget === 'discover') {
      setExploreNavKey('discover');
      setTimeout(() => {
        const el =
          document.getElementById('discover-section') ||
          document.getElementById('trending-frames');
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 140);
      return;
    }
    if (page === 'explore') {
      setExploreNavKey('home');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavourite = (id: string) => {
    setFavouriteIds(storageService.toggleFavouriteFrame(id));
  };

  const handleCreateCollection = (name: string, initialFrameId?: string) => {
    setCollections(storageService.createCollection(name, initialFrameId));
  };

  const handleToggleFrameInCollection = (
    collectionId: string,
    frameId: string
  ) => {
    setCollections(
      storageService.toggleFrameInCollection(collectionId, frameId)
    );
  };

  const handleDeleteCollection = (collectionId: string) => {
    setCollections(storageService.deleteCollection(collectionId));
  };

  const handleSaveDraft = (draft: FrameDraft) => {
    setDrafts(storageService.saveDraft(draft));
  };

  const handleDeleteDraft = (draftId: string) => {
    setDrafts(storageService.deleteDraft(draftId));
  };

  const handleToggleSaveCaption = (text: string, theme?: string) => {
    setSavedCaptions(storageService.toggleSaveCaption(text, theme));
  };

  const handleDeleteSavedCaption = (id: string) => {
    setSavedCaptions(storageService.deleteSavedCaption(id));
  };

  const handlePreviewFrame = (template: DiscoverFrameTemplate) => {
    setLastSelectedFrameId(template.id);
    setPreviewFrame(template);
  };

  const handleUseFrame = (
    template: DiscoverFrameTemplate,
    initialPhotoUrl?: string,
    initialDraft?: FrameDraft
  ) => {
    setLastSelectedFrameId(template.id);
    setRecentIds(storageService.recordRecentFrame(template.id));
    setEditorSession({ template, initialPhotoUrl, initialDraft });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResumeDraft = (draft: FrameDraft) => {
    const template =
      DISCOVER_FRAME_TEMPLATES.find((t) => t.id === draft.templateId) ||
      DISCOVER_FRAME_TEMPLATES[0];
    if (template) {
      handleUseFrame(template, undefined, draft);
    }
  };

  const handleSaveCreation = (creation: StudioCreation) => {
    setCreations(storageService.saveCreation(creation));
  };

  const handleDeleteCreation = (id: string) => {
    setCreations(storageService.deleteCreation(id));
  };

  const handleSelectCategoryFromSearch = (catId: FrameCategoryId) => {
    setEditorSession(null);
    setExploreCategory(catId);
    setActivePage('explore');
    setTimeout(() => {
      document
        .getElementById('explore-gallery')
        ?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  };

  const openCaptionMatcher = (initialCaption?: string) => {
    setCaptionMatcherInitial(initialCaption || '');
    setCaptionMatcherOpen(true);
  };

  const handleCustomizeFromCutscene = (
    layoutHint?: string,
    swappedPhotoUrl?: string
  ) => {
    const matched =
      (layoutHint === 'vintage'
        ? DISCOVER_FRAME_TEMPLATES.find((t) =>
            t.categories.includes('Vintage & Retro')
          )
        : DISCOVER_FRAME_TEMPLATES.find((t) => t.layoutType === layoutHint)) ||
      DISCOVER_FRAME_TEMPLATES[0];
    if (matched) {
      handleUseFrame(matched, swappedPhotoUrl);
    }
  };

  const resolvedNavKey: NavLinkKey =
    activePage === 'cutscene'
      ? 'cutscene'
      : activePage === 'explore'
      ? exploreNavKey
      : activePage === 'categories'
      ? 'categories'
      : activePage === 'creations'
      ? 'creations'
      : activePage === 'favourites'
      ? 'favourites'
      : 'profile';

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F8F6F0] text-[#302C2A] relative">
        <AmbientBackdrop />

        <Navbar
          activePage={activePage}
          activeNavKey={resolvedNavKey}
          onNavigate={navigate}
          onOpenSearch={() => setSearchOpen(true)}
          favouritesCount={favouriteIds.length}
          creationsCount={creations.length}
        />

        <main className="flex-1 relative z-10">
          <AnimatePresence mode="wait" custom={navDirection}>
            {editorSession ? (
              <motion.div
                key={`editor-${editorSession.template.id}-${
                  editorSession.initialDraft?.id ||
                  (editorSession.initialPhotoUrl ? 'photo' : 'sample')
                }`}
                initial={{ opacity: 0, y: 24, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.985 }}
                transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                className="pt-4"
              >
                <FabricFrameEditor
                  template={editorSession.template}
                  initialPhotoUrl={editorSession.initialPhotoUrl}
                  initialDraft={editorSession.initialDraft}
                  savedCaptions={savedCaptions}
                  backLabel={
                    activePage === 'cutscene'
                      ? 'Back to Cutscene'
                      : activePage === 'categories'
                      ? 'Back to Categories'
                      : activePage === 'favourites'
                      ? 'Back to Favourites'
                      : 'Back to Explore'
                  }
                  onBack={() => setEditorSession(null)}
                  onSaveCreation={handleSaveCreation}
                  onSaveDraft={handleSaveDraft}
                  onToggleSaveCaption={handleToggleSaveCaption}
                />
              </motion.div>
            ) : (
              <motion.div
                key={`page-${activePage}`}
                custom={navDirection}
                variants={{
                  enter: (dir: number) => ({
                    opacity: 0,
                    x: dir * 28,
                    y: 6,
                  }),
                  center: {
                    opacity: 1,
                    x: 0,
                    y: 0,
                  },
                  exit: (dir: number) => ({
                    opacity: 0,
                    x: -dir * 22,
                    y: -4,
                  }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              >
                {activePage === 'cutscene' && (
                  <CutsceneShowreelPage
                    onOpenDiscover={() => navigate('explore', 'top')}
                    onCustomizeInStudio={handleCustomizeFromCutscene}
                  />
                )}

                {activePage === 'explore' && (
                  <ExplorePage
                    selectedCategory={exploreCategory}
                    onSelectCategory={setExploreCategory}
                    favouriteIds={favouriteIds}
                    selectedFrameId={
                      previewFrame?.id || lastSelectedFrameId
                    }
                    onToggleFavourite={handleToggleFavourite}
                    onPreviewFrame={handlePreviewFrame}
                    onUseFrame={(tpl) => handleUseFrame(tpl)}
                    onNavigate={navigate}
                    onOpenCaptionMatcher={openCaptionMatcher}
                  />
                )}

                {activePage === 'categories' && (
                  <CategoriesPage
                    selectedCategory={categoriesFilter}
                    onSelectCategory={setCategoriesFilter}
                    favouriteIds={favouriteIds}
                    selectedFrameId={
                      previewFrame?.id || lastSelectedFrameId
                    }
                    onToggleFavourite={handleToggleFavourite}
                    onPreviewFrame={handlePreviewFrame}
                    onUseFrame={(tpl) => handleUseFrame(tpl)}
                    onOpenCaptionMatcher={openCaptionMatcher}
                  />
                )}

                {activePage === 'favourites' && (
                  <FavouritesPage
                    favouriteIds={favouriteIds}
                    selectedFrameId={
                      previewFrame?.id || lastSelectedFrameId
                    }
                    collections={collections}
                    drafts={drafts}
                    recentIds={recentIds}
                    savedCaptions={savedCaptions}
                    onToggleFavourite={handleToggleFavourite}
                    onPreviewFrame={handlePreviewFrame}
                    onUseFrame={(tpl) => handleUseFrame(tpl)}
                    onResumeDraft={handleResumeDraft}
                    onDeleteDraft={handleDeleteDraft}
                    onCreateCollection={(name) => handleCreateCollection(name)}
                    onDeleteCollection={handleDeleteCollection}
                    onRemoveFromCollection={handleToggleFrameInCollection}
                    onDeleteSavedCaption={handleDeleteSavedCaption}
                    onMatchCaption={openCaptionMatcher}
                    onNavigate={navigate}
                  />
                )}

                {activePage === 'creations' && (
                  <CreationsPage
                    creations={creations}
                    onDeleteCreation={handleDeleteCreation}
                    onNavigate={navigate}
                  />
                )}

                {activePage === 'profile' && (
                  <ProfilePage
                    favouriteIds={favouriteIds}
                    collections={collections}
                    drafts={drafts}
                    creations={creations}
                    savedCaptions={savedCaptions}
                    onNavigate={navigate}
                    onPreviewFrame={handlePreviewFrame}
                    onResumeDraft={handleResumeDraft}
                    onOpenCaptionMatcher={openCaptionMatcher}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Simple, Organized Minimal Editorial Footer */}
        <footer className="relative z-10 border-t border-[#DDD5C7] bg-[#EFE9DC]/55 py-7 pb-24 md:pb-7 mt-auto">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-ui text-[#6C635E]">
            <div className="space-y-0.5">
              <p className="font-display text-base text-[#302C2A] tracking-wide">
                CUTSCENE
              </p>
              <p className="font-decorative italic text-sm text-[#6C635E]">
                Discover pretty frames. Add your photo. Find your caption &amp; song.
              </p>
            </div>
            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-x-5 gap-y-2"
            >
              <button
                type="button"
                onClick={() => navigate('explore', 'top')}
                className="hover:text-[#4A5F5C] cursor-pointer transition-colors"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => navigate('explore', 'discover')}
                className="hover:text-[#4A5F5C] cursor-pointer transition-colors"
              >
                Discover
              </button>
              <button
                type="button"
                onClick={() => navigate('cutscene')}
                className="hover:text-[#4A5F5C] cursor-pointer transition-colors"
              >
                Cutscene
              </button>
              <button
                type="button"
                onClick={() => navigate('categories')}
                className="hover:text-[#4A5F5C] cursor-pointer transition-colors"
              >
                Categories
              </button>
              <button
                type="button"
                onClick={() => navigate('favourites')}
                className="hover:text-[#4A5F5C] cursor-pointer transition-colors"
              >
                Saved &amp; Drafts
              </button>
              <button
                type="button"
                onClick={() => navigate('creations')}
                className="hover:text-[#4A5F5C] cursor-pointer transition-colors"
              >
                My Creations
              </button>
              <button
                type="button"
                onClick={() => navigate('profile')}
                className="hover:text-[#4A5F5C] cursor-pointer transition-colors"
              >
                Profile
              </button>
            </nav>
          </div>
        </footer>

        {/* Live Frame Search Overlay */}
        <SearchOverlay
          isOpen={searchOpen}
          onClose={() => setSearchOpen(false)}
          onSelectFrame={handlePreviewFrame}
          onSelectCategory={handleSelectCategoryFromSearch}
          onOpenCaptionMatcher={openCaptionMatcher}
        />

        {/* Caption-to-Frame Discovery Modal */}
        <CaptionMatcherModal
          isOpen={captionMatcherOpen}
          initialCaption={captionMatcherInitial}
          savedCaptions={savedCaptions}
          onClose={() => setCaptionMatcherOpen(false)}
          onPreviewFrame={handlePreviewFrame}
          onUseFrame={(tpl) => handleUseFrame(tpl)}
          onToggleSaveCaption={handleToggleSaveCaption}
        />

        {/* Large Frame Preview Modal */}
        <FramePreviewModal
          template={previewFrame}
          isSaved={previewFrame ? favouriteIds.includes(previewFrame.id) : false}
          collections={collections}
          onClose={() => setPreviewFrame(null)}
          onSelectTemplate={handlePreviewFrame}
          onToggleSave={handleToggleFavourite}
          onUseFrame={handleUseFrame}
          onToggleFrameInCollection={handleToggleFrameInCollection}
          onCreateCollection={handleCreateCollection}
        />

        {/* Persistent Floating Vintage Background Music Player */}
        <BackgroundMusicPlayer />
      </div>
    </MotionConfig>
  );
}
