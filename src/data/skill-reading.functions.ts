import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { FREE_TOPICS, PREMIUM_TOPICS } from "@/lib/membership";

export const facts = z.object({
  gender: z.enum(["male", "female"]),
  birthYear: z.number().int().min(1900).max(2100),
  pillars: z.string().max(60),
  bureau: z.string().max(30),
  soul: z.string().max(20),
  body: z.string().max(20),
  palaces: z.array(z.object({
    name: z.string().max(10), stem: z.string().max(4), branch: z.string().max(4), isBody: z.boolean(),
    decade: z.tuple([z.number().int(), z.number().int()]),
    major: z.array(z.string().max(16)).max(8), minor: z.array(z.string().max(16)).max(30),
    stars: z.array(z.object({ name: z.string().max(16), brightness: z.string().max(8), mutagen: z.string().max(8) })).max(40).optional(),
  })).length(12),
});
const lang = z.enum(["en", "vi"]);

const readingInput = z.object({
  facts, lang,
  ctx: z.object({ rel: z.string().max(20), work: z.string().max(20), health: z.string().max(20), year: z.number().int().min(1900).max(2200), same: z.object({ birthOrder: z.string().max(24).optional(), father: z.string().max(24).optional(), mother: z.string().max(24).optional(), spouse: z.string().max(24).optional() }).optional() }),
  topic: z.string().max(20).optional(),
});
type ReadingInput = z.infer<typeof readingInput>;
async function run(data: ReadingInput, allowed: readonly string[]) {
  // One tab at a time keeps each answer fast; an unknown topic falls back to the whole allowed set.
  const topics = data.topic && allowed.includes(data.topic) ? [data.topic] : allowed;
  const { writeSkillReading } = await import("@/lib/skills/skill-reading.server");
  try {
    const sections = await writeSkillReading(data.facts, data.ctx, data.lang, topics);
    return { sections: sections.map(({ id, title, lines }) => ({ id, title, lines })), error: null as string | null };
  } catch (e) {
    console.error("skillReading", e);
    return { sections: [] as { id: string; title: string; lines: string[] }[], error: readingError(e, data.lang) };
  }
}

/** Free reading (no sign-in): personality + December 2026 – June 2027 only. Capped per visitor and globally so anonymous traffic cannot run up AI costs. */
export const skillReading = createServerFn({ method: "POST" })
  .inputValidator(readingInput)
  .handler(async ({ data }) => {
    const { takeQuota } = await import("@/lib/ai/quota.server");
    let allowed = false;
    try { allowed = await takeQuota("skill", data.lang); } catch (e) { console.error("skillReading quota", e); }
    if (!allowed) {
      return { sections: [] as { id: string; title: string; lines: string[] }[], error: data.lang === "vi" ? "Hôm nay bạn đã xem rất nhiều bài luận. Vui lòng quay lại sau ít phút." : "You've requested many readings in a short time. Please try again a little later." };
    }
    return run(data, FREE_TOPICS);
  });

/** Premium chapters: signed in and paid. The server checks the entitlement; the screen cannot unlock it. */
export const premiumReading = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(readingInput)
  .handler(async ({ data, context }) => {
    const { data: ent } = await context.supabase.from("entitlements").select("premium").eq("user_id", context.userId).maybeSingle();
    if (!ent?.premium) return { sections: [], error: data.lang === "vi" ? "Cần mở khóa bản Chuyên Luận để xem phần này." : "Unlock the full reading to see this." };
    return run(data, PREMIUM_TOPICS);
  });

export const skillMatch = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ a: facts, b: facts, year: z.number().int(), lang }))
  .handler(async ({ data, context }) => {
    const { data: ent } = await context.supabase.from("entitlements").select("premium").eq("user_id", context.userId).maybeSingle();
    if (!ent?.premium) return { title: "", lines: [], score: null, error: data.lang === "vi" ? "Cần mở khóa bản Chuyên Luận." : "Unlock the full reading first." };
    const { writeSkillMatch } = await import("@/lib/skills/skill-reading.server");
    try {
      const m = await writeSkillMatch(data.a, data.b, data.year, data.lang);
      return { title: m.title, lines: m.lines, score: (m as { score?: number | null }).score ?? null, error: null as string | null };
    } catch (e) {
      console.error("skillMatch", e);
      return { title: "", lines: [], score: null, error: readingError(e, data.lang) };
    }
  });

function readingError(error: unknown, lang: "en" | "vi") {
  const e = error as { statusCode?: number; responseBody?: string; message?: string };
  if (e?.responseBody) {
    try {
      const body = JSON.parse(e.responseBody);
      const message = body?.error?.message ?? body?.message;
      if (typeof message === "string" && [400, 401, 402, 403, 404, 429].includes(e.statusCode ?? 0)) return message;
    } catch { /* Do not expose unstructured provider responses. */ }
  }
  return lang === "vi" ? "Chưa viết được bài luận lúc này. Vui lòng kiểm tra quyền truy cập AI trước khi thử lại." : "The reading is unavailable right now. Check AI access before starting another request.";
}

/** Free 4-digit number check (phone, car plate, home). Only calculated chart facts and the digits are sent. */
export const numberReading = createServerFn({ method: "POST" })
  .inputValidator(z.object({ facts, digits: z.string().regex(/^\d{4}$/), kind: z.enum(["phone", "car", "home"]), year: z.number().int().min(1900).max(2200), lang }))
  .handler(async ({ data }) => {
    const raw = JSON.stringify(["number-v1", data.facts, data.digits, data.kind, data.year, data.lang]);
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
    const key = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: hit } = await supabaseAdmin.from("reading_cache").select("title,lines").eq("key", key).maybeSingle();
    if (hit && Array.isArray(hit.lines)) {
      const lines = hit.lines.filter((l): l is string => typeof l === "string");
      if (lines.length) return { title: hit.title, lines, error: null as string | null };
    }
    const { takeQuota } = await import("@/lib/ai/quota.server");
    let allowed = false;
    try { allowed = await takeQuota("skill", data.lang); } catch (e) { console.error("numberReading quota", e); }
    if (!allowed) return { title: "", lines: [] as string[], error: data.lang === "vi" ? "Bạn đã dùng nhiều lượt hôm nay. Vui lòng quay lại sau." : "You've used many checks today. Please try again later." };
    const { writeNumberReading } = await import("@/lib/skills/skill-reading.server");
    try {
      const s = await writeNumberReading(data.facts, data.digits, data.kind, data.year, data.lang);
      await supabaseAdmin.from("reading_cache").upsert({ key, title: s.title, lines: s.lines }, { onConflict: "key", ignoreDuplicates: true });
      return { title: s.title, lines: s.lines, error: null as string | null };
    } catch (e) {
      console.error("numberReading", e);
      return { title: "", lines: [] as string[], error: readingError(e, data.lang) };
    }
  });

/** Birth-hour finder: 2–4 candidate charts (calculated in the browser) + the person's own life events. Shares the free-reading quota. */
export const rectifyHour = createServerFn({ method: "POST" })
  .inputValidator(z.object({
    candidates: z.array(z.object({ time: z.string().regex(/^\d{2}:\d{2}$/), facts })).min(2).max(4),
    answers: z.record(z.string().max(20), z.string().max(400)),
    year: z.number().int().min(1900).max(2200),
    lang,
  }))
  .handler(async ({ data }) => {
    const { takeQuota } = await import("@/lib/ai/quota.server");
    let allowed = false;
    try { allowed = await takeQuota("skill", data.lang); } catch (e) { console.error("rectify quota", e); }
    if (!allowed) return { result: null, error: data.lang === "vi" ? "Bạn đã dùng nhiều lượt hôm nay. Vui lòng quay lại sau." : "You've used many checks today. Please try again later." };
    const { writeHourRectification } = await import("@/lib/skills/skill-reading.server");
    try {
      return { result: await writeHourRectification(data.candidates, data.answers, data.year, data.lang), error: null as string | null };
    } catch (e) {
      console.error("rectifyHour", e);
      return { result: null, error: readingError(e, data.lang) };
    }
  });
