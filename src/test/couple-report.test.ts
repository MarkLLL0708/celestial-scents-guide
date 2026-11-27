import { describe, expect, it } from "vitest";
import { coupleAccess, COUPLE_PRICE_VND, parseCoupleReport } from "@/lib/skills/couple-report";
describe("couple report rules", () => {
  it("costs 99,000 VND independently of other products", () => { expect(COUPLE_PRICE_VND).toBe(99_000); });
  it("keeps exactly communication, money and friction in the free preview", () => {
    expect(parseCoupleReport("COMMUNICATION: A speaks first.\nMONEY: B saves first.\nFRICTION: They decide at different speeds.", "free").map((r) => r.id)).toEqual(["communication", "money", "friction"]);
    expect(() => parseCoupleReport("COMMUNICATION: A speaks first.\nMONEY: B saves first.\nTIMING: 2027.", "free")).toThrow();
  });
  it("requires all six distinct paid axes", () => {
    const rows = "BASELINE: A speaks first.\nEXPECTATIONS: B needs time.\nCOMPLEMENT: A plans.\nINTERACTION: Ask before deciding.\nTIMING: No clear window.\nFAMILY: Agree boundaries.";
    expect(parseCoupleReport(rows, "full").map((r) => r.id)).toEqual(["baseline", "expectations", "complement", "interaction", "timing", "family"]);
    expect(() => parseCoupleReport(rows.split("\n").slice(0, 5).join("\n"), "full")).toThrow();
  });
  it("rejects invented compatibility percentages", () => {
    expect(() => parseCoupleReport("COMMUNICATION: 88% compatible.\nMONEY: Stable.\nFRICTION: Different pace.", "free")).toThrow();
  });
  it("preserves existing full Tử Vi access and accepts paid couple access, never unpaid access", () => {
    expect(coupleAccess(true, false)).toBe(true); expect(coupleAccess(false, true)).toBe(true); expect(coupleAccess(false, false)).toBe(false);
  });
});