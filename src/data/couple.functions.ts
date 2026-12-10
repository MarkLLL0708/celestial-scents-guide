import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { facts } from "./skill-reading.functions";
import { coupleAccess, COUPLE_PRICE_VND, type CoupleTier } from "@/lib/skills/couple-report";
import { normalizeAccount, normalizeBank, transferCode, vietQrUrl, vietQrBackupUrl } from "@/lib/membership";

const input = z.object({ a: facts, b: facts, lang: z.enum(["en", "vi"]) });
type Input = z.infer<typeof input>;
type Result = { sections: { id: string; text: string }[]; error: string | null };

async function access(context: { supabase: any; userId: string }) {
  const [ent, order] = await Promise.all([
    context.supabase.from("entitlements").select("premium").eq("user_id", context.userId).maybeSingle(),
    context.supabase.from("orders").select("id").eq("user_id", context.userId).eq("kind", "compatibility").eq("status", "paid").limit(1).maybeSingle(),
  ]);
  if (ent.error || order.error) throw new Error("Access check unavailable.");
  return coupleAccess(Boolean(ent.data?.premium), Boolean(order.data));
}
export const coupleAccessStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .handler(async ({ context }) => ({ unlocked: await access(context) }));

async function read(data: Input, tier: CoupleTier): Promise<Result> {
  const started = Date.now();
  try {
    const { takeQuota } = await import("@/lib/ai/quota.server");
    if (!(await takeQuota("skill", data.lang))) return { sections: [], error: data.lang === "vi" ? "Đã dùng nhiều lượt hôm nay. Vui lòng quay lại sau." : "You've used many readings today. Please try again later." };
    const year = new Date().getUTCFullYear();
    const raw = JSON.stringify(["couple-v2", tier, data, year]);
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
    const key = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { parseCoupleReport } = await import("@/lib/skills/couple-report");
    const { data: hit } = await supabaseAdmin.from("reading_cache").select("lines").eq("key", key).maybeSingle();
    if (hit && Array.isArray(hit.lines)) {
      try { return { sections: parseCoupleReport(hit.lines.filter((l): l is string => typeof l === "string").map((l) => l.replace("|", ": ")).join("\n"), tier), error: null }; } catch { /* Ignore invalid cache. */ }
    }
    const { writeSkillMatch } = await import("@/lib/skills/skill-reading.server");
    const result = await writeSkillMatch(data.a, data.b, year, data.lang, undefined, tier);
    const sections = parseCoupleReport(result.lines.map((l) => l.replace("|", ": ")).join("\n"), tier);
    await supabaseAdmin.from("reading_cache").upsert({ key, title: result.title, lines: result.lines }, { onConflict: "key", ignoreDuplicates: true });
    console.log(`[couple timing] tier=${tier} total_ms=${Date.now() - started}`);
    return { sections, error: null };
  } catch (e) {
    console.error("couple reading", e);
    return { sections: [], error: data.lang === "vi" ? "Chưa viết được bài luận. Thông tin của hai bạn vẫn còn, vui lòng thử lại sau." : "The reading is unavailable. Your inputs are preserved; please try again later." };
  }
}
export const couplePreview = createServerFn({ method: "POST" }).inputValidator(input)
  .handler(async ({ data }) => read(data, "free"));
export const coupleFullReport = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(input)
  .handler(async ({ data, context }) => {
    if (!(await access(context))) return { sections: [], error: data.lang === "vi" ? "Cần thanh toán để mở bản chi tiết." : "Payment is required for the detailed report." };
    return read(data, "full");
  });
export const startCoupleCheckout = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    if (await access(context)) return { unlocked: true as const, checkout: null };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: open, error: lookupError } = await supabaseAdmin.from("orders").select("id,transfer_code,amount_vnd").eq("user_id", context.userId).eq("kind", "compatibility").eq("status", "pending").order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (lookupError) throw new Error("Could not find an order.");
    let order = open;
    if (!order) {
      const { data, error } = await supabaseAdmin.from("orders").insert({ user_id: context.userId, kind: "compatibility", amount_vnd: COUPLE_PRICE_VND, transfer_code: transferCode() }).select("id,transfer_code,amount_vnd").single();
      if (error || !data) throw new Error("Could not create the order.");
      order = data;
    }
    const bank = normalizeBank(process.env["SEPAY_BANK_NAME"]);
    const account = normalizeAccount(process.env["SEPAY_BANK_ACCOUNT"]);
    return { unlocked: false as const, checkout: { orderId: order.id, code: order.transfer_code, amount: order.amount_vnd, bank, account, qrUrl: vietQrUrl(bank, account, order.amount_vnd, order.transfer_code), backupQrUrl: vietQrBackupUrl(bank, account, order.amount_vnd, order.transfer_code) } };
  });