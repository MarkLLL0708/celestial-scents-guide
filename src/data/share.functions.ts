import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { ShareChapter } from "@/lib/shareSummary";

const chapter = z.object({
  title: z.string().trim().min(1).max(80),
  bullets: z.array(z.string().trim().max(180)).max(3),
  anchor: z.string().trim().max(200),
}).strict();
const shareInput = z.object({
  lang: z.enum(["en", "vi"]),
  tier: z.enum(["free", "premium", "palm", "number", "compatibility"]),
  chapters: z.array(chapter).min(1).max(15),
}).strict();

/** Creates a public summary page. Only short teaser text is accepted (no names or birth details); usage is capped per visitor. */
export const createSharedReading = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => shareInput.parse(d))
  .handler(async ({ data }) => {
    const { takeQuota } = await import("@/lib/ai/quota.server");
    if (!(await takeQuota("share", data.lang))) return { id: null as string | null, error: "limited" as const };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin.from("shared_readings").insert({ lang: data.lang, tier: data.tier, chapters: data.chapters }).select("id").single();
    if (error || !row) { console.error("createSharedReading", error); return { id: null as string | null, error: "failed" as const }; }
    return { id: row.id as string | null, error: null };
  });

/** Public read of a single shared reading summary by its unguessable id (contains no name or birth details). */
export const getSharedReading = createServerFn({ method: "GET" })
  .inputValidator((d: { id: string }) => z.object({ id: z.string().regex(/^[a-f0-9]{6,32}$/) }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin.from("shared_readings").select("id,lang,tier,chapters").eq("id", data.id).maybeSingle();
    if (!row) return null;
    return { id: row.id, lang: row.lang as "en" | "vi", tier: row.tier as "free" | "premium" | "palm" | "number" | "compatibility", chapters: row.chapters as unknown as ShareChapter[] };
  });
