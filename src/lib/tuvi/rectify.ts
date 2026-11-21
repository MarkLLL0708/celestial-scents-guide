/**
 * Birth-hour rectification (Pstime / 盘叔定时辰 method), pure helpers.
 * The browser builds one chart per candidate period; the server compares them against the person's
 * life events with the private Pstime skill. This module only picks candidates and checks the answer.
 */

/**
 * Clock windows for each approximate range on the birth form, in minutes after midnight (end exclusive,
 * may run past midnight). Midday keeps an hour either side (Pstime boundary rule). "No idea" has none.
 */
export const RANGE_WINDOWS: readonly (readonly [number, number])[] = [
  [180, 420], // early morning 3–7am
  [420, 660], // morning 7–11am
  [600, 840], // midday 11am–1pm, plus both neighbours
  [780, 1020], // afternoon 1–5pm
  [1020, 1260], // evening 5–9pm
  [1260, 1620], // night 9pm–3am
];
/** Form range index (0–5) whose own label contains a clock time; 6 ("no idea") for an empty or invalid time. */
export function rangeForTime(time: string): number {
  const m = /^(\d{2}):(\d{2})$/.exec(time);
  if (!m) return 6;
  const t = Number(m[1]) * 60 + Number(m[2]);
  if (t >= 180 && t < 420) return 0;
  if (t >= 420 && t < 660) return 1;
  if (t >= 660 && t < 780) return 2;
  if (t >= 780 && t < 1020) return 3;
  if (t >= 1020 && t < 1260) return 4;
  return 5;
}
export const SAMPLE_STEP = 10;
export const MAX_CANDIDATES = 4;
const hhmm = (m: number) => { const x = ((m % 1440) + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };

/** Clock times sampled across the range (middle of each 10-minute slot); the browser builds one chart per sample. */
export function sampleTimes(rangeIndex: number): string[] {
  const w = RANGE_WINDOWS[rangeIndex];
  if (!w) return [];
  const out: string[] = [];
  for (let m = w[0] + SAMPLE_STEP / 2; m < w[1]; m += SAMPLE_STEP) out.push(hhmm(m));
  return out;
}

export interface Candidate { time: string; from: string; to: string }

/**
 * Groups consecutive samples that produce the same chart into one candidate period, so true solar time
 * (which shifts by place and season) decides the real two-hour periods. Slivers under 30 minutes at the
 * window edge are dropped; at most MAX_CANDIDATES of the widest periods are kept, in clock order.
 */
export function groupCandidates(samples: readonly { time: string; sig: string }[], max = MAX_CANDIDATES): Candidate[] {
  const runs: { sig: string; times: string[] }[] = [];
  for (const s of samples) {
    const last = runs[runs.length - 1];
    if (last && last.sig === s.sig) last.times.push(s.time); else runs.push({ sig: s.sig, times: [s.time] });
  }
  const minSamples = Math.ceil(30 / SAMPLE_STEP);
  let kept = runs.filter((r) => r.times.length >= minSamples);
  if (!kept.length) kept = runs;
  if (kept.length > max) {
    const widest = new Set([...kept].sort((a, b) => b.times.length - a.times.length).slice(0, max));
    kept = kept.filter((r) => widest.has(r));
  }
  const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return (h ?? 0) * 60 + (m ?? 0); };
  return kept.map((r) => ({
    time: r.times[Math.floor((r.times.length - 1) / 2)]!,
    from: hhmm(toMin(r.times[0]!) - SAMPLE_STEP / 2),
    to: hhmm(toMin(r.times[r.times.length - 1]!) + SAMPLE_STEP / 2),
  }));
}

/** Life-event questions taken from the Pstime ask list (groups D, E and C). */
export const RECTIFY_QUESTIONS = ["milestones", "siblings", "parents", "children", "spouse", "temperament", "cowlick"] as const;
export type RectifyQuestion = (typeof RECTIFY_QUESTIONS)[number];
export type RectifyAnswers = Partial<Record<RectifyQuestion, string>>;

/** Pstime needs dated events to verify a chart; without them the result is not worth an AI call. */
export function answersReady(a: RectifyAnswers): boolean {
  return /\b(19|20)\d{2}\b/.test(a.milestones ?? "");
}

export type Confidence = "high" | "medium" | "low";

/** Distinct years the person gave across all answers (e.g. "2016 married"); the evidence Pstime verifies against. */
export function datedEvents(answers: Readonly<Record<string, string>>): number {
  const years = new Set<string>();
  for (const v of Object.values(answers)) for (const m of v.matchAll(/\b(19|20)\d{2}\b/g)) years.add(m[0]);
  return years.size;
}
/** Few dated events cannot support a confident pick: 4+ years allows high, 2–3 medium, 0–1 low. */
export function confidenceCap(answers: Readonly<Record<string, string>>): Confidence {
  const n = datedEvents(answers);
  return n >= 4 ? "high" : n >= 2 ? "medium" : "low";
}
export interface RankedHour { time: string; score: number; confidence: Confidence; evidence: string; contradiction: string }
export interface RectifyResult { ranking: RankedHour[]; tie: boolean; nextQuestion: string }

/** Pstime hard rule: two charts within 15 points may only be shown side by side, never one picked. */
export const TIE_GAP = 15;

/** Validates the writer's JSON and applies the scoring rules in code, so the screen never trusts a raw AI verdict. */
export function parseRectify(raw: string, times: readonly string[], cap: Confidence = "high"): RectifyResult | null {
  const m = raw.match(/\{[\s\S]*\}/);
  if (!m) return null;
  let data: unknown;
  try { data = JSON.parse(m[0]); } catch { return null; }
  const d = data as { ranking?: unknown; nextQuestion?: unknown };
  if (!Array.isArray(d.ranking)) return null;
  const seen = new Set<string>();
  const ranking: RankedHour[] = [];
  for (const r of d.ranking as Record<string, unknown>[]) {
    const time = String(r["time"] ?? "");
    if (!times.includes(time) || seen.has(time)) continue;
    seen.add(time);
    const score = Math.max(0, Math.min(100, Math.round(Number(r["score"]) || 0)));
    const c = String(r["confidence"] ?? "low");
    ranking.push({ time, score, confidence: c === "high" || c === "medium" ? c : "low", evidence: String(r["evidence"] ?? "").slice(0, 600), contradiction: String(r["contradiction"] ?? "").slice(0, 400) });
  }
  if (ranking.length !== times.length) return null;
  ranking.sort((a, b) => b.score - a.score);
  const [first, second] = ranking;
  const tie = !!first && !!second && first.score - second.score <= TIE_GAP;
  // A tie can never be reported as high confidence, and thin evidence caps every hour.
  const order: Confidence[] = ["low", "medium", "high"];
  const max = tie && cap === "high" ? "medium" : cap;
  for (const r of ranking) if (order.indexOf(r.confidence) > order.indexOf(max)) r.confidence = max;
  return { ranking, tie, nextQuestion: String(d.nextQuestion ?? "").trim().slice(0, 300) };
}
