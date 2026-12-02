import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildListenLinks(title: string, artist: string) {
  const q = encodeURIComponent(`${title} ${artist}`.trim());
  return {
    spotifyUrl: `https://open.spotify.com/search/${q}`,
    youtubeMusicUrl: `https://music.youtube.com/search?q=${q}`,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  app.post('/api/frame-story-assist', async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Gemini API key is not configured yet. Add GEMINI_API_KEY in Settings > Secrets to generate AI captions and song pairings.',
        });
        return;
      }

      const { frameName, category, aesthetic, description } = req.body as {
        frameName?: string;
        category?: string;
        aesthetic?: string;
        description?: string;
      };

      const prompt = [
        `Frame name: "${frameName || 'Aesthetic Photo Frame'}"`,
        `Categories: "${category || 'Pinterest Aesthetic'}"`,
        `Visual style: "${aesthetic || 'Dreamy editorial'}"`,
        description ? `Frame note: "${description}"` : '',
        'Generate 7 distinct social media captions—exactly ONE for each required style: "Aesthetic", "Cute", "Classy", "Nonchalant", "Funny", "Poetic", and "Short and minimal". Keep each caption effortless, natural, and ready to post.',
        'Generate 6 matching song recommendations mixing Indian and International tracks (at least 2 Indian and at least 2 International) that genuinely fit this frame aesthetic and mood. Return real song titles and artists only. Do NOT include any song lyrics.',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are the creative copywriter and music curator for CUTSCENE ("A little space for pretty pictures."). ' +
            'Write tasteful, Pinterest-worthy captions without hashtags or cringe clichés, strictly matching each requested tone. ' +
            'Curate real, evocative Indian (Hindi indie, Bollywood acoustic, retro, Sufi-pop, or Punjabi chill) and International (indie, dreamy pop, vintage jazz, R&B, lo-fi) songs. Never output lyrics.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              captions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    style: {
                      type: Type.STRING,
                      enum: [
                        'Aesthetic',
                        'Cute',
                        'Classy',
                        'Nonchalant',
                        'Funny',
                        'Poetic',
                        'Short and minimal',
                      ],
                    },
                    text: { type: Type.STRING },
                  },
                  required: ['style', 'text'],
                },
              },
              songs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    artist: { type: Type.STRING },
                    mood: { type: Type.STRING },
                    origin: {
                      type: Type.STRING,
                      enum: ['Indian', 'International'],
                    },
                  },
                  required: ['title', 'artist', 'mood', 'origin'],
                },
              },
            },
            required: ['captions', 'songs'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'Gemini returned an empty response. Please try again.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        captions?: Array<{ style: string; text: string }>;
        songs?: Array<{
          title: string;
          artist: string;
          mood: string;
          origin: 'Indian' | 'International';
        }>;
      };

      const songsWithLinks = (parsed.songs || []).map((song) => ({
        title: song.title,
        artist: song.artist,
        mood: song.mood,
        origin: song.origin === 'Indian' ? 'Indian' : 'International',
        ...buildListenLinks(song.title, song.artist),
      }));

      res.json({
        captions: parsed.captions || [],
        songs: songsWithLinks,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unexpected server error.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/caption-to-frame', async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Gemini API key not configured.',
        });
        return;
      }

      const { caption, photoCountFilter } = req.body as {
        caption?: string;
        photoCountFilter?: string;
      };

      const cleaned = (caption || '').trim();
      if (!cleaned) {
        res.status(400).json({ error: 'Caption is required.' });
        return;
      }

      const prompt = [
        `User caption: "${cleaned}"`,
        photoCountFilter && photoCountFilter !== 'any'
          ? `Preferred photo slots: ${photoCountFilter}`
          : '',
        'Analyze the emotional tone, aesthetic, and visual setting implied by this caption, and recommend the best matching photo frame categories, layout types, search keywords, and 5 alternative tasteful captions.',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are the visual curator for CUTSCENE, an editorial photo-frame discovery studio. Map captions accurately to aesthetic mood themes, categories, and layouts without hashtags.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedFeeling: {
                type: Type.STRING,
                enum: [
                  'Love & Romance',
                  'Friendship',
                  'Self-Love & Personal',
                  'Photo Dump & Random',
                  'Birthday',
                  'Travel',
                  'Nostalgic & Deep',
                  'Attitude & Confidence',
                ],
              },
              matchedMood: { type: Type.STRING },
              recommendedCategories: {
                type: Type.ARRAY,
                items: {
                  type: Type.STRING,
                  enum: [
                    'Soft & Aesthetic',
                    'Scrapbook & Journal',
                    'Photo Dump',
                    'Vintage & Retro',
                    'Flowers & Nature',
                    'Friendship & Memories',
                    'Birthday & Celebration',
                    'Love & Special Moments',
                    'Travel & Adventure',
                    'Ethnic & Indian Aesthetic',
                    'Editorial & Creative',
                    'Dark & Experimental',
                  ],
                },
              },
              preferredLayouts: {
                type: Type.ARRAY,
                items: {
                  type: Type.STRING,
                  enum: [
                    'polaroid',
                    'torn-paper',
                    'film-strip',
                    'scrapbook',
                    'magazine',
                    'newspaper',
                    'collage',
                    'memory-wall',
                    'postcard',
                    'boarding-pass',
                    'minimal',
                    'editorial',
                    'grid',
                    'story',
                    'music-card',
                    'camera-viewfinder',
                    'retro-window',
                    'love-letter',
                    'film-poster',
                    'moodboard',
                  ],
                },
              },
              keywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              alternativeCaptions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              'detectedFeeling',
              'matchedMood',
              'recommendedCategories',
              'preferredLayouts',
              'keywords',
              'alternativeCaptions',
            ],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty AI response.' });
        return;
      }
      res.json(JSON.parse(rawText));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to match caption.';
      res.status(500).json({ error: message });
    }
  });

  type MoodStation =
    | 'Bedroom Pop'
    | 'Ethereal & Nostalgic'
    | 'Vintage & Romantic'
    | 'Cozy Indian Indie';

  interface CuratedTrackSeed {
    id: string;
    query: string;
    fallbackTitle: string;
    fallbackArtist: string;
    vibe: string;
    moodStation: MoodStation;
  }

  interface ResolvedBackgroundTrack {
    id: string;
    title: string;
    artist: string;
    vibe: string;
    moodStation: MoodStation;
    previewUrl: string;
    artworkUrl: string;
    appleMusicUrl: string;
  }

  const CURATED_TRACK_SEEDS: CuratedTrackSeed[] = [
    // Bedroom Pop
    {
      id: 'track-glue-song',
      query: 'Glue Song beabadoobee',
      fallbackTitle: 'Glue Song',
      fallbackArtist: 'beabadoobee',
      vibe: 'Soft Indie Pop',
      moodStation: 'Bedroom Pop',
    },
    {
      id: 'track-sofia',
      query: 'Sofia Clairo',
      fallbackTitle: 'Sofia',
      fallbackArtist: 'Clairo',
      vibe: 'Bedroom Pop',
      moodStation: 'Bedroom Pop',
    },
    {
      id: 'track-perfect-pair',
      query: 'the perfect pair beabadoobee',
      fallbackTitle: 'the perfect pair',
      fallbackArtist: 'beabadoobee',
      vibe: 'Mellow Indie Pop',
      moodStation: 'Bedroom Pop',
    },
    {
      id: 'track-seasons',
      query: 'seasons wave to earth',
      fallbackTitle: 'seasons',
      fallbackArtist: 'wave to earth',
      vibe: 'Dreamy Bedroom Indie',
      moodStation: 'Bedroom Pop',
    },
    // Ethereal & Nostalgic
    {
      id: 'track-sweet',
      query: 'Sweet Cigarettes After Sex',
      fallbackTitle: 'Sweet',
      fallbackArtist: 'Cigarettes After Sex',
      vibe: 'Ethereal Dream Pop',
      moodStation: 'Ethereal & Nostalgic',
    },
    {
      id: 'track-show-me-how',
      query: 'Show Me How Men I Trust',
      fallbackTitle: 'Show Me How',
      fallbackArtist: 'Men I Trust',
      vibe: 'Dream Pop',
      moodStation: 'Ethereal & Nostalgic',
    },
    {
      id: 'track-fade-into-you',
      query: 'Fade Into You Mazzy Star',
      fallbackTitle: 'Fade into You',
      fallbackArtist: 'Mazzy Star',
      vibe: 'Nostalgic Dream Pop',
      moodStation: 'Ethereal & Nostalgic',
    },
    {
      id: 'track-every-summertime',
      query: 'Every Summertime NIKI',
      fallbackTitle: 'Every Summertime',
      fallbackArtist: 'NIKI',
      vibe: 'Nostalgic Indie Pop',
      moodStation: 'Ethereal & Nostalgic',
    },
    // Vintage & Romantic
    {
      id: 'track-from-the-start',
      query: 'From The Start Laufey',
      fallbackTitle: 'From The Start',
      fallbackArtist: 'Laufey',
      vibe: 'Vintage Bossa Pop',
      moodStation: 'Vintage & Romantic',
    },
    {
      id: 'track-birds-of-a-feather',
      query: 'Birds of a Feather Billie Eilish',
      fallbackTitle: 'BIRDS OF A FEATHER',
      fallbackArtist: 'Billie Eilish',
      vibe: 'Soft Romantic Pop',
      moodStation: 'Vintage & Romantic',
    },
    {
      id: 'track-carino',
      query: 'Carino The Marias',
      fallbackTitle: 'Cariño',
      fallbackArtist: 'The Marías',
      vibe: 'Velvet Indie Romance',
      moodStation: 'Vintage & Romantic',
    },
    {
      id: 'track-until-i-found-you',
      query: 'Until I Found You Stephen Sanchez',
      fallbackTitle: 'Until I Found You',
      fallbackArtist: 'Stephen Sanchez',
      vibe: 'Retro Croon',
      moodStation: 'Vintage & Romantic',
    },
    // Cozy Indian Indie
    {
      id: 'track-heeriye',
      query: 'Heeriye Jasleen Royal',
      fallbackTitle: 'Heeriye',
      fallbackArtist: 'Jasleen Royal & Arijit Singh',
      vibe: 'Indian Indie Romance',
      moodStation: 'Cozy Indian Indie',
    },
    {
      id: 'track-husn',
      query: 'Husn Anuv Jain',
      fallbackTitle: 'Husn',
      fallbackArtist: 'Anuv Jain',
      vibe: 'Soft Indian Indie',
      moodStation: 'Cozy Indian Indie',
    },
    {
      id: 'track-cold-mess',
      query: 'cold mess Prateek Kuhad',
      fallbackTitle: 'cold/mess',
      fallbackArtist: 'Prateek Kuhad',
      vibe: 'Acoustic Indie',
      moodStation: 'Cozy Indian Indie',
    },
    {
      id: 'track-baarishein',
      query: 'Baarishein Anuv Jain',
      fallbackTitle: 'Baarishein',
      fallbackArtist: 'Anuv Jain',
      vibe: 'Cozy Rainy Acoustic',
      moodStation: 'Cozy Indian Indie',
    },
  ];

  let cachedTracks: ResolvedBackgroundTrack[] | null = null;
  let cachedTracksAt = 0;
  const TRACK_CACHE_TTL_MS = 2 * 60 * 60 * 1000;

  app.get('/api/background-tracks', async (_req: Request, res: Response) => {
    try {
      if (cachedTracks && Date.now() - cachedTracksAt < TRACK_CACHE_TTL_MS) {
        res.json({ tracks: cachedTracks });
        return;
      }

      const settled = await Promise.all(
        CURATED_TRACK_SEEDS.map(async (seed): Promise<ResolvedBackgroundTrack | null> => {
          try {
            const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
              seed.query
            )}&media=music&entity=song&limit=6&country=IN`;
            const response = await fetch(url);
            if (!response.ok) return null;
            const json = (await response.json()) as {
              results?: Array<{
                trackName?: string;
                artistName?: string;
                previewUrl?: string;
                artworkUrl100?: string;
                trackViewUrl?: string;
              }>;
            };
            const artistToken = seed.fallbackArtist.toLowerCase().slice(0, 4);
            const results = json.results || [];
            const match =
              results.find(
                (item) =>
                  Boolean(item.previewUrl) &&
                  Boolean(item.artistName?.toLowerCase().includes(artistToken)) &&
                  !/instrumental|karaoke|sped up|slowed|\(live/i.test(
                    item.trackName || ''
                  )
              ) ||
              results.find(
                (item) =>
                  Boolean(item.previewUrl) &&
                  !/instrumental|karaoke|\(live/i.test(item.trackName || '')
              );

            if (!match?.previewUrl) return null;

            const crispArtwork = (match.artworkUrl100 || '').replace(
              '100x100bb',
              '200x200bb'
            );

            return {
              id: seed.id,
              title: match.trackName || seed.fallbackTitle,
              artist: match.artistName || seed.fallbackArtist,
              vibe: seed.vibe,
              moodStation: seed.moodStation,
              previewUrl: match.previewUrl,
              artworkUrl: crispArtwork,
              appleMusicUrl: match.trackViewUrl || '',
            };
          } catch {
            return null;
          }
        })
      );

      const resolved = settled.filter(
        (item): item is ResolvedBackgroundTrack => item !== null
      );

      if (resolved.length === 0) {
        res.status(503).json({
          error: 'Authorized music previews are temporarily unavailable.',
        });
        return;
      }

      cachedTracks = resolved;
      cachedTracksAt = Date.now();
      res.json({ tracks: resolved });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to load background tracks.';
      res.status(500).json({ error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CUTSCENE studio server running on http://localhost:${PORT}`);
  });
}

startServer();
