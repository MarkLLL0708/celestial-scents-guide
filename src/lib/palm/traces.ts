/** Crease traces detected on the uploaded photo: points in % of the image (0–100), plus how sure the scanner was. */
export type TraceLine = "heart" | "head" | "life" | "fate";
export type TraceConfidence = "high" | "medium" | "low";
export type TraceDepth = "deep" | "medium" | "faint";
export interface Trace { points: [number, number][]; confidence: TraceConfidence; depth?: TraceDepth }
export type Traces = Partial<Record<TraceLine, Trace>>;
export const TRACE_LINES: TraceLine[] = ["heart", "head", "life", "fate"];
export type AnchorKey = "venus" | "fork" | "xun" | "li";
export const ANCHOR_KEYS: AnchorKey[] = ["venus", "fork", "xun", "li"];
export type Anchors = Partial<Record<AnchorKey, [number, number]>>;

/** Real palms show at least two of the three main creases with a visible groove; tables, cloth and paws do not. */
export const MIN_MAJOR_CREASES = 2;
export function majorCreaseCount(t: Traces | undefined): number {
  return (["heart", "head", "life"] as const).filter((k) => t?.[k] && t[k]!.confidence !== "low").length;
}

const inFrame = (p: unknown): p is [number, number] =>
  Array.isArray(p) && p.length === 2 && p.every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 100);
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Keeps only 3–8 in-frame points per line; anything malformed is dropped so the screen falls back to the guide path. */
export function cleanTraces(raw: unknown): Traces {
  const o = (raw ?? {}) as Record<string, { points?: unknown; confidence?: unknown; depth?: unknown }>;
  const out: Traces = {};
  for (const k of TRACE_LINES) {
    const t = o[k];
    if (!t || !Array.isArray(t.points)) continue;
    const pts = t.points.filter(inFrame).map(([x, y]) => [r1(x), r1(y)] as [number, number]);
    if (pts.length < 3 || pts.length > 8) continue;
    const confidence = (["high", "medium", "low"] as const).find((c) => c === t.confidence) ?? "low";
    const depth = (["deep", "medium", "faint"] as const).find((d) => d === t.depth);
    out[k] = depth ? { points: pts, confidence, depth } : { points: pts, confidence };
  }
  return out;
}

/** Keeps only known anchor points that sit inside the frame. */
export function cleanAnchors(raw: unknown): Anchors {
  const o = (raw ?? {}) as Record<string, unknown>;
  const out: Anchors = {};
  for (const k of ANCHOR_KEYS) { const p = o[k]; if (inFrame(p)) out[k] = [r1(p[0]), r1(p[1])]; }
  return out;
}

/** Low-confidence traces are hidden instead of drawn off the crease. */
export const visibleTrace = (t?: Trace): Trace | undefined => (t && t.confidence !== "low" ? t : undefined);

/** Mirrors an SVG guide path horizontally (for a right hand on a left-hand guide). */
export function mirrorPath(d: string): string {
  let i = 0;
  return d.replace(/-?\d+(\.\d+)?/g, (n) => (i++ % 2 === 0 ? String(r1(100 - Number(n))) : n));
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
