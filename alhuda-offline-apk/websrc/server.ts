import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI, Type } from '@google/genai';

const MODEL_NAME = 'gemini-4-hydrogen';
const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim() || apiKey === 'PLACEHOLDER_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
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

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return 'An unexpected error occurred while processing the AI request.';
}

function sanitizeNonEmptyString(value: unknown, maxLength = 8000): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLength) return null;
  return trimmed;
}

interface SanitizedMessage {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

function sanitizeHistory(rawHistory: unknown): SanitizedMessage[] {
  if (!Array.isArray(rawHistory)) return [];
  const sanitized: SanitizedMessage[] = [];

  for (const item of rawHistory.slice(-30)) {
    if (!item || typeof item !== 'object') continue;
    const record = item as { role?: unknown; parts?: unknown };
    const role = record.role === 'model' ? 'model' : record.role === 'user' ? 'user' : null;
    if (!role || !Array.isArray(record.parts)) continue;

    const parts: Array<{ text: string }> = [];
    for (const part of record.parts) {
      if (part && typeof part === 'object' && typeof (part as { text?: unknown }).text === 'string') {
        const text = (part as { text: string }).text.trim();
        if (text) {
          parts.push({ text: text.slice(0, 8000) });
        }
      }
    }

    if (parts.length > 0) {
      sanitized.push({ role, parts });
    }
  }

  return sanitized;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/scholar-chat', async (req: Request, res: Response) => {
    try {
      const query = sanitizeNonEmptyString(req.body?.query, 4000);
      if (!query) {
        res.status(400).json({ error: 'A valid non-empty query is required.' });
        return;
      }

      const history = sanitizeHistory(req.body?.history);
      const ai = getAiClient();

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: [
          ...history,
          { role: 'user', parts: [{ text: query }] },
        ],
        config: {
          systemInstruction: `You are an empathetic, knowledgeable, and moderate Islamic Scholar assistant named "Nur AI". 
          Your goal is to provide accurate information about Islam based on the Quran and Sunnah, while maintaining a respectful and helpful tone. 
          Always provide context, and if a topic is complex with multiple scholarly opinions, mention that. 
          Focus on peace, spiritual growth, and practical advice. 
          Format your responses with clear paragraphs and bullet points if necessary.`,
        },
      });

      res.json({ text: response.text ?? '' });
    } catch (error) {
      console.error('Scholar Chat API Error:', error);
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  app.post('/api/verse-insight', async (req: Request, res: Response) => {
    try {
      const ayah = sanitizeNonEmptyString(req.body?.ayah, 4000);
      const translation = sanitizeNonEmptyString(req.body?.translation, 4000);
      if (!ayah || !translation) {
        res.status(400).json({ error: 'Both ayah and translation are required.' });
        return;
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Provide a short, 2-3 sentence spiritual reflection for this Quranic verse: "${ayah}" (Translation: ${translation}). Focus on how it can inspire a person today.`,
      });

      res.json({ text: response.text ?? '' });
    } catch (error) {
      console.error('Verse Insight API Error:', error);
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  app.post('/api/book-chapter-insight', async (req: Request, res: Response) => {
    try {
      const bookTitle = sanitizeNonEmptyString(req.body?.bookTitle, 500);
      const chapterTitle = sanitizeNonEmptyString(req.body?.chapterTitle, 500);
      const content = sanitizeNonEmptyString(req.body?.content, 12000);

      if (!bookTitle || !chapterTitle || !content) {
        res.status(400).json({ error: 'bookTitle, chapterTitle, and content are required.' });
        return;
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Provide a concise 3-bullet scholarly commentary and practical application for this chapter from the classical Islamic book "${bookTitle}": Chapter Title: "${chapterTitle}". Content Excerpt: "${content}". Focus on spiritual action steps for a modern Muslim.`,
      });

      res.json({ text: response.text ?? '' });
    } catch (error) {
      console.error('Book Chapter Insight API Error:', error);
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  app.post('/api/daily-inspiration', async (_req: Request, res: Response) => {
    try {
      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: 'Select a beautiful and inspiring verse from the Holy Quran or a Hadith and provide a meaningful reflection for today.',
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              source: { type: Type.STRING, description: 'The source (e.g. Surah Al-Baqarah 2:286 or Sahih Bukhari)' },
              arabic: { type: Type.STRING, description: 'The Arabic text' },
              translation: { type: Type.STRING, description: 'The English translation' },
              reflection: { type: Type.STRING, description: 'A 2-3 sentence spiritual reflection' },
              theme: { type: Type.STRING, description: 'A one-word theme for today (e.g. Patience, Gratitude)' },
            },
            required: ['source', 'arabic', 'translation', 'reflection', 'theme'],
          },
        },
      });

      const data = JSON.parse(response.text || '{}');
      if (!data || !data.source || !data.arabic || !data.translation) {
        throw new Error('Invalid daily inspiration response from AI.');
      }

      res.json(data);
    } catch (error) {
      console.error('Daily Inspiration API Error:', error);
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  app.post('/api/daily-hadeeth', async (_req: Request, res: Response) => {
    try {
      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: 'Select a famous, authentic Hadeeth (from Sahih al-Bukhari, Sahih Muslim, Nawawi, or Sunan) with its full Arabic text (with diacritics), accurate English translation, narrator, book reference, grade, topic category, and a concise 2-3 sentence practical spiritual explanation for daily life.',
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              arabic: { type: Type.STRING, description: 'Full Arabic text with Tashkeel / diacritics' },
              translation: { type: Type.STRING, description: 'Clear English translation' },
              narrator: { type: Type.STRING, description: 'Narrator attribution (e.g. Narrated Abu Hurairah (RA))' },
              book: { type: Type.STRING, description: 'Source collection and number (e.g. Sahih al-Bukhari 6018)' },
              explanation: { type: Type.STRING, description: 'Short 2-3 sentence practical lesson for daily life' },
              grade: { type: Type.STRING, description: 'Authenticity grade (e.g. Sahih)' },
              topic: { type: Type.STRING, description: 'Short theme/category (e.g. Good Character)' },
            },
            required: ['arabic', 'translation', 'narrator', 'book', 'explanation', 'grade', 'topic'],
          },
        },
      });

      const data = JSON.parse(response.text || '{}');
      if (!data || !data.arabic || !data.translation) {
        throw new Error('Invalid daily Hadeeth response from AI.');
      }

      res.json(data);
    } catch (error) {
      console.error('Daily Hadeeth API Error:', error);
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  app.post('/api/daily-dhikr', async (req: Request, res: Response) => {
    try {
      const rawCategory = req.body?.categoryPreference;
      let categoryPreference: 'Morning' | 'Evening' | 'General' | undefined;
      if (rawCategory !== undefined) {
        if (rawCategory !== 'Morning' && rawCategory !== 'Evening' && rawCategory !== 'General') {
          res.status(400).json({ error: 'Invalid categoryPreference. Must be Morning, Evening, or General.' });
          return;
        }
        categoryPreference = rawCategory;
      }

      const hour = new Date().getHours();
      const timeOfDay = categoryPreference || (hour < 12 ? 'Morning' : hour < 18 ? 'General' : 'Evening');

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Provide an authentic Islamic Dhikr / Remembrance suited for ${timeOfDay} time from Sunnah (e.g. Sahih al-Bukhari, Sahih Muslim, Hisn al-Muslim). Include full Arabic text with diacritics, clear English transliteration, English translation, repeat count (e.g. 1, 3, or 100), the virtue/benefit of saying it, and the Hadith source reference.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              category: { type: Type.STRING, description: 'Morning, Evening, or General' },
              arabic: { type: Type.STRING, description: 'Arabic text with Tashkeel' },
              transliteration: { type: Type.STRING, description: 'English transliteration' },
              translation: { type: Type.STRING, description: 'English translation' },
              repeatCount: { type: Type.NUMBER, description: 'Recommended repetition count (e.g. 1, 3, 33, 100)' },
              virtue: { type: Type.STRING, description: 'Brief spiritual benefit/virtue based on Hadith' },
              source: { type: Type.STRING, description: 'Hadith book reference' },
            },
            required: ['arabic', 'transliteration', 'translation', 'repeatCount', 'virtue', 'source'],
          },
        },
      });

      const data = JSON.parse(response.text || '{}');
      if (!data || !data.arabic || !data.translation) {
        throw new Error('Invalid daily Dhikr response from AI.');
      }

      res.json({
        id: data.id || `dhikr-${Date.now()}`,
        category: data.category === 'Morning' || data.category === 'Evening' || data.category === 'General' ? data.category : timeOfDay,
        arabic: data.arabic,
        transliteration: data.transliteration || '',
        translation: data.translation,
        repeatCount: typeof data.repeatCount === 'number' && data.repeatCount > 0 ? data.repeatCount : 1,
        virtue: data.virtue,
        source: data.source,
      });
    } catch (error) {
      console.error('Daily Dhikr API Error:', error);
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      const indexPath = path.join(distPath, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
