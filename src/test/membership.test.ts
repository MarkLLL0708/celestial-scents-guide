import { describe, it, expect } from "vitest";
import { bookingDue, claimOpen, findCode, guaranteeCredit, masterSlots, transferCode, PREMIUM_PRICE_VND } from "@/lib/membership";

describe("membership rules", () => {
  it("guarantee gives 30% of the fee as credit", () => expect(guaranteeCredit(PREMIUM_PRICE_VND)).toBe(59_700));
  it("claims open 1 Oct 2027 Vietnam time", () => {
    expect(claimOpen(Date.parse("2027-09-30T16:59:00Z"))).toBe(false);
    expect(claimOpen(Date.parse("2027-09-30T17:00:00Z"))).toBe(true);
  });
  it("claims close after 31 Dec 2027", () => {
    expect(claimOpen(Date.parse("2027-12-31T16:59:00Z"))).toBe(true);
    expect(claimOpen(Date.parse("2027-12-31T17:00:00Z"))).toBe(false);
  });
  it("credit reduces booking price but never below zero", () => {
    expect(bookingDue(1_500_000, 59_700)).toEqual({ applied: 59_700, due: 1_440_300 });
    expect(bookingDue(1_500_000, 2_000_000)).toEqual({ applied: 1_500_000, due: 0 });
  });
  it("finds the transfer code inside a bank description", () => {
    const code = transferCode();
    expect(findCode(`CT DEN:123 ${code.toLowerCase()} chuyen tien`)).toBe(code);
    expect(findCode("no code here")).toBeNull();
  });
  it("offers 3 slots a day for 14 days, starting 10:00 Vietnam time", () => {
    const s = masterSlots(Date.parse("2026-10-31T09:00:00Z"));
    expect(s).toHaveLength(42);
    expect(s[0]).toBe("2026-11-01T03:00:00.000Z");
  });
});
