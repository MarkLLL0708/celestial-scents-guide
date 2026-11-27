import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { cleanSegment, defaultsFor, describe, isCompatibilitySkill } from "@/lib/skills/routing";

type Ctx = { supabase: any; userId: string };
async function assertAdmin(context: Ctx) {
  const { data } = await context.supabase.rpc("has_role", { user_id: context.userId, role: "admin" });
  if (!data) throw new Error("Forbidden");
}

export const skillRows = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data, error } = await context.supabase
      .from("skills_manifest").select("*").order("skill_set").order("priority").order("name").limit(5000);
    if (error) throw new Error(error.message);
    return data;
  });

const upload = z.object({
  set: z.string().min(1).max(60),
  files: z.array(z.object({ path: z.string().min(1).max(400), text: z.string().max(5_000_000) })).min(1).max(40),
});

export const uploadSkills = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(upload)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const set = cleanSegment(data.set.toLowerCase());
    let saved = 0;
    for (const f of data.files) {
      if (!/\.md$/i.test(f.path)) continue;
      const coupleOnly = isCompatibilitySkill([], set, f.path);
      const sourcePath = coupleOnly ? f.path.replace(/(^|\/)输入契约\.md$/i, "$1input-contract.md") : f.path;
      const rel = sourcePath.split("/").filter(Boolean).map(cleanSegment).join("/");
      const path = `${set}/${rel}`;
      const { error: upErr } = await supabaseAdmin.storage
        .from("skills").upload(path, new Blob([f.text], { type: "text/markdown" }), { upsert: true, contentType: "text/markdown" });
      if (upErr) throw new Error(upErr.message);
      const { name, kind } = describe(rel);
      const size_kb = Math.round((new TextEncoder().encode(f.text).length / 1024) * 10) / 10;
      const d = defaultsFor(coupleOnly ? "pshehun" : set, name, kind);
      const { data: existing } = await supabaseAdmin.from("skills_manifest").select("id").eq("path", path).maybeSingle();
      if (existing) {
        const { error } = await supabaseAdmin.from("skills_manifest").update({ size_kb, updated_at: new Date().toISOString(), ...(coupleOnly ? d : {}) }).eq("id", existing.id);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await supabaseAdmin.from("skills_manifest").insert({ skill_set: set, name, path, kind, size_kb, ...d });
        if (error) throw new Error(error.message);
      }
      saved++;
    }
    return { saved };
  });

export const editSkill = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({
    id: z.string().uuid(),
    domains: z.array(z.string().max(30)).max(12),
    priority: z.number().int().min(0).max(999),
    risky: z.boolean(),
    enabled: z.boolean(),
  }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { id, ...rest } = data;
    const { error } = await context.supabase.from("skills_manifest").update({ ...rest, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteSkill = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin.from("skills_manifest").select("path").eq("id", data.id).maybeSingle();
    if (row) await supabaseAdmin.storage.from("skills").remove([row.path]);
    await supabaseAdmin.from("skills_manifest").delete().eq("id", data.id);
    return { ok: true };
  });
