/** Tier separation is shared by the writer and its tests, never decided by the browser. */
export { COMPATIBILITY_PRICE_VND as COUPLE_PRICE_VND } from "@/lib/membership";
export const COUPLE_FREE_IDS = ["communication", "money", "friction"] as const;
export const COUPLE_FULL_IDS = ["baseline", "expectations", "complement", "interaction", "timing", "family"] as const;
export type CoupleTier = "free" | "full";
export function coupleIds(tier: CoupleTier) { return tier === "free" ? COUPLE_FREE_IDS : COUPLE_FULL_IDS; }
export function coupleAccess(premium: boolean, paid: boolean) { return premium || paid; }
export function parseCoupleReport(text: string, tier: CoupleTier) {
  const rows = text.split(/\n+/).map((s) => s.replace(/\*\*/g, "").trim()).filter(Boolean);
  const ids = coupleIds(tier);
  if (rows.length !== ids.length) throw new Error("Incomplete couple reading.");
  return ids.map((id, i) => {
    const row = rows[i] ?? "";
    const match = row.match(new RegExp(`^${id}:\\s*(.+)$`, "i"));
    const body = match?.[1]?.trim();
    if (!body || /[\u3400-\u9fff]|\b\d+\s*%/.test(body)) throw new Error("Invalid couple reading.");
    return { id, text: body };
  });
}