import 'dotenv/config';
import express from 'express';
import process from 'node:process';
import { GoogleGenAI } from '@google/genai';

interface NarrativePayload {
  sectionKey: string;
  sectionTitle: string;
  facts: Array<{
    label: string;
    value: string;
    numericValues: number[];
    assumptionId?: string;
  }>;
  styleGuide?: string;
}

const STRUCTURAL_ALLOWLIST_PATTERNS = [
  /^L[1-4]$/i,
  /^ISA-95$/i,
  /^A-\d{3}$/i,
  /^Wave\s*[1-3]$/i,
  /^Year\s*[0-5]$/i,
  /^Gate\s*[1-4]$/i,
  /^Screen\s*[0-6]$/i,
  /^P(10|50|90)$/i,
  /^24\/7$/,
];

function verifyNarrativeNumbers(text: string, allowedNumbers: number[]) {
  let sanitized = text;
  STRUCTURAL_ALLOWLIST_PATTERNS.forEach((re) => {
    sanitized = sanitized.replace(new RegExp(re.source, 'gi'), ' ');
  });
  sanitized = sanitized.replace(/\b[A-Z]{1,4}-\d{1,3}\b/g, ' ');
  sanitized = sanitized.replace(
    /\b(L[1-4]|Wave\s*\d|Year\s*\d|Gate\s*\d|Month\s*\d{1,2}|P10|P50|P90|ISA-95)\b/gi,
    ' '
  );

  const matches = sanitized.match(/\$?\d[\d,]*(?:\.\d+)?(?:\s?[MKmk%])?/g) ?? [];
  const checkedTokens: string[] = [];
  const unmatchedNumbers: string[] = [];

  const expandedAllowed = new Set<number>();
  allowedNumbers.forEach((n) => {
    if (!Number.isFinite(n)) return;
    expandedAllowed.add(n);
    expandedAllowed.add(Math.abs(n));
    expandedAllowed.add(Number(n.toFixed(1)));
    expandedAllowed.add(Number(n.toFixed(2)));
    expandedAllowed.add(Math.round(n));
    if (Math.abs(n) >= 1000) {
      expandedAllowed.add(Number((n / 1e6).toFixed(2)));
      expandedAllowed.add(Number((n / 1e6).toFixed(1)));
      expandedAllowed.add(Number((n / 1000).toFixed(1)));
      expandedAllowed.add(Math.round(n / 1000));
    }
    if (Math.abs(n) > 0 && Math.abs(n) < 20) {
      expandedAllowed.add(Number((n * 1e6).toFixed(0)));
      expandedAllowed.add(Number((n * 1000).toFixed(0)));
    }
  });

  const allowedArr = Array.from(expandedAllowed);

  for (const raw of matches) {
    const token = raw.trim();
    if (!token) continue;
    checkedTokens.push(token);

    const cleaned = token.replace(/[$,%\s]/g, '').toUpperCase();
    const rawBase = parseFloat(cleaned.replace(/[MK]$/, ''));
    if (Number.isNaN(rawBase)) continue;
    const scaledM = cleaned.endsWith('M')
      ? rawBase * 1e6
      : cleaned.endsWith('K')
      ? rawBase * 1000
      : rawBase;

    const isMatch = allowedArr.some((a) => {
      const diff1 = Math.abs(a - rawBase);
      const diff2 = Math.abs(a - scaledM);
      const tol = Math.max(0.06, Math.abs(a) * 0.02);
      return diff1 <= tol || diff2 <= tol;
    });

    if (!isMatch) {
      unmatchedNumbers.push(token);
    }
  }

  return {
    valid: unmatchedNumbers.length === 0,
    checkedTokens,
    unmatchedNumbers,
  };
}

function generateDeterministicTemplate(payload: NarrativePayload): string {
  const bullets = payload.facts
    .map((f) => `${f.label}: ${f.value}${f.assumptionId ? ` [${f.assumptionId}]` : ''}`)
    .join('. ');

  switch (payload.sectionKey) {
    case 'value-hypothesis-smed':
      return `If Cascade Ridge deploys SMED external staging and digital changeover checklists on L3, average changeover duration drops from 75 minutes to 40 minutes [A-001, A-002]. Under the active capacity-vs-demand rule, that recovery delivers ${payload.facts[0]?.value ?? '$1.27M'} per year rather than the ${payload.facts[1]?.value ?? '$5.69M'} naive estimate, because off-peak days carry avoided overtime rather than incremental sales [A-003, A-004, A-005].`;
    case 'exec-speaker-notes':
      return `Open with the honest funnel: ${bullets}. Emphasize that every figure ties directly to the Assumption Register and Finance Validation state so the Steering Committee can approve Wave 1 with full controller alignment.`;
    case 'sow-executive-summary':
      return `This Statement of Work converts the Cascade Ridge Smart Manufacturing assessment into a gated execution program targeting ${payload.facts[0]?.value ?? '$4.96M'} 5-year NPV with ${payload.facts[1]?.value ?? 'Month 21'} payback [A-014, A-015]. Wave 1 establishes the Ignition Historian and SparkMES foundation alongside quick-win SMED and fill-weight controls before advancing to Wave 2 predictive maintenance.`;
    case 'variance-explanation':
      return `Post-go-live tracking highlights execution discipline: ${bullets}. Where realized savings trail the business case, the root cause is operator/technician alert adoption rather than sensor accuracy, addressed through weekly calibration huddles and peer power-user coaching.`;
    default:
      return `${payload.sectionTitle}: ${bullets}. All figures are computed directly from the active Cascade Ridge operational model and assumption register.`;
  }
}

function hasValidGeminiKey(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY' && key.length > 10);
}

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get(['/api/health', '/health'], (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: hasValidGeminiKey(),
    model: 'gemini-4-hydrogen',
  });
});

app.post(['/api/narrative/draft', '/narrative/draft'], async (req, res) => {
  const { payload, mode } = req.body as {
    payload?: NarrativePayload;
    mode?: 'gemini' | 'template';
  };

  if (!payload || !payload.sectionKey || !Array.isArray(payload.facts)) {
    res.status(400).json({ error: 'Invalid narrative payload: sectionKey and facts array are required.' });
    return;
  }

  const allowedNumbers = payload.facts.flatMap((f) => f.numericValues ?? []);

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
      error:
        'Gemini API key is not configured in environment secrets. Switch to Deterministic Template mode or configure GEMINI_API_KEY.',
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
    const message =
      err instanceof Error ? err.message : 'Failed to generate narrative via Gemini API.';
    res.status(500).json({ error: message, templateFallbackAvailable: true });
  }
});

export default app;
