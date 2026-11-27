import { beforeEach, describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ userId: "owner", premium: false, orders: [] as { id: string; user_id: string; kind: string; status: string; amount_vnd: number; transfer_code: string }[], wrote: vi.fn(), signedIn: true }));
vi.mock("@tanstack/react-start", () => ({ createServerFn: () => {
  let protectedFn = false;
  const builder = { middleware() { protectedFn = true; return builder; }, inputValidator() { return builder; }, handler(fn: (args: any) => unknown) { return async (args: any = {}) => { if (protectedFn && !state.signedIn) throw new Error("Unauthorized"); return fn({ data: args.data, context: { userId: state.userId, supabase: client } }); }; } };
  return builder;
} }));
function query(table: string) {
  const filters: Record<string, unknown> = {}; let inserted: any = null;
  const q = { select() { return q; }, eq(k: string, v: unknown) { filters[k] = v; return q; }, order() { return q; }, limit() { return q; },
    insert(data: any) { inserted = data; return q; },
    async single() { const row = { status: "pending", ...inserted, id: "new-order" }; state.orders.push(row); return { data: row, error: null }; },
    async maybeSingle() {
      if (table === "entitlements") return { data: { premium: state.premium }, error: null };
      return { data: state.orders.find((o) => Object.entries(filters).every(([k, v]) => (o as unknown as Record<string, unknown>)[k] === v)) ?? null, error: null };
    }, upsert: async () => ({ error: null }),
  }; return q;
}
const client = { from: query };
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: (table: string) => table === "reading_cache" ? { select() { return this; }, eq() { return this; }, maybeSingle: async () => ({ data: null }), upsert: async () => ({ error: null }) } : query(table) } }));
vi.mock("@/lib/ai/quota.server", () => ({ takeQuota: async () => true }));
vi.mock("@/lib/skills/skill-reading.server", () => ({ writeSkillMatch: state.wrote }));
const { coupleAccessStatus, coupleFullReport, startCoupleCheckout } = await import("@/data/couple.functions");
const facts = { gender: "male" as const, birthYear: 1990, pillars: "", bureau: "", soul: "", body: "", palaces: [] };
beforeEach(() => { state.premium = false; state.orders = []; state.signedIn = true; state.wrote.mockReset(); });
describe("server-owned couple unlock", () => {
  it("rejects unsigned callers", async () => { state.signedIn = false; await expect(coupleAccessStatus()).rejects.toThrow("Unauthorized"); });
  it("refuses the detailed writer for an unpaid account", async () => {
    const r = await coupleFullReport({ data: { a: facts, b: facts, lang: "en" } }); expect(r.sections).toEqual([]); expect(state.wrote).not.toHaveBeenCalled();
  });
  it("does not grant couple access for palm, pending or another owner's paid order", async () => {
    state.orders = [
      { id: "palm", user_id: "owner", kind: "palm", status: "paid", amount_vnd: 99_000, transfer_code: "x" },
      { id: "pending", user_id: "owner", kind: "compatibility", status: "pending", amount_vnd: 99_000, transfer_code: "y" },
      { id: "other", user_id: "other", kind: "compatibility", status: "paid", amount_vnd: 99_000, transfer_code: "z" },
    ]; expect((await coupleAccessStatus()).unlocked).toBe(false);
  });
  it("accepts only this account's paid couple order", async () => {
    state.orders = [{ id: "paid", user_id: "owner", kind: "compatibility", status: "paid", amount_vnd: 99_000, transfer_code: "x" }]; expect((await coupleAccessStatus()).unlocked).toBe(true);
  });
  it("retains already purchased premium partner access without charging twice", async () => { state.premium = true; expect((await startCoupleCheckout()).unlocked).toBe(true); expect(state.orders).toHaveLength(0); });
  it("creates a couple-only 99,000 VND checkout and reuses only that pending order", async () => {
    const first = await startCoupleCheckout(); expect(first.checkout?.amount).toBe(99_000); expect(state.orders[0]?.kind).toBe("compatibility");
    const second = await startCoupleCheckout(); expect(second.checkout?.orderId).toBe(first.checkout?.orderId); expect(state.orders).toHaveLength(1);
  });
});