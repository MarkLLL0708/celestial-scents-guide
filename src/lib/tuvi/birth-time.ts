export type BirthTimeSource = "exact" | "approximate" | "rectified" | "unknown";
export const APPROX_TIMES = ["05:00", "09:00", "12:01", "15:00", "19:00", "00:00", ""] as const;
export function birthTimeReady(time: string, source?: BirthTimeSource): boolean {
  return source !== "unknown" && /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
}
export function estimatedTime(source?: BirthTimeSource): boolean {
  return source === "approximate" || source === "rectified";
}