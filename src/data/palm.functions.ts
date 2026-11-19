import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { PALM_PRICE_VND, normalizeAccount, normalizeBank, transferCode, vietQrBackupUrl, vietQrUrl } from "@/lib/membership";
import { cleanScan, fullReading } from "@/lib/palm/engine";

/** Free, sign-in-free scan. The photo is analysed in memory and never stored. */
export const analyzePalm = createServerFn({ method: "POST" })
  .inputValidator(z.object({ image: z.string().startsWith("data:image/").max(2_500_000), lang: z.enum(["vi", "en"]), key: z.string().regex(/^[a-f0-9]{64}$/).optional() }))
  .handler(async ({ data }) => {
    // Same photo -> same reading: reuse the stored observation (scan JSON only, never the photo).
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const path = data.key ? `palm-cache-v4/${data.key}.json` : null;
    if (path) {
      const { data: hit } = await supabaseAdmin.storage.from("skills").download(path);
      if (hit) { try { return { error: null, scan: cleanScan(JSON.parse(await hit.text())) }; } catch { /* rescan */ } }
    }
    const { takeQuota } = await import("@/lib/ai/quota.server");
    const { PALM_TEST_OPEN } = await import("@/lib/palm/test-mode");
    // Test mode: no scan limit so the owner can test freely. The limit returns when PALM_TEST_OPEN is switched off.
    if (!PALM_TEST_OPEN && !(await takeQuota("palm", data.lang))) return { error: "limit" as const, scan: null };
    try {
      const { scanPalm } = await import("@/lib/palm/scan.server");
      const scan = await scanPalm(data.image);
      if (!scan.isPalm) return { error: "not-palm" as const, scan: null };
      if (path) await supabaseAdmin.storage.from("skills").upload(path, JSON.stringify(scan), { contentType: "application/json", upsert: true });
      return { error: null, scan };
    } catch (e) {
      console.error("palm scan failed", e);
      return { error: "failed" as const, scan: null };
    }
  });

/** Whether this account has paid for the full palm reading. */
export const palmAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.from("orders").select("id").eq("kind", "palm").eq("status", "paid").limit(1).maybeSingle();
    return { unlocked: Boolean(data) };
  });

export const startPalmCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: open } = await supabaseAdmin.from("orders").select("id,transfer_code,amount_vnd").eq("user_id", context.userId).eq("kind", "palm").eq("status", "pending").limit(1).maybeSingle();
    let order = open;
    if (!order) {
      const { data, error } = await supabaseAdmin.from("orders").insert({ user_id: context.userId, kind: "palm", amount_vnd: PALM_PRICE_VND, transfer_code: transferCode() }).select("id,transfer_code,amount_vnd").single();
      if (error || !data) throw new Error("Could not create the order.");
      order = data;
    }
    const bank = normalizeBank(process.env["SEPAY_BANK_NAME"]);
    const acc = normalizeAccount(process.env["SEPAY_BANK_ACCOUNT"]);
    return { orderId: order.id, code: order.transfer_code, amount: order.amount_vnd, qrUrl: vietQrUrl(bank, acc, order.amount_vnd, order.transfer_code), backupQrUrl: vietQrBackupUrl(bank, acc, order.amount_vnd, order.transfer_code), bank, account: acc };
  });

/** Paid sections are only computed here, after the server confirms a paid palm order. */
export const palmFullReading = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ scan: z.unknown(), lang: z.enum(["vi", "en"]) }))
  .handler(async ({ data, context }) => {
    const { data: paid } = await context.supabase.from("orders").select("id").eq("kind", "palm").eq("status", "paid").limit(1).maybeSingle();
    if (!paid) return { locked: true as const, reading: null };
    return { locked: false as const, reading: fullReading(cleanScan(data.scan), data.lang, new Date()) };
  });

/** Test-only: full reading without sign-in while PALM_TEST_OPEN is on; refuses once it is switched off. */
export const palmTestReading = createServerFn({ method: "POST" })
  .inputValidator(z.object({ scan: z.unknown(), lang: z.enum(["vi", "en"]) }))
  .handler(async ({ data }) => {
    const { PALM_TEST_OPEN } = await import("@/lib/palm/test-mode");
    if (!PALM_TEST_OPEN) return { locked: true as const, reading: null };
    return { locked: false as const, reading: fullReading(cleanScan(data.scan), data.lang, new Date()) };
  });
