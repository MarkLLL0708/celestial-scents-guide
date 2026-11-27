import { beforeEach, describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ premium: false, orders: [] as Record<string, unknown>[] }));
vi.mock("@tanstack/react-start", () => ({ createServerFn: () => { const b: any = { middleware: () => b, inputValidator: () => b, handler: (fn: any) => (args: any = {}) => fn({ data: args.data, context: { userId: "me", supabase: client } }) }; return b; } }));
function query(table: string) { const f: Record<string, unknown> = {}; const q: any = { select: () => q, eq: (k: string, v: unknown) => { f[k] = v; return q; }, limit: () => q,
  maybeSingle: async () => table === "entitlements" ? { data: { premium: state.premium }, error: null } : { data: state.orders.find((o) => Object.entries(f).every(([k, v]) => o[k] === v)) ?? null, error: null } }; return q; }
const client = { from: query };
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
const { wealthFullReading } = await import("@/data/wealth.functions");
const data = { pillars: "庚戌 癸未 乙未 己卯", birthYear: 1990, lang: "en" as const, cycles: "子丑寅卯辰巳午未申酉戌亥".split("").map((b, i) => ({ branch: b, decade: [2 + i * 10, 11 + i * 10] as [number, number] })) };
beforeEach(() => { state.premium = false; state.orders = []; });
describe("wealth verdict unlock", () => {
  it("stays locked without a paid wealth order", async () => { expect(await wealthFullReading({ data })).toEqual({ locked: true, sections: [] }); });
  it("a paid palm order does not unlock it", async () => { state.orders = [{ user_id: "me", kind: "palm", status: "paid" }]; expect((await wealthFullReading({ data })).locked).toBe(true); });
  it("a paid wealth order unlocks the three paid sections", async () => { state.orders = [{ user_id: "me", kind: "wealth", status: "paid" }]; const r = await wealthFullReading({ data }); expect(r.sections.map((s) => s.id)).toEqual(["tier", "boom", "risk"]); });
});
