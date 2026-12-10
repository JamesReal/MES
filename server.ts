import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  generateDeterministicTemplate,
  NarrativePayload,
  verifyNarrativeNumbers,
} from './src/engine/narrativeGuardrails';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

function hasValidGeminiKey(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY' && key.length > 10);
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: hasValidGeminiKey(),
    model: 'gemini-4-hydrogen',
  });
});

app.post('/api/narrative/draft', async (req, res) => {
  const { payload, mode } = req.body as {
    payload?: NarrativePayload;
    mode?: 'gemini' | 'template';
  };

  if (!payload || !payload.sectionKey || !Array.isArray(payload.facts)) {
    res.status(400).json({ error: 'Invalid narrative payload: sectionKey and facts array are required.' });
    return;
  }

  const allowedNumbers = payload.facts.flatMap((f) => f.numericValues ?? []);

  // Explicit deterministic template mode (when user disables AI in Responsible AI settings)
  if (mode === 'template') {
    const text = generateDeterministicTemplate(payload);
    const audit = verifyNarrativeNumbers(text, allowedNumbers);
    res.json({
      text,
      mode: 'template',
      verifiedNumbers: audit.valid,
      unmatchedNumbers: audit.unmatchedNumbers,
    });
    return;
  }

  if (!hasValidGeminiKey()) {
    res.status(503).json({
      error: 'Gemini API key is not configured in environment secrets. Switch to Deterministic Template mode or configure GEMINI_API_KEY in Settings > Secrets.',
      templateFallbackAvailable: true,
    });
    return;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const factLines = payload.facts
      .map(
        (f) =>
          `- ${f.label}: ${f.value}${f.assumptionId ? ` [Assumption ${f.assumptionId}]` : ''}`
      )
      .join('\n');

    const prompt = [
      `Draft a concise, executive-ready consulting paragraph (2 to 3 sentences, plain language, one idea per sentence) for: ${payload.sectionTitle}.`,
      `CRITICAL RULE: You MUST ONLY cite numbers explicitly listed in the Verified Facts below. Do NOT invent, round differently, estimate, or introduce any new numbers, dates, percentages, or dollar figures not present in the facts. Tag cited assumptions in brackets like [A-004] where provided.`,
      payload.styleGuide ? `Style guidance: ${payload.styleGuide}` : '',
      `Verified Facts:\n${factLines}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are a Senior Smart Manufacturing Consultant writing executive client prose. Never invent or alter numerical values. Cite assumption IDs accurately.',
      },
    });

    const draftText = (response.text ?? '').trim();
    if (!draftText) {
      res.status(502).json({ error: 'Gemini returned an empty response.' });
      return;
    }

    const audit = verifyNarrativeNumbers(draftText, allowedNumbers);
    res.json({
      text: draftText,
      mode: 'gemini',
      verifiedNumbers: audit.valid,
      unmatchedNumbers: audit.unmatchedNumbers,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate narrative via Gemini API.';
    res.status(500).json({ error: message, templateFallbackAvailable: true });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT ?? 3000);

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*path}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Lever server listening on http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;
