import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { PALM_TEST_OPEN } from "@/lib/palm/test-mode";
import { AI_QUOTAS } from "@/lib/ai/quota.server";
import { allowedShareTier, unsafeShareText } from "@/lib/share/guard";
import { chatInput, CHAT_MAX_CHARS } from "@/data/contact.functions";

const sql = readFileSync("drizzle/migrations/0022_payment_hardening.sql", "utf8");
const src = (p: string) => readFileSync(p, "utf8");

describe("1. palm test mode", () => {
  it("is off so quota and paywall apply", () => expect(PALM_TEST_OPEN).toBe(false));
});

describe("2/8b. usage limits", () => {
  it("has the requested chat, contact and click limits", () => {
    expect(AI_QUOTAS.chat).toEqual({ perHour: 30, perDay: 100, globalPerDay: 5000 });
    expect(AI_QUOTAS.contact).toEqual({ perHour: 5, perDay: 15, globalPerDay: 500 });
    expect(AI_QUOTAS.click).toEqual({ perHour: 5, perDay: 20, globalPerDay: 50000 });
  });
  it("every quota kind can be logged in ask_usage", () => {
    for (const k of Object.keys(AI_QUOTAS)) expect(sql).toContain(`'${k}'`);
  });
  it("chat rejects more than 4000 characters in total", () => {
    const msg = (n: number) => ({ role: "user" as const, content: "a".repeat(n) });
    expect(CHAT_MAX_CHARS).toBe(4000);
    expect(chatInput.safeParse({ lang: "en", messages: [msg(1000), msg(1000), msg(1000), msg(1000)] }).success).toBe(true);
    expect(chatInput.safeParse({ lang: "en", messages: [msg(1000), msg(1000), msg(1000), msg(1000), msg(1)] }).success).toBe(false);
  });
  it("chat, number, contact and click take their quota before spending", () => {
    const c = src("src/data/contact.functions.ts");
    expect(c.indexOf('takeQuota("contact"')).toBeLessThan(c.indexOf("support_inquiries"));
    expect(c.indexOf('takeQuota("chat"')).toBeLessThan(c.indexOf("messages: data.messages"));
    const n = src("src/data/skill-reading.functions.ts");
    const body = n.slice(n.indexOf("export const numberReading"), n.indexOf("export const rectifyHour"));
    expect(body.indexOf("reading_cache")).toBeLessThan(body.indexOf('takeQuota("skill"'));
    expect(body.indexOf('takeQuota("skill"')).toBeLessThan(body.indexOf("writeNumberReading(data"));
    const a = src("src/data/admin.functions.ts");
    expect(a.indexOf('takeQuota("click"')).toBeLessThan(a.indexOf('from("sales_clicks").insert'));
  });
});

describe("3/4/5/6. payment database rules", () => {
  it("expires unpaid bookings after 30 minutes and returns credit", () => {
    expect(sql).toMatch(/created_at < now\(\) - interval '30 minutes'/);
    expect(sql).toMatch(/SET status = 'expired'/);
    expect(sql).toMatch(/credit_vnd = public\.entitlements\.credit_vnd \+ EXCLUDED\.credit_vnd/);
  });
  it("slot index ignores expired and cancelled bookings", () => expect(sql).toMatch(/NOT IN \('cancelled','expired','paid_after_expiry'\)/));
  it("booking locks the credit row in one function", () => expect(sql).toMatch(/FROM public\.entitlements WHERE user_id = _user FOR UPDATE/));
  it("late payment on an expired booking is flagged", () => expect(sql).toContain("'paid_after_expiry'"));
  it("partial transfers add up and return partial", () => {
    expect(sql).toContain("paid_vnd integer NOT NULL DEFAULT 0");
    expect(sql).toContain("RETURN 'partial'");
  });
  it("refunds revoke premium and cancel bookings", () => {
    expect(sql).toContain("UPDATE public.orders SET status = 'refunded'");
    expect(sql).toContain("SET premium = false");
  });
  it("palm, wealth and couple access only count paid orders, so a refunded order loses access", () => {
    for (const f of ["src/data/palm.functions.ts", "src/data/wealth.functions.ts", "src/data/couple.functions.ts"]) {
      const s = src(f);
      const checks = s.match(/\.eq\("kind", "(palm|wealth|compatibility)"\)\.eq\("status", "([a-z]+)"\)/g) ?? [];
      // Access checks match status "paid" exactly; the only other match is reusing an open "pending" checkout.
      expect(checks.some((c) => c.includes('"paid"'))).toBe(true);
      for (const c of checks) expect(c).toMatch(/"(paid|pending)"\)$/);
    }
  });
});

describe("7. share text and tiers", () => {
  it.each(["see http://x", "www.abc", "abc.com", "mail me a@b.co", "0912 345 678", "1234.5678", "12-34-56-78"])("rejects %s", (t) => expect(unsafeShareText(t)).toBe(true));
  it.each(["Mệnh Thiên Cơ tại Ngọ", "Năm 2027 thuận lợi", "Số 1234567"])("allows %s", (t) => expect(unsafeShareText(t)).toBe(false));
  it("downgrades paid tiers without real access", () => {
    expect(allowedShareTier("premium", null)).toBe("free");
    expect(allowedShareTier("palm", { premium: true, palm: false, compatibility: false })).toBe("free");
    expect(allowedShareTier("palm", { premium: false, palm: true, compatibility: false })).toBe("palm");
    expect(allowedShareTier("compatibility", { premium: false, palm: false, compatibility: true })).toBe("compatibility");
    expect(allowedShareTier("number", null)).toBe("number");
  });
});

describe("8a. SePay webhook", () => {
  it("uses constant-time key comparison and ignores other accounts", () => {
    const w = src("src/routes/api/public/sepay/webhook.ts");
    expect(w).toContain("timingSafeEqual");
    expect(w).not.toContain("auth !== `Apikey");
    expect(w).toContain('result: "other_account"');
  });
});

describe("follow-ups: remedy refunds and booking credit (0023)", () => {
  const m = readFileSync("drizzle/migrations/0023_refund_stops_kit_returns_credit.sql", "utf8");
  const fn = src("src/data/membership.functions.ts");
  it("adds cancelled_at and sets it for remedy orders on refund", () => {
    expect(m).toMatch(/ADD COLUMN IF NOT EXISTS cancelled_at timestamptz/);
    expect(m).toMatch(/o\.kind LIKE 'remedy:%' THEN\s+UPDATE public\.remedy_shipments SET cancelled_at = now\(\) WHERE order_id = o\.id/);
  });
  it("setRemedyTracking refuses when cancelled_at is set", () => {
    const body = fn.slice(fn.indexOf("export const setRemedyTracking"));
    expect(body).toMatch(/if \(ship\?\.cancelled_at\) return \{ ok: false, reason: "refunded"/);
    expect(body).toMatch(/\.is\("cancelled_at", null\)/);
  });
  it("returns booking credit only when the booking was not already cancelled or expired", () => {
    const i = m.indexOf("b.status NOT IN ('cancelled', 'expired')");
    const j = m.indexOf("credit_vnd = public.entitlements.credit_vnd + EXCLUDED.credit_vnd");
    expect(i).toBeGreaterThan(0);
    expect(j).toBeGreaterThan(i);
    expect(m).toMatch(/coalesce\(b\.credit_applied_vnd, 0\) > 0/);
    expect(m.match(/EXCLUDED\.credit_vnd/g)).toHaveLength(1);
  });
});

describe("follow-ups 2 (0024)", () => {
  const m = readFileSync("drizzle/migrations/0024_refund_no_double_credit_late_paid.sql", "utf8");
  it("never returns credit for paid_after_expiry bookings but still cancels them", () => {
    const credit = m.indexOf("EXCLUDED.credit_vnd");
    const guard = m.indexOf("b.status NOT IN ('cancelled', 'expired', 'paid_after_expiry')");
    expect(guard).toBeGreaterThan(0);
    expect(credit).toBeGreaterThan(guard);
    expect(m.indexOf("SET status = 'cancelled' WHERE id = b.id")).toBeGreaterThan(credit);
  });
  it("customer kit list reports refunded kits", () => {
    const fn = src("src/data/membership.functions.ts");
    const body = fn.slice(fn.indexOf("export const myRemedyOrders"), fn.indexOf("export const adminRemedyOrders"));
    expect(body).toContain("cancelled_at");
    expect(body).toContain("refunded:");
  });
});
