import {
  BackgroundTrack,
  CaptionFeelingTheme,
  DiscoverFrameTemplate,
  FrameCategoryId,
  FrameLayoutType,
  StoryAssistResult,
} from '../types/cutscene';
import {
  CaptionMatchResult,
  matchCaptionToFrames,
} from '../data/captionLibrary';

export async function fetchFrameStoryAssist(params: {
  frameName: string;
  category: string;
  aesthetic: string;
  description?: string;
}): Promise<StoryAssistResult> {
  const response = await fetch('/api/frame-story-assist', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(
      payload?.error || 'Unable to generate captions and song pairings right now.'
    );
  }
  return payload as StoryAssistResult;
}

export async function fetchBackgroundTracks(): Promise<BackgroundTrack[]> {
  const response = await fetch('/api/background-tracks');
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload?.error || 'Unable to load background tracks.');
  }
  return (payload?.tracks || []) as BackgroundTrack[];
}

export async function analyzeCaptionForFrames(
  captionInput: string,
  templates: DiscoverFrameTemplate[],
  photoCountFilter: 'any' | '1' | '2-3' | '4+' = 'any'
): Promise<CaptionMatchResult & { usedAi: boolean }> {
  try {
    const response = await fetch('/api/caption-to-frame', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        caption: captionInput,
        photoCountFilter,
      }),
    });

    if (!response.ok) {
      return {
        ...matchCaptionToFrames(captionInput, templates, photoCountFilter),
        usedAi: false,
      };
    }

    const aiData = (await response.json()) as {
      detectedFeeling: CaptionFeelingTheme;
      matchedMood: string;
      recommendedCategories: FrameCategoryId[];
      preferredLayouts: FrameLayoutType[];
      keywords: string[];
      alternativeCaptions: string[];
    };

    const preferredCatSet = new Set(aiData.recommendedCategories || []);
    const preferredLayoutSet = new Set(aiData.preferredLayouts || []);
    const keywords = (aiData.keywords || []).map((k) => k.toLowerCase());
    const qWords = captionInput
      .toLowerCase()
      .split(/[^a-z0-9']+/)
      .filter((w) => w.length >= 2);

    const scored = templates
      .filter((tpl) => {
        if (photoCountFilter === '1') return tpl.photoSlotsCount === 1;
        if (photoCountFilter === '2-3')
          return tpl.photoSlotsCount >= 2 && tpl.photoSlotsCount <= 3;
        if (photoCountFilter === '4+') return tpl.photoSlotsCount >= 4;
        return true;
      })
      .map((tpl) => {
        let score = 0;
        if (tpl.feelingTheme === aiData.detectedFeeling) score += 26;
        if (tpl.categories.some((c) => preferredCatSet.has(c))) score += 20;
        if (preferredLayoutSet.has(tpl.layoutType)) score += 14;

        const haystack = [
          tpl.name,
          tpl.subMood,
          tpl.featuredCaption || '',
          tpl.description,
          tpl.decorativeStyle,
          ...tpl.tags,
        ]
          .join(' ')
          .toLowerCase();

        for (const kw of keywords) {
          if (haystack.includes(kw)) score += 6;
        }
        for (const w of qWords) {
          if (haystack.includes(w)) score += 5;
        }
        if (tpl.trending) score += 3;
        return { tpl, score };
      })
      .sort((a, b) => b.score - a.score || b.tpl.popularity - a.tpl.popularity);

    const picked: DiscoverFrameTemplate[] = [];
    const layoutCounts = new Map<FrameLayoutType, number>();
    for (const item of scored) {
      if (picked.length >= 9) break;
      const count = layoutCounts.get(item.tpl.layoutType) || 0;
      if (count < 2 || picked.length < 3) {
        picked.push(item.tpl);
        layoutCounts.set(item.tpl.layoutType, count + 1);
      }
    }
    for (const item of scored) {
      if (picked.length >= 9) break;
      if (!picked.some((p) => p.id === item.tpl.id)) {
        picked.push(item.tpl);
      }
    }

    return {
      matchedMood: aiData.matchedMood || 'Curated Match',
      detectedFeeling: aiData.detectedFeeling,
      recommendedCategories: (aiData.recommendedCategories || []).slice(0, 3),
      alternativeCaptions: (aiData.alternativeCaptions || []).slice(0, 5),
      frames: picked,
      usedAi: true,
    };
  } catch {
    return {
      ...matchCaptionToFrames(captionInput, templates, photoCountFilter),
      usedAi: false,
    };
  }
}
