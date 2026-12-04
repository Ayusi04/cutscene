import type { Express, Request, Response } from 'express';
import { GoogleGenAI, Type } from '@google/genai';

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

export function registerApiRoutes(app: Express): void {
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

}
