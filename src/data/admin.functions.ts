import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertAdmin(ctx: { supabase: any; userId: string }) {
  const { data } = await ctx.supabase.rpc("has_role", { user_id: ctx.userId, role: "admin" });
  if (!data) throw new Error("Forbidden");
}

const codeSchema = z.string().trim().toLowerCase().regex(/^[a-z0-9-]{2,32}$/);

/** Headline numbers, sales-link performance and support tickets for the owner dashboard. */
export const adminOverview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const sb = context.supabase;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [orders, ships, refunds, links, clicks, attrs, inquiries] = await Promise.all([
      supabaseAdmin.from("orders").select("id,user_id,kind,amount_vnd,status,paid_at,created_at").limit(5000),
      supabaseAdmin.from("remedy_shipments").select("order_id,tracking_code"),
      supabaseAdmin.from("refund_requests").select("id,status"),
      sb.from("sales_links").select("code,name,created_at").order("created_at", { ascending: false }),
      sb.from("sales_clicks").select("code").limit(50000),
      sb.from("sales_attributions").select("user_id,code"),
      sb.from("support_inquiries").select("id,ticket,name,email,topic,message,ai_answer,status,created_at").order("created_at", { ascending: false }).limit(100),
    ]);
    const all = orders.data ?? [];
    const paid = all.filter((o) => o.status === "paid");
    const today = new Date().toISOString().slice(0, 10);
    const paidIds = new Set(paid.map((o) => o.id));
    const userCode = new Map((attrs.data ?? []).map((a) => [a.user_id, a.code]));
    const stats = (links.data ?? []).map((l) => {
      const mine = paid.filter((o) => userCode.get(o.user_id) === l.code);
      return {
        ...l,
        clicks: (clicks.data ?? []).filter((c) => c.code === l.code).length,
        signups: (attrs.data ?? []).filter((a) => a.code === l.code).length,
        sales: mine.length,
        revenue: mine.reduce((s, o) => s + o.amount_vnd, 0),
      };
    });
    return {
      metrics: {
        revenue: paid.reduce((s, o) => s + o.amount_vnd, 0),
        todayOrders: paid.filter((o) => (o.paid_at ?? o.created_at).slice(0, 10) === today).length,
        pendingOrders: all.filter((o) => o.status === "pending").length,
        unshipped: (ships.data ?? []).filter((s) => paidIds.has(s.order_id) && !s.tracking_code).length,
        openRefunds: (refunds.data ?? []).filter((r) => r.status === "submitted" || r.status === "pending").length,
        openTickets: (inquiries.data ?? []).filter((i) => i.status === "pending_staff_review").length,
      },
      links: stats,
      inquiries: inquiries.data ?? [],
    };
  });

export const createSalesLink = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ code: codeSchema, name: z.string().trim().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("sales_links").insert({ code: data.code, name: data.name });
    return { error: error ? (error.code === "23505" ? "taken" : "error") : null };
  });

export const deleteSalesLink = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ code: codeSchema }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    await context.supabase.from("sales_links").delete().eq("code", data.code);
    return { ok: true };
  });

export const markInquiry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    await context.supabase.from("support_inquiries").update({ status: "resolved_staff" }).eq("id", data.id);
    return { ok: true };
  });

/** Public: counts a visit from a sales link; unknown codes are ignored. */
export const recordSalesClick = createServerFn({ method: "POST" })
  .inputValidator(z.object({ code: codeSchema }))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: link } = await supabaseAdmin.from("sales_links").select("code").eq("code", data.code).maybeSingle();
    if (!link) return { ok: false };
    const { takeQuota } = await import("@/lib/ai/quota.server");
    let allowed = false;
    try { allowed = await takeQuota("click", "en"); } catch (e) { console.error("click quota", e); }
    if (!allowed) return { ok: true };
    await supabaseAdmin.from("sales_clicks").insert({ code: link.code });
    return { ok: true };
  });

/** Signed-in: first sales link a customer arrived from gets credit for their purchases. */
export const claimSalesRef = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ code: codeSchema }))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: link } = await supabaseAdmin.from("sales_links").select("code").eq("code", data.code).maybeSingle();
    if (!link) return { ok: false };
    await supabaseAdmin.from("sales_attributions").upsert({ user_id: context.userId, code: link.code }, { onConflict: "user_id", ignoreDuplicates: true });
    return { ok: true };
  });
