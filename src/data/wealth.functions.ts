import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { computeWealth, fullWealth, parsePillars } from "@/lib/wealth/boss";
import { WEALTH_PRICE_VND, normalizeAccount, normalizeBank, transferCode, vietQrUrl, vietQrBackupUrl } from "@/lib/membership";

/** Only calculated chart facts arrive here: pillars, birth year and BaZi luck-period pillars. */
const input = z.object({
  pillars: z.string().max(20), birthYear: z.number().int().min(1900).max(2100), lang: z.enum(["vi", "en"]),
  cycles: z.array(z.object({ stem: z.string().length(1).optional(), branch: z.string().length(1), decade: z.tuple([z.number().int().min(0).max(130), z.number().int().min(0).max(130)]) })).min(1).max(12),
});

async function paid(context: { supabase: any; userId: string }) {
  const [ent, order] = await Promise.all([
    context.supabase.from("entitlements").select("premium").eq("user_id", context.userId).maybeSingle(),
    context.supabase.from("orders").select("id").eq("user_id", context.userId).eq("kind", "wealth").eq("status", "paid").limit(1).maybeSingle(),
  ]);
  if (ent.error || order.error) throw new Error("Access check unavailable.");
  return Boolean(ent.data?.premium) || Boolean(order.data);
}

export const wealthAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .handler(async ({ context }) => ({ unlocked: await paid(context) }));

/** Paid sections are computed only here, after the server confirms access. */
export const wealthFullReading = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(input)
  .handler(async ({ data, context }) => {
    if (!(await paid(context))) return { locked: true as const, sections: [] };
    const p = parsePillars(data.pillars);
    if (!p) return { locked: false as const, sections: [] };
    return { locked: false as const, sections: fullWealth(computeWealth(p, data.cycles), data.birthYear, data.lang) };
  });

export const startWealthCheckout = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    if (await paid(context)) return { unlocked: true as const, checkout: null };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: open } = await supabaseAdmin.from("orders").select("id,transfer_code,amount_vnd").eq("user_id", context.userId).eq("kind", "wealth").eq("status", "pending").order("created_at", { ascending: false }).limit(1).maybeSingle();
    let order = open;
    if (!order) {
      const { data, error } = await supabaseAdmin.from("orders").insert({ user_id: context.userId, kind: "wealth", amount_vnd: WEALTH_PRICE_VND, transfer_code: transferCode() }).select("id,transfer_code,amount_vnd").single();
      if (error || !data) throw new Error("Could not create the order.");
      order = data;
    }
    const bank = normalizeBank(process.env["SEPAY_BANK_NAME"]);
    const account = normalizeAccount(process.env["SEPAY_BANK_ACCOUNT"]);
    return { unlocked: false as const, checkout: { orderId: order.id, code: order.transfer_code, amount: order.amount_vnd, bank, account, qrUrl: vietQrUrl(bank, account, order.amount_vnd, order.transfer_code), backupQrUrl: vietQrBackupUrl(bank, account, order.amount_vnd, order.transfer_code) } };
  });
