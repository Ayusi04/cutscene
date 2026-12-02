import {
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
import { BRIEFS_A } from './frameRecipesA';
import { BRIEFS_B } from './frameRecipesB';
import { BRIEFS_C } from './frameRecipesC';

export {
  FRAME_BACKGROUND_SWATCHES,
  FRAME_CATEGORY_LIST,
  SCENE_IMAGES,
  STICKER_OPTIONS,
  TRENDING_COLLECTIONS,
};

const ALL_BRIEFS = [...BRIEFS_A, ...BRIEFS_B, ...BRIEFS_C];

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
      const secondaryCats = brief.secondaryPool.filter(
        (_, sIdx) => (idx + sIdx) % 2 === 0
      ).slice(0, 2);

      const recipe: FrameBlueprintRecipe = {
        id: `df-${brief.category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${item.slug}`,
        name: item.name,
        archetype: item.archetype,
        primaryCategory: brief.category,
        secondaryCategories: secondaryCats,
        tags: item.tags,
        description: item.description,
        decorativeStyle: item.decorativeStyle,
        images: rotatedImages,
        titleText: item.titleText,
        subtitleText: item.subtitleText,
        bgColor: (item as { bgColor?: string }).bgColor ?? palette.bg,
        pattern: (item as { pattern?: FrameBlueprintRecipe['pattern'] }).pattern ?? palette.pattern,
        borderColor: (item as { borderColor?: string }).borderColor ?? palette.border,
        textColor: (item as { textColor?: string }).textColor ?? palette.text,
        accentColor: (item as { accentColor?: string }).accentColor ?? palette.accent,
        stickers: item.stickers,
        musicMeta: item.musicMeta,
        trending: item.trending,
        popularity: item.trending ? 96 + (idx % 4) : 82 + ((seed + idx) % 13),
      };

      templates.push(buildTemplateFromRecipe(recipe, seed));
      seed += 1;
    });
  }

  // Interleave templates across categories so initial Discover scroll shows vibrant variety immediately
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

/** Extensible registry helper for adding more frame recipes dynamically */
export function createCustomFrameTemplate(
  recipe: FrameBlueprintRecipe
): DiscoverFrameTemplate {
  return buildTemplateFromRecipe(recipe, DISCOVER_FRAME_TEMPLATES.length + 1);
}
