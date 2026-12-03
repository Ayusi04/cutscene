import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Film, Layers, Sparkles, Wand2 } from 'lucide-react';
import { SCENE_IMAGES } from '../data/frameArchetypes';
import { EditorialPhoto, StickerGraphic } from './EditorialArtwork';
import { MagneticButton, TactileButton } from './InteractiveMotion';

interface HowItWorksSectionProps {
  onExploreFrames: () => void;
  onBrowseMoods: () => void;
  onStartCreating: () => void;
}

export const HowItWorksSection: React.FC<HowItWorksSectionProps> = ({
  onExploreFrames,
  onBrowseMoods,
  onStartCreating,
}) => {
  const prefersReduced = useReducedMotion();

  const steps = [
    {
      num: '01',
      title: 'Discover',
      description: 'Explore unlimited creative frames.',
      detail:
        'Browse Polaroids, 35mm film strips, pressed-flower spreads, vintage postcards, and minimal editorial mats.',
      actionLabel: 'Browse Gallery',
      onAction: onExploreFrames,
      visual: (
        <div className="relative h-36 flex items-center justify-center">
          <div className="w-20 aspect-[3/4] rounded-lg bg-[#FFFEFA] p-1.5 border border-[#DDD5C7] shadow-sm -rotate-12 -translate-x-8 translate-y-1">
            <EditorialPhoto
              src={SCENE_IMAGES.amalfiTravel}
              alt="Travel frame preview"
              className="w-full h-full object-cover rounded"
            />
          </div>
          <div className="w-24 aspect-[3/4] rounded-lg bg-[#FFFEFA] p-1.5 pb-4 border border-[#DDD5C7] shadow-md z-10 -translate-y-1">
            <EditorialPhoto
              src={SCENE_IMAGES.heroParis}
              alt="Editorial frame preview"
              className="w-full h-full object-cover rounded"
            />
          </div>
          <div className="w-20 aspect-[3/4] rounded-lg bg-[#FFFEFA] p-1.5 border border-[#DDD5C7] shadow-sm rotate-12 translate-x-8 translate-y-2">
            <EditorialPhoto
              src={SCENE_IMAGES.koreanCafe}
              alt="Cafe frame preview"
              className="w-full h-full object-cover rounded"
            />
          </div>
        </div>
      ),
    },
    {
      num: '02',
      title: 'Select',
      description: 'Choose a frame that matches your mood.',
      detail:
        'Filter effortlessly by occasion, color palette, layout silhouette, or let a caption guide you to the right mood.',
      actionLabel: 'Explore Aesthetics',
      onAction: onBrowseMoods,
      visual: (
        <div className="relative h-36 flex items-center justify-center">
          <div className="w-48 rounded-2xl bg-[#F8F6F0] border border-[#DDD5C7] p-3 shadow-sm flex items-center gap-3">
            <div className="w-16 h-20 rounded-xl overflow-hidden border border-[#DDD5C7] shrink-0">
              <EditorialPhoto
                src={SCENE_IMAGES.mirrorCoquette}
                alt="Soft dreamy mood preview"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-2 flex-1 text-left">
              <p className="font-display text-sm text-[#302C2A] leading-tight">
                Soft Linen &amp; Lavender
              </p>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="w-4 h-4 rounded-full bg-[#EFE9DC] border border-[#DDD5C7]" />
                <span className="w-4 h-4 rounded-full bg-[#E7DFE9] border border-[#C6B8CD]" />
                <span className="w-4 h-4 rounded-full bg-[#DFE7E0] border border-[#A8B9AB]" />
                <span className="w-4 h-4 rounded-full bg-[#4A5F5C]" />
              </div>
              <p className="font-decorative italic text-xs text-[#6C635E]">
                Matches your memory
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      num: '03',
      title: 'Create',
      description: 'Add your photos and customise your design.',
      detail:
        'Drop in your photos, tweak borders, add handwritten captions and botanical stickers, and download in crisp detail.',
      actionLabel: 'Open Studio',
      onAction: onStartCreating,
      visual: (
        <div className="relative h-36 flex items-center justify-center">
          <div className="relative w-36 bg-[#FFFEFA] p-2.5 pb-6 rounded-xl border border-[#DDD5C7] shadow-md rotate-2">
            <StickerGraphic
              id="tape-pink"
              className="w-12 h-4 absolute -top-2 left-1/2 -translate-x-1/2 z-10"
            />
            <div className="aspect-[4/3] rounded-lg overflow-hidden">
              <EditorialPhoto
                src={SCENE_IMAGES.flowerGarden}
                alt="Customised scrapbook creation"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="font-decorative italic text-xs text-[#302C2A] text-center mt-1.5">
              golden afternoon ✦
            </p>
          </div>
        </div>
      ),
    },
  ];

  return (
    <section
      id="how-it-works"
      className="py-16 sm:py-20 border-t border-[#DDD5C7] bg-[#F8F6F0]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-xl mb-10 sm:mb-12"
        >
          <p className="font-ui text-xs font-semibold tracking-[0.14em] uppercase text-[#4A5F5C]">
            How It Works
          </p>
          <h2 className="font-display text-3xl sm:text-4xl text-[#302C2A] mt-1.5 text-balance">
            From camera roll to keepsake in three quiet steps.
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step, idx) => (
            <motion.div
              key={step.num}
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.52,
                delay: idx * 0.1,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={prefersReduced ? undefined : { y: -4 }}
              className="group bg-[#FFFEFA] rounded-3xl border border-[#DDD5C7] p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-[0_4px_20px_rgba(48,44,42,0.035)] hover:shadow-[0_14px_34px_rgba(74,95,92,0.1)] transition-shadow"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-display text-2xl text-[#4A5F5C] tabular-nums">
                    {step.num}
                  </span>
                  <span className="font-ui text-xs text-[#6C635E]">
                    Step {idx + 1} of 3
                  </span>
                </div>

                <div className="rounded-2xl bg-[#EFE9DC]/45 border border-[#DDD5C7]/60 px-3 py-2 mb-5 overflow-hidden">
                  {step.visual}
                </div>

                <h3 className="font-display text-2xl text-[#302C2A]">
                  {step.num} — {step.title}
                </h3>
                <p className="font-ui text-sm font-medium text-[#4A5F5C] mt-1.5">
                  {step.description}
                </p>
                <p className="font-body text-sm text-[#6C635E] mt-2 leading-relaxed">
                  {step.detail}
                </p>
              </div>

              <TactileButton
                type="button"
                tapScale={0.96}
                rippleTone="sage"
                onClick={step.onAction}
                className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F8F6F0] hover:bg-[#DFE7E0]/70 border border-[#DDD5C7] font-ui text-xs font-semibold text-[#302C2A] cursor-pointer transition-colors"
              >
                <span>{step.actionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#4A5F5C] transition-transform group-hover:translate-x-0.5" />
              </TactileButton>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

interface FinalCtaSectionProps {
  onStartCreating: () => void;
  onExploreCutscene: () => void;
  onOpenCaptionMatcher: () => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({
  onStartCreating,
  onExploreCutscene,
  onOpenCaptionMatcher,
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-8 border-t border-[#DDD5C7] bg-[#F8F6F0]">
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 20 }}
        whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative max-w-[1180px] mx-auto rounded-[2rem] bg-[#FFFEFA] border border-[#DDD5C7] px-6 sm:px-14 py-14 sm:py-20 overflow-hidden shadow-[0_14px_44px_rgba(48,44,42,0.055)]"
      >
        {/* Soft Sage & Lavender Ambient Wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full blur-3xl opacity-55"
          style={{ background: 'rgba(231, 223, 233, 0.72)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full blur-3xl opacity-50"
          style={{ background: 'rgba(223, 231, 224, 0.78)' }}
        />

        {/* Floating Corner Mini Frames on Desktop */}
        <motion.div
          aria-hidden="true"
          animate={prefersReduced ? undefined : { y: [0, -6, 0], rotate: [-8, -6, -8] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden lg:block absolute top-9 left-10 w-28 bg-[#FFFEFA] p-2 pb-4 rounded-xl border border-[#DDD5C7] shadow-md -rotate-6"
        >
          <div className="aspect-[4/5] rounded-lg overflow-hidden">
            <EditorialPhoto
              src={SCENE_IMAGES.coupleGolden}
              alt=""
              className="w-full h-full object-cover"
            />
          </div>
        </motion.div>

        <motion.div
          aria-hidden="true"
          animate={prefersReduced ? undefined : { y: [0, 6, 0], rotate: [7, 5, 7] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden lg:block absolute bottom-9 right-10 w-28 bg-[#FFFEFA] p-2 pb-4 rounded-xl border border-[#DDD5C7] shadow-md rotate-6"
        >
          <div className="aspect-square rounded-lg overflow-hidden">
            <EditorialPhoto
              src={SCENE_IMAGES.birthdayCake}
              alt=""
              className="w-full h-full object-cover"
            />
          </div>
        </motion.div>

        <div className="relative z-10 max-w-xl mx-auto text-center">
          <p className="font-decorative italic text-lg sm:text-xl text-[#5D4F63] mb-2">
            Every detail, preserved
          </p>
          <h2 className="font-display text-3xl sm:text-5xl text-[#302C2A] leading-[1.1] text-balance">
            Your Memories Deserve a Little Magic.
          </h2>
          <p className="font-body text-sm sm:text-base text-[#6C635E] mt-4 leading-relaxed">
            Find the frame. Set the mood. Create something beautiful.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <MagneticButton
              type="button"
              rippleTone="light"
              hoverScale={1.03}
              tapScale={0.96}
              onClick={onStartCreating}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[#4A5F5C] hover:bg-[#3A4D4A] text-[#FAF8F4] font-ui text-sm font-semibold shadow-[0_10px_26px_rgba(74,95,92,0.22)] cursor-pointer transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>Start Creating</span>
              <ArrowRight className="w-4 h-4" />
            </MagneticButton>

            <MagneticButton
              type="button"
              rippleTone="lavender"
              hoverScale={1.02}
              tapScale={0.96}
              onClick={onExploreCutscene}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-[#EFE9DC]/75 hover:bg-[#EFE9DC] text-[#302C2A] border border-[#DDD5C7] font-ui text-sm font-semibold cursor-pointer transition-colors"
            >
              <Film className="w-4 h-4 text-[#4A5F5C]" />
              <span>Watch 36-Frame Reel</span>
            </MagneticButton>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-ui text-[#6C635E]">
            <button
              type="button"
              onClick={onOpenCaptionMatcher}
              className="inline-flex items-center gap-1.5 hover:text-[#4A5F5C] cursor-pointer transition-colors"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Match from a Caption</span>
            </button>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>High-res export &amp; auto-saved drafts</span>
            </span>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
