import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import type { ShareChapter } from "@/lib/shareSummary";

/** Public read of a shared reading summary (contains no name or birth details). */
export const getSharedReading = createServerFn({ method: "GET" })
  .inputValidator((d: { id: string }) => z.object({ id: z.string().regex(/^[a-f0-9]{6,32}$/) }).parse(d))
  .handler(async ({ data }) => {
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
    const sb = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      } },
    });
    const { data: row } = await sb.from("shared_readings").select("id,lang,tier,chapters").eq("id", data.id).maybeSingle();
    if (!row) return null;
    return { id: row.id, lang: row.lang as "en" | "vi", tier: row.tier as "free" | "premium", chapters: row.chapters as unknown as ShareChapter[] };
  });
