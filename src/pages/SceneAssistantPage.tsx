import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  Copy,
  Frame,
  Loader2,
  Music,
  Palette,
  Sliders,
  Sparkles,
  Sticker,
  Type as TypeIcon,
  Upload,
} from 'lucide-react';
import { GENERATED_SCENES } from '../data/inspirations';
import { NavPage, SceneAnalysisResult } from '../types/cutscene';
import { StudioSubNav } from '../components/StudioSubNav';
import { analyzeSceneWithAI } from '../services/sceneApi';
import { fileToDataUrl } from '../utils/canvasExport';

interface SceneAssistantPageProps {
  onApplyFilter: (filterId: string, imageUrl?: string) => void;
  onApplyFrame: (frameId: string, imageUrl?: string) => void;
  onNavigate: (page: NavPage) => void;
}

async function urlToBase64(url: string): Promise<{ base64: string; mimeType: string }> {
  const res = await fetch(url);
  const blob = await res.blob();
  const mimeType = blob.type || 'image/jpeg';
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ base64: String(reader.result || ''), mimeType });
    reader.onerror = () => reject(new Error('Failed to load sample image.'));
    reader.readAsDataURL(blob);
  });
}

export const SceneAssistantPage: React.FC<SceneAssistantPageProps> = ({
  onApplyFilter,
  onApplyFrame,
  onNavigate,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string>(GENERATED_SCENES.coquetteTea);
  const [uploadedMime, setUploadedMime] = useState<string>('image/jpeg');
  const [moodNotes, setMoodNotes] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<SceneAnalysisResult | null>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    setPreviewUrl(dataUrl);
    setUploadedMime(file.type || 'image/jpeg');
    setErrorMsg(null);
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setErrorMsg(null);
    try {
      let imageBase64 = previewUrl;
      let mimeType = uploadedMime;

      if (previewUrl && !previewUrl.startsWith('data:')) {
        const converted = await urlToBase64(previewUrl);
        imageBase64 = converted.base64;
        mimeType = converted.mimeType;
      }

      const data = await analyzeSceneWithAI({
        imageBase64,
        mimeType,
        moodNotes,
      });
      setResult(data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to analyze this scene right now.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const copyValue = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 1600);
  };

  return (
    <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-8 pt-8 pb-24 md:pb-16">
      <StudioSubNav active="scene-assistant" onNavigate={onNavigate} />

      {/* Header */}
      <div className="pb-6 border-b border-[#E8D7C9]">
        <p className="font-decorative italic text-lg text-[#572632] mb-1">
          Scene Assistant · Visual Direction
        </p>
        <h1 className="font-display text-3xl sm:text-5xl text-[#261B1D]">
          Turn any photograph into a story.
        </h1>
        <p className="font-body text-sm sm:text-base text-[#261B1D]/70 mt-2 max-w-2xl">
          Upload a photograph or select a sample scene to receive tailored aesthetic matching,
          film filter recipes, frames, colour palettes, song pairings, captions, and stickers.
        </p>
      </div>

      {/* Upload & Input Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 items-start">
        <div className="lg:col-span-5 bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-5 sm:p-6 shadow-[0_4px_20px_rgba(53,44,42,0.04)] space-y-5">
          <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#FAF7F0] border border-dashed border-[#352C2A]/25">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Scene selected for analysis"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                <Upload className="w-6 h-6 text-[#352C2A]/50 mb-2" />
                <p className="font-ui text-xs text-[#352C2A]/70">
                  Upload a photograph to inspect its mood
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF7F0]/95 hover:bg-[#FFFFFF] text-[#352C2A] font-ui text-xs font-semibold shadow-sm cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Photo</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
            />
          </div>

          {/* Quick sample buttons */}
          <div>
            <p className="font-ui text-xs font-semibold text-[#352C2A]/70 mb-2">
              Or test with a curated scene:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Coquette Tea', url: GENERATED_SCENES.coquetteTea },
                { label: 'Amalfi Coast', url: GENERATED_SCENES.amalfiTravel },
                { label: 'Dark Study', url: GENERATED_SCENES.darkAcademia },
                { label: 'Y2K Digicam', url: GENERATED_SCENES.y2kFlash },
                { label: 'Minimal Arch', url: GENERATED_SCENES.minimalArch },
              ].map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => {
                    setPreviewUrl(s.url);
                    setUploadedMime('image/jpeg');
                  }}
                  className={`px-2.5 py-1.5 rounded-lg font-ui text-xs cursor-pointer transition-colors ${
                    previewUrl === s.url
                      ? 'bg-[#352C2A] text-[#FAF7F0]'
                      : 'bg-[#FAF7F0] text-[#352C2A]/75 hover:bg-[#E8C9CC]/30'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-ui text-xs font-semibold text-[#352C2A]/75 mb-1.5">
              Optional Context or Feeling
            </label>
            <textarea
              rows={3}
              value={moodNotes}
              onChange={(e) => setMoodNotes(e.target.value)}
              placeholder="e.g., Sunday morning train ride, feeling nostalgic and warm..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-[#352C2A]/15 font-body text-sm text-[#352C2A] placeholder:text-[#352C2A]/45 focus:outline-none focus:ring-2 focus:ring-[#352C2A]/20"
            />
          </div>

          <button
            type="button"
            disabled={isAnalyzing}
            onClick={handleAnalyze}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#572632] hover:bg-[#572632]/90 disabled:opacity-60 text-[#FAF4F0] font-ui text-sm font-semibold transition-colors cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing Scene...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Analyze Scene</span>
              </>
            )}
          </button>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-[#E8C9CC]/40 border border-[#352C2A]/20 flex items-start gap-2.5 text-xs font-body text-[#352C2A]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Right: Recommendation Cards */}
        <div className="lg:col-span-7">
          {!result ? (
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-8 sm:p-10">
              <p className="font-decorative italic text-xl text-[#352C2A]/75 mb-2">
                Creative Direction Preview
              </p>
              <h2 className="font-display text-2xl text-[#352C2A] mb-3">
                What Scene Assistant curates for your photograph
              </h2>
              <p className="font-body text-sm text-[#352C2A]/70 mb-6">
                Once you click Analyze Scene, you will receive a complete magazine-style
                creative sheet tailored to your frame:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  {
                    icon: Sparkles,
                    title: 'Matching Aesthetic',
                    desc: 'Identifies the visual era, texture, and editorial mood.',
                    bg: 'bg-[#FAF7F0]',
                  },
                  {
                    icon: Sliders,
                    title: 'Suitable Filters',
                    desc: 'Film preset recipes ready to apply in Create.',
                    bg: 'bg-[#F2E6B9]/40',
                  },
                  {
                    icon: Frame,
                    title: 'Recommended Frames',
                    desc: 'Matching Polaroid, film, or monograph borders.',
                    bg: 'bg-[#E8C9CC]/35',
                  },
                  {
                    icon: Palette,
                    title: 'Colour Palette',
                    desc: 'Five harmonious hex swatches extracted from your scene.',
                    bg: 'bg-[#C9D5C2]/40',
                  },
                  {
                    icon: Music,
                    title: 'Song Recommendations',
                    desc: 'Curated tracks that match the tempo and lighting.',
                    bg: 'bg-[#DCD5EE]/45',
                  },
                  {
                    icon: TypeIcon,
                    title: 'Captions & Stickers',
                    desc: 'Editorial captions and tactile sticker placements.',
                    bg: 'bg-[#FAF7F0]',
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.title}
                      className={`p-4 rounded-xl border border-[#352C2A]/8 ${card.bg}`}
                    >
                      <Icon className="w-4 h-4 text-[#352C2A] mb-2" />
                      <h3 className="font-display text-base text-[#352C2A]">
                        {card.title}
                      </h3>
                      <p className="font-body text-xs text-[#352C2A]/70 mt-1">
                        {card.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="space-y-5"
            >
              {/* Matching Aesthetic */}
              <div className="bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-6">
                <p className="font-ui text-xs text-[#352C2A]/60 mb-1">
                  Matching Aesthetic
                </p>
                <h2 className="font-display text-3xl text-[#352C2A]">
                  {result.matchingAesthetic.name}
                </h2>
                <p className="font-decorative italic text-lg text-[#352C2A]/80 mt-1">
                  {result.matchingAesthetic.tagline}
                </p>
                <p className="font-body text-sm text-[#352C2A]/75 mt-2.5 leading-relaxed">
                  {result.matchingAesthetic.description}
                </p>
              </div>

              {/* Colour Palette */}
              <div className="bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Palette className="w-4 h-4 text-[#352C2A]" />
                  <h3 className="font-display text-xl text-[#352C2A]">Colour Palette</h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {result.colourPalette.map((sw) => (
                    <button
                      key={sw.hex}
                      type="button"
                      onClick={() => copyValue(sw.hex)}
                      className="text-left group cursor-pointer"
                    >
                      <div
                        className="h-14 rounded-xl border border-[#352C2A]/12 mb-1.5"
                        style={{ backgroundColor: sw.hex }}
                      />
                      <p className="font-ui text-xs font-medium text-[#352C2A] truncate">
                        {sw.name}
                      </p>
                      <p className="font-mono text-[11px] text-[#352C2A]/55 tabular-nums">
                        {copiedText === sw.hex ? 'Copied' : sw.hex}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Suitable Filters & Recommended Frames */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Sliders className="w-4 h-4 text-[#352C2A]" />
                    <h3 className="font-display text-xl text-[#352C2A]">
                      Suitable Filters
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {result.suitableFilters.map((f, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-[#FAF7F0] border border-[#352C2A]/8"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-ui text-xs font-semibold text-[#352C2A]">
                            {f.name}
                          </p>
                          <button
                            type="button"
                            onClick={() => onApplyFilter(f.presetId, previewUrl)}
                            className="px-2.5 py-1 rounded-lg bg-[#352C2A] text-[#FAF7F0] font-ui text-[11px] font-semibold cursor-pointer"
                          >
                            Apply
                          </button>
                        </div>
                        <p className="font-body text-xs text-[#352C2A]/70 mt-1">
                          {f.recipe}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Frame className="w-4 h-4 text-[#352C2A]" />
                    <h3 className="font-display text-xl text-[#352C2A]">
                      Recommended Frames
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {result.recommendedFrames.map((fr, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-[#FAF7F0] border border-[#352C2A]/8"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-ui text-xs font-semibold text-[#352C2A]">
                            {fr.name}
                          </p>
                          <button
                            type="button"
                            onClick={() => onApplyFrame(fr.frameId, previewUrl)}
                            className="px-2.5 py-1 rounded-lg bg-[#E8C9CC] text-[#352C2A] font-ui text-[11px] font-semibold cursor-pointer"
                          >
                            Open Frame
                          </button>
                        </div>
                        <p className="font-body text-xs text-[#352C2A]/70 mt-1">
                          {fr.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Songs & Stickers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Music className="w-4 h-4 text-[#352C2A]" />
                    <h3 className="font-display text-xl text-[#352C2A]">
                      Song Pairings
                    </h3>
                  </div>
                  <div className="space-y-2.5">
                    {result.songs.map((song, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-[#DCD5EE]/35 border border-[#352C2A]/8"
                      >
                        <p className="font-ui text-xs font-semibold text-[#352C2A]">
                          {song.title} · {song.artist}
                        </p>
                        <p className="font-body text-xs text-[#352C2A]/70 mt-0.5">
                          {song.mood}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Sticker className="w-4 h-4 text-[#352C2A]" />
                    <h3 className="font-display text-xl text-[#352C2A]">
                      Sticker Accents
                    </h3>
                  </div>
                  <div className="space-y-2.5">
                    {result.stickers.map((st, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-[#F2E6B9]/40 border border-[#352C2A]/8"
                      >
                        <p className="font-ui text-xs font-semibold text-[#352C2A]">
                          {st.name}
                        </p>
                        <p className="font-body text-xs text-[#352C2A]/70 mt-0.5">
                          {st.placement}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Captions */}
              <div className="bg-[#FFFFFF] rounded-2xl border border-[#352C2A]/10 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <TypeIcon className="w-4 h-4 text-[#352C2A]" />
                  <h3 className="font-display text-xl text-[#352C2A]">
                    Curated Captions
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {result.captions.map((cap, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => copyValue(cap.text)}
                      className="text-left p-4 rounded-xl bg-[#FAF7F0] hover:bg-[#E8C9CC]/25 border border-[#352C2A]/10 transition-colors cursor-pointer flex items-start justify-between gap-3"
                    >
                      <div>
                        <p className="font-ui text-[11px] font-semibold text-[#352C2A]/60 mb-1">
                          {cap.tone}
                        </p>
                        <p className="font-decorative italic text-base text-[#352C2A]">
                          “{cap.text}”
                        </p>
                      </div>
                      <span className="text-[#352C2A]/60 shrink-0 mt-1">
                        {copiedText === cap.text ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};
