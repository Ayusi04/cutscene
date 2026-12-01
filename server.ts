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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.post('/api/analyze-scene', async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Gemini API key is not configured yet. Add GEMINI_API_KEY in Settings > Secrets to run live Scene Assistant analysis.',
        });
        return;
      }

      const { imageBase64, mimeType, moodNotes } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        moodNotes?: string;
      };

      if (!imageBase64 && (!moodNotes || !moodNotes.trim())) {
        res.status(400).json({
          error: 'Please upload a photograph or describe your scene mood before analyzing.',
        });
        return;
      }

      const systemPrompt =
        'You are the creative director of CUTSCENE, a dreamy, nostalgic, photography-magazine creative studio. ' +
        'Analyze the submitted photograph and/or mood notes with poetic visual taste and practical editing direction. ' +
        'Map suitableFilters presetId to one of: natural, portra-warm, coquette-blush, espresso-noir, y2k-flash, butter-sun, sage-calm, vintage-sepia. ' +
        'Map recommendedFrames frameId to one of: frame-polaroid-classic, frame-vintage-film-strip, frame-scrapbook-ribbon, frame-magazine-vogue, frame-photo-dump-quad, frame-postcard-airmail, frame-minimal-gallery, frame-editorial-monograph, frame-editorial-darkroom.';

      const userPrompt =
        `Analyze this scene and provide curated creative direction.${moodNotes ? ` Creator notes: "${moodNotes.trim()}"` : ''}`;

      const parts: Array<
        { inlineData: { mimeType: string; data: string } } | { text: string }
      > = [];

      if (imageBase64) {
        const cleanBase64 = imageBase64.includes(',')
          ? imageBase64.split(',')[1]
          : imageBase64;
        parts.push({
          inlineData: {
            mimeType: mimeType || 'image/jpeg',
            data: cleanBase64,
          },
        });
      }
      parts.push({ text: userPrompt });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              matchingAesthetic: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  tagline: { type: Type.STRING },
                  description: { type: Type.STRING },
                },
                required: ['name', 'tagline', 'description'],
              },
              suitableFilters: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    recipe: { type: Type.STRING },
                    presetId: { type: Type.STRING },
                  },
                  required: ['name', 'recipe', 'presetId'],
                },
              },
              recommendedFrames: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    reason: { type: Type.STRING },
                    frameId: { type: Type.STRING },
                  },
                  required: ['name', 'reason', 'frameId'],
                },
              },
              colourPalette: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    hex: { type: Type.STRING },
                    name: { type: Type.STRING },
                  },
                  required: ['hex', 'name'],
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
                  },
                  required: ['title', 'artist', 'mood'],
                },
              },
              captions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    tone: { type: Type.STRING },
                    text: { type: Type.STRING },
                  },
                  required: ['tone', 'text'],
                },
              },
              stickers: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    placement: { type: Type.STRING },
                  },
                  required: ['name', 'placement'],
                },
              },
            },
            required: [
              'matchingAesthetic',
              'suitableFilters',
              'recommendedFrames',
              'colourPalette',
              'songs',
              'captions',
              'stickers',
            ],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Gemini returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unexpected server error.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/frame-story-assist', async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Gemini API key is not configured yet. Add GEMINI_API_KEY in Settings > Secrets to generate tailored song pairings and captions.',
        });
        return;
      }

      const { frameName, occasion, aesthetic, customNotes } = req.body as {
        frameName?: string;
        occasion?: string;
        aesthetic?: string;
        customNotes?: string;
      };

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate 4 curated song suggestions and 4 social media captions for a CUTSCENE photo frame creation. Frame: "${frameName || 'Editorial Frame'}", Occasion: "${occasion || 'Memories'}", Aesthetic: "${aesthetic || 'Dreamy'}".${customNotes ? ` Personal notes: "${customNotes}"` : ''}`,
        config: {
          systemInstruction:
            'You are the music supervisor and editorial copywriter for CUTSCENE. Suggest real, evocative songs (indie, acoustic, retro, bollywood/indian indie when ethnic/desi, dreamy pop) and poetic, non-cringe social media captions.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              songs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    artist: { type: Type.STRING },
                    mood: { type: Type.STRING },
                  },
                  required: ['title', 'artist', 'mood'],
                },
              },
              captions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    tone: { type: Type.STRING },
                    text: { type: Type.STRING },
                  },
                  required: ['tone', 'text'],
                },
              },
            },
            required: ['songs', 'captions'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Gemini returned an empty response.' });
        return;
      }
      res.json(JSON.parse(rawText));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unexpected server error.';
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
