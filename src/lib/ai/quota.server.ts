/**
 * Server-only usage caps for anonymous AI features (free readings, placement voice, share links).
 * Visitors are identified by a hashed connecting IP set by the edge (never by a client-supplied header
 * such as Authorization, which a caller could rotate freely). Every allowed call is logged in ask_usage,
 * so per-visitor and global daily caps bound what anonymous traffic can spend.
 */
export const AI_QUOTAS = {
  skill: { perHour: 40, perDay: 120, globalPerDay: 3000 },
  reading: { perHour: 60, perDay: 200, globalPerDay: 6000 },
  share: { perHour: 20, perDay: 60, globalPerDay: 3000 },
  palm: { perHour: 8, perDay: 15, globalPerDay: 1500 },
  chat: { perHour: 30, perDay: 100, globalPerDay: 5000 },
  contact: { perHour: 5, perDay: 15, globalPerDay: 500 },
  click: { perHour: 5, perDay: 20, globalPerDay: 50000 },
} as const;
export type QuotaKind = keyof typeof AI_QUOTAS;

export async function visitorSubject(req: Request): Promise<string> {
  const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-real-ip") ?? "local";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`ip:${ip}`));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

async function currentRequest(req?: Request): Promise<Request> {
  if (req) return req;
  const { getRequest } = await import("@tanstack/react-start/server");
  return getRequest();
}

/** Returns true and records the call when the visitor is within limits; false when a cap is reached. */
export async function takeQuota(kind: QuotaKind, lang: string, req?: Request): Promise<boolean> {
  const limits = AI_QUOTAS[kind];
  const subject = await visitorSubject(await currentRequest(req));
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const now = Date.now();
  const since = (ms: number) => new Date(now - ms).toISOString();
  const count = async (from: string, own: boolean) => {
    let q = supabaseAdmin.from("ask_usage").select("id", { count: "exact", head: true }).eq("source", kind).gte("created_at", from);
    if (own) q = q.eq("subject", subject);
    const { count: n, error } = await q;
    if (error) throw new Error("Usage check unavailable.");
    return n ?? 0;
  };
  const [hour, day, global] = await Promise.all([count(since(3600e3), true), count(since(86400e3), true), count(since(86400e3), false)]);
  if (global >= limits.globalPerDay || day >= limits.perDay || hour >= limits.perHour) return false;
  await supabaseAdmin.from("ask_usage").insert({ subject, source: kind, lang: lang === "vi" ? "vi" : "en" });
  return true;
}
