/** Crease traces detected on the uploaded photo: points in % of the image (0–100), plus how sure the scanner was. */
export type TraceLine = "heart" | "head" | "life" | "fate";
export type TraceConfidence = "high" | "medium" | "low";
export interface Trace { points: [number, number][]; confidence: TraceConfidence }
export type Traces = Partial<Record<TraceLine, Trace>>;
export const TRACE_LINES: TraceLine[] = ["heart", "head", "life", "fate"];

/** Keeps only 3–8 in-frame points per line; anything malformed is dropped so the screen falls back to the guide path. */
export function cleanTraces(raw: unknown): Traces {
  const o = (raw ?? {}) as Record<string, { points?: unknown; confidence?: unknown }>;
  const out: Traces = {};
  for (const k of TRACE_LINES) {
    const t = o[k];
    if (!t || !Array.isArray(t.points)) continue;
    const pts = t.points
      .filter((p): p is [number, number] => Array.isArray(p) && p.length === 2 && p.every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 100))
      .map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10] as [number, number]);
    if (pts.length < 3 || pts.length > 8) continue;
    const confidence = (["high", "medium", "low"] as const).find((c) => c === t.confidence) ?? "low";
    out[k] = { points: pts, confidence };
  }
  return out;
}

/** Smooth SVG path (Catmull-Rom → cubic Bézier) through the traced points. */
export function tracePath(points: [number, number][]): string {
  if (points.length < 2) return "";
  const f = (n: number) => Math.round(n * 10) / 10;
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i], p1 = points[i], p2 = points[i + 1], p3 = points[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${f(c1[0])} ${f(c1[1])}, ${f(c2[0])} ${f(c2[1])}, ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

/** A line counts as an estimate unless the scanner traced it with high confidence. */
export const isEstimate = (t?: Trace) => !t || t.confidence !== "high";
