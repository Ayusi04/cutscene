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
