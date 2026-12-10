export interface NarrativePayload {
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

export interface NumberAuditResult {
  valid: boolean;
  checkedTokens: string[];
  unmatchedNumbers: string[];
}

// Structural identifiers like L1, L2, L3, ISA-95, A-001, Wave 1, Year 1..5, 24/7, 2 a.m.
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

export function verifyNarrativeNumbers(
  text: string,
  allowedNumbers: number[]
): NumberAuditResult {
  // Strip structural tokens first so L1, L3, A-004, ISA-95, Wave 1, P50 don't trigger false positives
  let sanitized = text;
  STRUCTURAL_ALLOWLIST_PATTERNS.forEach((re) => {
    sanitized = sanitized.replace(new RegExp(re.source, 'gi'), ' ');
  });
  // Also strip assumption IDs like A-004 or SC-01 or CHK-04
  sanitized = sanitized.replace(/\b[A-Z]{1,4}-\d{1,3}\b/g, ' ');
  // Also strip L1/L2/L3/Wave 1/Year 1-5/Gate 1-4/P10/P50/P90
  sanitized = sanitized.replace(/\b(L[1-4]|Wave\s*\d|Year\s*\d|Gate\s*\d|Month\s*\d{1,2}|P10|P50|P90|ISA-95)\b/gi, ' ');

  // Match numbers with optional $, commas, decimals, and optional M/K/% suffix
  const matches = sanitized.match(/\$?\d[\d,]*(?:\.\d+)?(?:\s?[MKmk%])?/g) ?? [];
  const checkedTokens: string[] = [];
  const unmatchedNumbers: string[] = [];

  // Expanded allowed set (include scaled M/K/% forms so $1.27M matches 1.27 or 1270000 or 1.3)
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
    let val = parseFloat(cleaned.replace(/[MK]$/, ''));
    if (Number.isNaN(val)) continue;
    if (cleaned.endsWith('M')) val *= 1; // already matched against M or raw in expandedAllowed
    if (cleaned.endsWith('K')) val *= 1;

    const rawBase = parseFloat(cleaned.replace(/[MK]$/, ''));
    const scaledM = cleaned.endsWith('M') ? rawBase * 1e6 : cleaned.endsWith('K') ? rawBase * 1000 : rawBase;

    const isMatch = allowedArr.some((a) => {
      const diff1 = Math.abs(a - rawBase);
      const diff2 = Math.abs(a - scaledM);
      const tol1 = Math.max(0.06, Math.abs(a) * 0.02);
      const tol2 = Math.max(0.06, Math.abs(a) * 0.02);
      return diff1 <= tol1 || diff2 <= tol2;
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

export function generateDeterministicTemplate(payload: NarrativePayload): string {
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
