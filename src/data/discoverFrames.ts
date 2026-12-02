import {
  CaptionFeelingTheme,
  DiscoverFrameTemplate,
  FrameCategoryId,
} from '../types/cutscene';
import {
  FRAME_BACKGROUND_SWATCHES,
  FRAME_CATEGORY_LIST,
  FrameBlueprintRecipe,
  SCENE_IMAGES,
  STICKER_OPTIONS,
  TRENDING_COLLECTIONS,
  buildTemplateFromRecipe,
} from './frameArchetypes';
import { CATALOG_PART_1 } from './catalogPart1';
import { CATALOG_PART_2 } from './catalogPart2';
import { CATALOG_PART_3 } from './catalogPart3';
import { CATALOG_PART_4 } from './catalogPart4';
import { CAPTION_FEELING_THEMES } from './captionLibrary';

export {
  FRAME_BACKGROUND_SWATCHES,
  FRAME_CATEGORY_LIST,
  SCENE_IMAGES,
  STICKER_OPTIONS,
  TRENDING_COLLECTIONS,
};

const ALL_BRIEFS = [
  ...CATALOG_PART_1,
  ...CATALOG_PART_2,
  ...CATALOG_PART_3,
  ...CATALOG_PART_4,
];

function compileCatalog(): DiscoverFrameTemplate[] {
  const templates: DiscoverFrameTemplate[] = [];
  let seed = 1;

  for (const brief of ALL_BRIEFS) {
    brief.items.forEach((item, idx) => {
      const palette = brief.palettes[idx % brief.palettes.length];
      const rotatedImages = [
        ...brief.images.slice(idx % brief.images.length),
        ...brief.images.slice(0, idx % brief.images.length),
      ];
      const secondaryCats = brief.secondaryPool
        .filter((_, sIdx) => (idx + sIdx) % 2 === 0)
        .slice(0, 2);

      const recipe: FrameBlueprintRecipe = {
        id: `df-${brief.category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${item.slug}`,
        name: item.name,
        archetype: item.archetype,
        primaryCategory: brief.category,
        secondaryCategories: secondaryCats,
        subMood: item.subMood,
        feelingTheme: item.feelingTheme,
        featuredCaption: item.featuredCaption || item.titleText,
        tags: item.tags,
        description: item.description,
        decorativeStyle: item.decorativeStyle,
        images: rotatedImages,
        titleText: item.titleText,
        subtitleText: item.subtitleText,
        bgColor: item.bgColor ?? palette.bg,
        pattern: item.pattern ?? palette.pattern,
        borderColor: item.borderColor ?? palette.border,
        textColor: item.textColor ?? palette.text,
        accentColor: item.accentColor ?? palette.accent,
        stickers: item.stickers,
        musicMeta: item.musicMeta,
        trending: item.trending,
        recentlyAdded: item.recentlyAdded,
        popularity: item.trending ? 96 + (idx % 4) : 82 + ((seed + idx) % 13),
      };

      templates.push(buildTemplateFromRecipe(recipe, seed));
      seed += 1;
    });
  }

  // Interleave templates across the 12 master categories so the Discover feed stays diverse
  const buckets = new Map<FrameCategoryId, DiscoverFrameTemplate[]>();
  for (const tpl of templates) {
    const primary = tpl.categories[0];
    const list = buckets.get(primary) || [];
    list.push(tpl);
    buckets.set(primary, list);
  }

  const interleaved: DiscoverFrameTemplate[] = [];
  const bucketLists = Array.from(buckets.values());
  const maxLen = Math.max(...bucketLists.map((b) => b.length), 0);

  for (let round = 0; round < maxLen; round++) {
    for (const list of bucketLists) {
      if (list[round]) {
        interleaved.push(list[round]);
      }
    }
  }

  return interleaved;
}

export const DISCOVER_FRAME_TEMPLATES: DiscoverFrameTemplate[] = compileCatalog();

export interface FeelingFrameCollection {
  theme: CaptionFeelingTheme;
  tagline: string;
  sampleCaptions: string[];
  frames: DiscoverFrameTemplate[];
}

export const FRAMES_WITH_FEELING: FeelingFrameCollection[] =
  CAPTION_FEELING_THEMES.map((meta) => {
    const matches = DISCOVER_FRAME_TEMPLATES.filter(
      (t) => t.feelingTheme === meta.theme
    );
    const fallback = DISCOVER_FRAME_TEMPLATES.filter((t) =>
      t.categories.some((c) => meta.preferredCategories.includes(c))
    );
    const pool = matches.length >= 6 ? matches : [...matches, ...fallback];
    const seen = new Set<string>();
    const unique: DiscoverFrameTemplate[] = [];
    for (const t of pool) {
      if (!seen.has(t.id)) {
        seen.add(t.id);
        unique.push(t);
      }
      if (unique.length >= 12) break;
    }

    return {
      theme: meta.theme,
      tagline: meta.tagline,
      sampleCaptions: meta.captions.slice(0, 6),
      frames: unique,
    };
  });

export function getRelatedFrames(
  template: DiscoverFrameTemplate,
  limit = 4
): DiscoverFrameTemplate[] {
  return DISCOVER_FRAME_TEMPLATES.filter((t) => t.id !== template.id)
    .map((candidate) => {
      let score = 0;
      if (candidate.subMood === template.subMood) score += 10;
      if (candidate.feelingTheme && candidate.feelingTheme === template.feelingTheme)
        score += 6;
      if (candidate.categories[0] === template.categories[0]) score += 8;
      else if (candidate.categories.some((c) => template.categories.includes(c)))
        score += 4;
      if (candidate.layoutType === template.layoutType) score += 3;
      const sharedTags = candidate.tags.filter((tag) =>
        template.tags.includes(tag)
      ).length;
      score += sharedTags * 3;
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score || b.candidate.popularity - a.candidate.popularity)
    .slice(0, limit)
    .map((item) => item.candidate);
}

/** Extensible registry helper for adding custom frame recipes dynamically */
export function createCustomFrameTemplate(
  recipe: FrameBlueprintRecipe
): DiscoverFrameTemplate {
  return buildTemplateFromRecipe(recipe, DISCOVER_FRAME_TEMPLATES.length + 1);
}
