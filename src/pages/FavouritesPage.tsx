import React from 'react';
import { Heart, Sparkles } from 'lucide-react';
import { DISCOVER_FRAME_TEMPLATES } from '../data/discoverFrames';
import { DiscoverFrameTemplate, NavPage } from '../types/cutscene';
import { DiscoverFrameCard } from '../components/DiscoverFrameCard';

interface FavouritesPageProps {
  favouriteIds: string[];
  onToggleFavourite: (id: string) => void;
  onPreviewFrame: (template: DiscoverFrameTemplate) => void;
  onUseFrame: (template: DiscoverFrameTemplate) => void;
  onNavigate: (page: NavPage) => void;
}

export const FavouritesPage: React.FC<FavouritesPageProps> = ({
  favouriteIds,
  onToggleFavourite,
  onPreviewFrame,
  onUseFrame,
  onNavigate,
}) => {
  const savedFrames = DISCOVER_FRAME_TEMPLATES.filter((t) =>
    favouriteIds.includes(t.id)
  );

  return (
    <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-8 pt-8 pb-24 md:pb-16">
      <div className="pb-6 border-b border-[#E8D7C9] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-decorative italic text-lg text-[#572632] mb-1">
            Saved Collection
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-[#261B1D]">
            Favourite Frames
          </h1>
          <p className="font-body text-sm sm:text-base text-[#261B1D]/70 mt-2">
            Frames you loved while browsing—ready whenever your next photo is.
          </p>
        </div>

        <span className="font-ui text-xs text-[#261B1D]/65 tabular-nums">
          {savedFrames.length} {savedFrames.length === 1 ? 'frame saved' : 'frames saved'}
        </span>
      </div>

      <div className="pt-8">
        {savedFrames.length === 0 ? (
          <div className="bg-[#FFFFFF] rounded-3xl border border-[#E8D7C9] p-12 text-center max-w-xl mx-auto">
            <Heart className="w-8 h-8 text-[#C58D98] mx-auto mb-3" />
            <h2 className="font-display text-2xl text-[#261B1D] mb-2">
              No favourite frames yet
            </h2>
            <p className="font-body text-sm text-[#261B1D]/65 mb-6">
              Tap Save on any frame in Explore or Categories to keep your favourites right here.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Explore Frames</span>
            </button>
          </div>
        ) : (
          <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-3.5 sm:gap-5">
            {savedFrames.map((tpl, idx) => (
              <DiscoverFrameCard
                key={tpl.id}
                template={tpl}
                index={idx}
                isSaved={true}
                onPreview={onPreviewFrame}
                onUseFrame={onUseFrame}
                onToggleSave={onToggleFavourite}
                onFindSimilar={() => onNavigate('categories')}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
