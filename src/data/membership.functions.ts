import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { MASTER_MINUTES, MASTER_PRICE_VND, PREMIUM_PRICE_VND, claimOpen, guaranteeCredit, masterSlots, normalizeAccount, normalizeBank, transferCode, vietQrBackupUrl, vietQrUrl } from "@/lib/membership";

/** Always returns a QR: secrets are cleaned, and missing ones fall back to the business account. */
function qr(amount: number, code: string) {
  const bank = normalizeBank(process.env["SEPAY_BANK_NAME"]);
  const acc = normalizeAccount(process.env["SEPAY_BANK_ACCOUNT"]);
  return { qrUrl: vietQrUrl(bank, acc, amount, code), backupQrUrl: vietQrBackupUrl(bank, acc, amount, code), bank, account: acc };
}

/** Booking statuses that no longer hold a Grand Master slot. */
const SLOT_FREE_STATUSES = ["cancelled", "expired", "paid_after_expiry"] as const;

/** A refund request that is pending or approved blocks turning the same order into consultation credit. */
async function hasOpenRefund(admin: any, orderId: string) {
  const { data } = await admin.from("refund_requests").select("id").eq("order_id", orderId).neq("status", "declined").limit(1);
  return Boolean(data?.length);
}

async function isAdmin(ctx: { supabase: any; userId: string }) {
  const { data } = await ctx.supabase.rpc("has_role", { user_id: ctx.userId, role: "admin" });
  return Boolean(data);
}

/** Everything the signed-in member can see about their own membership. */
export const myMembership = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const sb = context.supabase;
    const [ent, orders, bookings, claims] = await Promise.all([
      sb.from("entitlements").select("premium,credit_vnd").eq("user_id", context.userId).maybeSingle(),
      sb.from("orders").select("id,kind,amount_vnd,status,transfer_code,created_at,paid_at").order("created_at", { ascending: false }),
      sb.from("consultation_bookings").select("id,slot_at,status,price_vnd,credit_applied_vnd,meeting_link").order("slot_at"),
      sb.from("guarantee_claims").select("id,status,credit_vnd,created_at"),
    ]);
    return {
      premium: Boolean(ent.data?.premium),
      credit: ent.data?.credit_vnd ?? 0,
      orders: orders.data ?? [],
      bookings: bookings.data ?? [],
      claims: claims.data ?? [],
      claimOpen: claimOpen(Date.now()),
    };
  });

/** Reuses an open premium order or creates one with a fresh transfer code; price is set here, never by the screen. */
export const startPremiumCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: open } = await supabaseAdmin.from("orders").select("id,transfer_code,amount_vnd").eq("user_id", context.userId).eq("kind", "premium").eq("status", "pending").maybeSingle();
    let order = open;
    if (!order) {
      const { data, error } = await supabaseAdmin.from("orders").insert({ user_id: context.userId, kind: "premium", amount_vnd: PREMIUM_PRICE_VND, transfer_code: transferCode() }).select("id,transfer_code,amount_vnd").single();
      if (error || !data) throw new Error("Could not create the order.");
      order = data;
    }
    return { orderId: order.id, code: order.transfer_code, amount: order.amount_vnd, ...qr(order.amount_vnd, order.transfer_code) };
  });

export const orderStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const { data: o } = await context.supabase.from("orders").select("status").eq("id", data.id).maybeSingle();
    return { status: o?.status ?? "missing" };
  });

/** Open Grand Master slots (taken ones removed). */
export const masterAvailability = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.rpc("expire_stale_bookings");
    const slots = masterSlots(Date.now());
    const { data } = await supabaseAdmin.from("consultation_bookings").select("slot_at").not("status", "in", `(${SLOT_FREE_STATUSES.join(",")})`).gte("slot_at", slots[0]!);
    const taken = new Set((data ?? []).map((b) => new Date(b.slot_at).toISOString()));
    return { slots: slots.filter((s) => !taken.has(s)), price: MASTER_PRICE_VND, minutes: MASTER_MINUTES };
  });

export const bookMaster = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({
    slot: z.string().datetime(),
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().max(255),
    questions: z.string().trim().max(4000),
  }))
  .handler(async ({ data, context }) => {
    if (!masterSlots(Date.now()).includes(new Date(data.slot).toISOString())) throw new Error("This time is not available.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // One transaction: expire stale holds, lock the credit balance, insert the booking, deduct credit and create the order.
    const { data: res, error } = await supabaseAdmin.rpc("book_master", {
      _user: context.userId, _slot: new Date(data.slot).toISOString(), _minutes: MASTER_MINUTES, _name: data.name, _email: data.email,
      _questions: data.questions, _price: MASTER_PRICE_VND, _code: transferCode(),
    });
    if (error || !res) { console.error("book_master", error); throw new Error("Could not create the booking."); }
    const r = res as { error: string | null; booking_id?: string; applied?: number; order_id?: string | null; code?: string; amount?: number };
    if (r.error === "taken" || !r.booking_id) return { error: "taken" as const };
    if (!r.order_id || !r.code || !r.amount) return { error: null, bookingId: r.booking_id, paid: true as const };
    return { error: null, bookingId: r.booking_id, paid: false as const, orderId: r.order_id, code: r.code, amount: r.amount, applied: r.applied ?? 0, ...qr(r.amount, r.code) };
  });

/** Option B claim: paid premium members, 1 Oct – 31 Dec 2027, one claim per order. */
export const submitClaim = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ reason: z.string().trim().min(20).max(1500) }))
  .handler(async ({ data, context }) => {
    if (!claimOpen(Date.now())) return { error: "closed" as const };
    const { data: order } = await context.supabase.from("orders").select("id").eq("kind", "premium").eq("status", "paid").limit(1).maybeSingle();
    if (!order) return { error: "not_premium" as const };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (await hasOpenRefund(supabaseAdmin, order.id)) return { error: "refund_requested" as const };
    const { error } = await supabaseAdmin.from("guarantee_claims").insert({ user_id: context.userId, order_id: order.id, reason: data.reason });
    return { error: error ? ("duplicate" as const) : null };
  });

export const adminPayments = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    if (!(await isAdmin(context))) throw new Error("Forbidden");
    const sb = context.supabase;
    const [orders, bookings, claims] = await Promise.all([
      sb.from("orders").select("id,kind,amount_vnd,paid_vnd,status,transfer_code,created_at").order("created_at", { ascending: false }).limit(100),
      sb.from("consultation_bookings").select("id,slot_at,full_name,zalo,contact_email,questions,status,price_vnd,credit_applied_vnd").order("slot_at").limit(100),
      sb.from("guarantee_claims").select("id,order_id,reason,status,credit_vnd,created_at").order("created_at", { ascending: false }).limit(100),
    ]);
    return { orders: orders.data ?? [], bookings: bookings.data ?? [], claims: claims.data ?? [] };
  });

/** Approving credits 30% of the paid fee to the member's Grand Master balance. */
export const decideClaim = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid(), approve: z.boolean() }))
  .handler(async ({ data, context }) => {
    if (!(await isAdmin(context))) throw new Error("Forbidden");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: claim } = await supabaseAdmin.from("guarantee_claims").select("id,user_id,order_id,status").eq("id", data.id).single();
    if (!claim || claim.status !== "submitted") return { ok: false };
    if (!data.approve) {
      await supabaseAdmin.from("guarantee_claims").update({ status: "rejected", decided_at: new Date().toISOString() }).eq("id", claim.id);
      return { ok: true };
    }
    const { data: order } = await supabaseAdmin.from("orders").select("amount_vnd").eq("id", claim.order_id).single();
    const credit = guaranteeCredit(order?.amount_vnd ?? 0);
    // Claim the decision first (only one concurrent click wins), then add credit atomically.
    const { data: won } = await supabaseAdmin.from("guarantee_claims").update({ status: "approved", credit_vnd: credit, decided_at: new Date().toISOString() }).eq("id", claim.id).eq("status", "submitted").select("id");
    if (!won?.length) return { ok: false };
    const { error } = await supabaseAdmin.rpc("add_credit", { _user: claim.user_id, _amount: credit });
    return { ok: !error };
  });

/** Donation order for a digital incense offering; amount comes from the tier list, never the screen. */
/** One click after a paid reading: 30% of the paid fee moves to the member's Grand Master credit, once per order. */
export const applyReadingCredit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: order } = await context.supabase.from("orders").select("id,amount_vnd").eq("kind", "premium").eq("status", "paid").order("paid_at", { ascending: false }).limit(1).maybeSingle();
    if (!order) return { error: "not_premium" as const, credit: 0 };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (await hasOpenRefund(supabaseAdmin, order.id)) return { error: "refund_requested" as const, credit: 0 };
    const { data: existing } = await supabaseAdmin.from("guarantee_claims").select("id,credit_vnd").eq("order_id", order.id).maybeSingle();
    const { data: ent } = await supabaseAdmin.from("entitlements").select("credit_vnd").eq("user_id", context.userId).maybeSingle();
    if (existing) return { error: null, credit: ent?.credit_vnd ?? 0 };
    const credit = guaranteeCredit(order.amount_vnd);
    const { error } = await supabaseAdmin.from("guarantee_claims").insert({ user_id: context.userId, order_id: order.id, reason: "Reading credit transferred to Grand Master consultation", status: "approved", credit_vnd: credit, decided_at: new Date().toISOString() });
    // The one-claim-per-order insert is the lock: a second concurrent click fails here and adds nothing.
    if (error) return { error: null, credit: ent?.credit_vnd ?? 0 };
    const { data: total } = await supabaseAdmin.rpc("add_credit", { _user: context.userId, _amount: credit });
    return { error: null, credit: (total as number | null) ?? (ent?.credit_vnd ?? 0) + credit };
  });

export const startIncenseOffering = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ tier: z.enum(["binh-an", "khai-van", "dai-cat"]) }))
  .handler(async ({ data, context }) => {
    const { incenseAmount } = await import("@/lib/membership");
    const amount = incenseAmount(data.tier)!;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order, error } = await supabaseAdmin.from("orders").insert({ user_id: context.userId, kind: `incense:${data.tier}`, amount_vnd: amount, transfer_code: transferCode() }).select("id,transfer_code,amount_vnd").single();
    if (error || !order) throw new Error("Could not create the order.");
    return { orderId: order.id, code: order.transfer_code, amount: order.amount_vnd, ...qr(order.amount_vnd, order.transfer_code) };
  });

/** Remedy kit order: price and J&T shipping are computed here from the province, never sent by the screen. */
export const startRemedyCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({
    capsule: z.enum(["FATE", "SOUL", "UNLOCK", "MIND"]),
    name: z.string().trim().min(2).max(80),
    phone: z.string().trim().regex(/^[0-9+ .-]{9,15}$/),
    province: z.string().trim().max(60),
    address: z.string().trim().min(8).max(300),
  }))
  .handler(async ({ data, context }) => {
    const { isProvince, shippingFor } = await import("@/lib/shipping");
    const { REMEDY_KIT_PRICE_VND } = await import("@/lib/tuvi/remedy-capsules");
    if (!isProvince(data.province)) throw new Error("Unknown province.");
    const { data: ent } = await context.supabase.from("entitlements").select("premium").eq("user_id", context.userId).maybeSingle();
    if (!ent?.premium) throw new Error("The remedy kit is available after unlocking the full reading.");
    const shipping = shippingFor(data.province);
    const amount = REMEDY_KIT_PRICE_VND + shipping;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order, error } = await supabaseAdmin.from("orders").insert({ user_id: context.userId, kind: `remedy:${data.capsule}`, amount_vnd: amount, transfer_code: transferCode() }).select("id,transfer_code,amount_vnd").single();
    if (error || !order) throw new Error("Could not create the order.");
    const { error: e2 } = await supabaseAdmin.from("remedy_shipments").insert({ order_id: order.id, user_id: context.userId, capsule: data.capsule, full_name: data.name, phone: data.phone, province: data.province, address: data.address, kit_vnd: REMEDY_KIT_PRICE_VND, shipping_vnd: shipping });
    if (e2) throw new Error("Could not save the address.");
    return { orderId: order.id, code: order.transfer_code, amount: order.amount_vnd, ...qr(order.amount_vnd, order.transfer_code) };
  });

/** The member's own remedy kit orders with payment and J&T tracking status. */
export const myRemedyOrders = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.from("remedy_shipments").select("order_id,capsule,province,kit_vnd,shipping_vnd,tracking_code,shipped_at,cancelled_at,created_at,orders(status,transfer_code,amount_vnd)").order("created_at", { ascending: false });
    return (data ?? []).map((r: any) => ({ id: r.order_id as string, capsule: r.capsule as string, province: r.province as string, amount: (r.orders?.amount_vnd ?? r.kit_vnd + r.shipping_vnd) as number, code: (r.orders?.transfer_code ?? "") as string, paid: r.orders?.status === "paid", refunded: Boolean(r.cancelled_at) || r.orders?.status === "refunded", tracking: r.tracking_code as string | null, created: r.created_at as string }));
  });

/** Admin: all remedy shipments with address, for packing and keying in J&T codes. */
export const adminRemedyOrders = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    if (!(await isAdmin(context))) throw new Error("Forbidden");
    const { data } = await context.supabase.from("remedy_shipments").select("order_id,capsule,full_name,phone,province,address,shipping_vnd,tracking_code,cancelled_at,created_at,orders(status,transfer_code,amount_vnd)").order("created_at", { ascending: false }).limit(200);
    return (data ?? []).map((r: any) => ({ id: r.order_id as string, capsule: r.capsule as string, name: r.full_name as string, phone: r.phone as string, province: r.province as string, address: r.address as string, amount: (r.orders?.amount_vnd ?? 0) as number, code: (r.orders?.transfer_code ?? "") as string, paid: r.orders?.status === "paid", tracking: r.tracking_code as string | null, cancelled: (r.cancelled_at ?? null) as string | null, created: r.created_at as string }));
  });

export const setRemedyTracking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid(), tracking: z.string().trim().regex(/^[A-Za-z0-9]{6,30}$/) }))
  .handler(async ({ data, context }) => {
    if (!(await isAdmin(context))) throw new Error("Forbidden");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: ship } = await supabaseAdmin.from("remedy_shipments").select("cancelled_at").eq("order_id", data.id).maybeSingle();
    if (ship?.cancelled_at) return { ok: false, reason: "refunded" as const };
    const { error } = await supabaseAdmin.from("remedy_shipments").update({ tracking_code: data.tracking.toUpperCase(), shipped_at: new Date().toISOString() }).eq("order_id", data.id).is("cancelled_at", null);
    return { ok: !error, reason: error ? ("error" as const) : undefined };
  });

/** Customer: paid orders they can ask a refund for, with any request already made. */
export const myRefundables = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [orders, reqs] = await Promise.all([
      context.supabase.from("orders").select("id,kind,amount_vnd,transfer_code,paid_at").eq("status", "paid").order("paid_at", { ascending: false }),
      context.supabase.from("refund_requests").select("order_id,status"),
    ]);
    const st = new Map((reqs.data ?? []).map((r) => [r.order_id, r.status]));
    return (orders.data ?? []).map((o) => ({ id: o.id, kind: o.kind, amount: o.amount_vnd, code: o.transfer_code, refund: (st.get(o.id) ?? null) as string | null }));
  });

/** Customer refund request: one per paid order; amount is taken from the order, never the screen. */
export const requestRefund = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({
    orderId: z.string().uuid(),
    reason: z.string().trim().min(10).max(1500),
    bank: z.string().trim().min(2).max(80),
    account: z.string().trim().regex(/^[0-9]{6,20}$/),
    holder: z.string().trim().min(2).max(80),
  }))
  .handler(async ({ data, context }) => {
    const { data: order } = await context.supabase.from("orders").select("id,amount_vnd").eq("id", data.orderId).eq("status", "paid").maybeSingle();
    if (!order) return { error: "not_found" as const };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: used } = await supabaseAdmin.from("guarantee_claims").select("id").eq("order_id", order.id).eq("status", "approved").limit(1);
    if (used?.length) return { error: "credit_used" as const };
    const { error } = await supabaseAdmin.from("refund_requests").insert({ user_id: context.userId, order_id: order.id, reason: data.reason, bank_name: data.bank, account_number: data.account, account_holder: data.holder.toUpperCase(), amount_vnd: order.amount_vnd });
    return { error: error ? ("duplicate" as const) : null };
  });

export const adminRefunds = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    if (!(await isAdmin(context))) throw new Error("Forbidden");
    const { data } = await context.supabase.from("refund_requests").select("id,reason,bank_name,account_number,account_holder,amount_vnd,status,created_at,orders(transfer_code,kind)").order("created_at", { ascending: false }).limit(200);
    return (data ?? []).map((r: any) => ({ id: r.id as string, reason: r.reason as string, bank: r.bank_name as string, account: r.account_number as string, holder: r.account_holder as string, amount: r.amount_vnd as number, status: r.status as string, created: r.created_at as string, code: (r.orders?.transfer_code ?? "") as string, kind: (r.orders?.kind ?? "") as string }));
  });

export const decideRefund = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid(), status: z.enum(["refunded", "declined"]) }))
  .handler(async ({ data, context }) => {
    if (!(await isAdmin(context))) throw new Error("Forbidden");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.status === "refunded") {
      // One transaction: mark refunded, revoke premium (unless another paid premium order), cancel a refunded booking.
      const { data: res, error } = await supabaseAdmin.rpc("apply_refund", { _request: data.id });
      return { ok: !error && res === "refunded" };
    }
    const { error } = await supabaseAdmin.from("refund_requests").update({ status: data.status, decided_at: new Date().toISOString() }).eq("id", data.id).eq("status", "pending");
    return { ok: !error };
  });
