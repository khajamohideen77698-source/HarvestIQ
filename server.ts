import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
const ai = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const LANGUAGE_LABELS: Record<string, string> = {
  en: 'English',
  kn: 'Kannada (ಕನ್ನಡ)',
  hi: 'Hindi (हिन्दी)',
  ta: 'Tamil (தமிழ்)',
  te: 'Telugu (తెలుగు)',
  mr: 'Marathi (मराठी)',
};

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(ai),
  });
});

app.post('/api/analyze-leaf', async (req, res) => {
  try {
    const { imageBase64, mimeType, cropName, symptoms, language, pixelStats } = req.body ?? {};

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      res.status(400).json({ error: 'Missing leaf image data.' });
      return;
    }

    if (!ai) {
      res.status(503).json({
        error: 'Gemini AI API key is not configured on the server. Using local pixel analysis and agronomic knowledge base.',
        code: 'AI_UNAVAILABLE',
      });
      return;
    }

    const targetLanguage = LANGUAGE_LABELS[String(language)] || 'English';
    const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
    const validMime = typeof mimeType === 'string' && mimeType.startsWith('image/') ? mimeType : 'image/jpeg';
    const symptomList = Array.isArray(symptoms) && symptoms.length > 0 ? symptoms.join(', ') : 'None reported';
    const statsText = pixelStats
      ? `Measured pixel color breakdown: Green ${pixelStats.green}%, Yellow ${pixelStats.yellow}%, Brown/Necrotic ${pixelStats.brown}%.`
      : '';

    const prompt = [
      `You are an experienced Indian agricultural plant pathologist advising a farmer.`,
      `Crop: ${cropName || 'Unknown crop'}.`,
      `Farmer-observed symptoms: ${symptomList}.`,
      statsText,
      `Inspect the provided leaf photograph carefully and identify the most likely condition (healthy, fungal disease, bacterial/viral issue, pest damage, or nutrient deficiency).`,
      `Respond STRICTLY in JSON matching the requested schema.`,
      `Write EVERY text field clearly in simple, practical ${targetLanguage} that a farmer can understand and act on immediately.`,
      `Keep each treatment item practical, safe, and realistic for Indian farming conditions.`,
    ].join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      input: [
        {
          type: 'image',
          mime_type: validMime,
          data: cleanBase64,
        },
        {
          type: 'text',
          text: prompt,
        },
      ],
      system_instruction:
        'Provide concise, accurate, field-practical agronomy diagnostics grounded in what is visibly present on the leaf. Never invent impossible chemical doses.',
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            conditionName: { type: 'string' },
            riskLevel: { type: 'string', enum: ['low', 'moderate', 'high'] },
            confidencePercent: { type: 'number' },
            likelyCause: { type: 'string' },
            organicTreatment: {
              type: 'array',
              items: { type: 'string' },
            },
            chemicalTreatment: {
              type: 'array',
              items: { type: 'string' },
            },
            preventionTips: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: [
            'conditionName',
            'riskLevel',
            'confidencePercent',
            'likelyCause',
            'organicTreatment',
            'chemicalTreatment',
            'preventionTips',
          ],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'No analysis returned from the AI model.' });
      return;
    }

    const parsed = JSON.parse(raw);
    res.json({
      source: 'gemini',
      result: parsed,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to analyze leaf image.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HarvestIQ AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
