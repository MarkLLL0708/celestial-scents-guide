/**
 * Birth-hour rectification (Pstime / 盘叔定时辰 method), pure helpers.
 * The browser builds one chart per candidate hour; the server compares them against the person's
 * life events with the private Pstime skill. This module only picks candidates and checks the answer.
 */

/** Clock-time midpoints of the two-hour periods covered by each approximate range on the birth form. */
export const RANGE_CANDIDATES: readonly (readonly string[])[] = [
  ["04:00", "06:00"], // early morning 3–7am
  ["08:00", "10:00"], // morning 7–11am
  ["10:00", "12:00", "14:00"], // midday: keep both neighbours (boundary rule)
  ["14:00", "16:00"], // afternoon 1–5pm
  ["18:00", "20:00"], // evening 5–9pm
  ["22:00", "00:00", "02:00"], // night 9pm–3am
];

/** Range index (form order) → candidate clock times; "no idea" has no candidates, the person must pick a range first. */
export function candidateTimes(rangeIndex: number): string[] {
  return [...(RANGE_CANDIDATES[rangeIndex] ?? [])];
}

/** Life-event questions taken from the Pstime ask list (groups D, E and C). */
export const RECTIFY_QUESTIONS = ["milestones", "siblings", "parents", "children", "spouse", "temperament", "cowlick"] as const;
export type RectifyQuestion = (typeof RECTIFY_QUESTIONS)[number];
export type RectifyAnswers = Partial<Record<RectifyQuestion, string>>;

/** Pstime needs dated events to verify a chart; without them the result is not worth an AI call. */
export function answersReady(a: RectifyAnswers): boolean {
  return (a.milestones ?? "").trim().length >= 4;
}

export type Confidence = "high" | "medium" | "low";
export interface RankedHour { time: string; score: number; confidence: Confidence; evidence: string; contradiction: string }
export interface RectifyResult { ranking: RankedHour[]; tie: boolean; nextQuestion: string }

/** Pstime hard rule: two charts within 15 points may only be shown side by side, never one picked. */
export const TIE_GAP = 15;

/** Validates the writer's JSON and applies the scoring rules in code, so the screen never trusts a raw AI verdict. */
export function parseRectify(raw: string, times: readonly string[]): RectifyResult | null {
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
  // A tie can never be reported as high confidence.
  if (tie && first) for (const r of ranking) if (r.confidence === "high") r.confidence = "medium";
  return { ranking, tie, nextQuestion: String(d.nextQuestion ?? "").slice(0, 300) };
}
