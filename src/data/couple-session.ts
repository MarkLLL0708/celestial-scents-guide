import type { TuviChart, TuviInput } from "@/lib/tuvi/types";
type Input = Omit<TuviInput, "lon" | "tz">;
export type CoupleSession = { inputs: [Input, Input]; pair: [TuviChart, TuviChart] | null; consent: boolean };
const KEY = "star-notes:couple-browser-only:v1";
export function saveCoupleSession(value: CoupleSession) {
  try { sessionStorage.setItem(KEY, JSON.stringify(value)); } catch { /* Private browsing may disable storage. */ }
}
export function loadCoupleSession(): CoupleSession | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as CoupleSession | null;
    return value?.inputs?.length === 2 ? value : null;
  } catch { return null; }
}