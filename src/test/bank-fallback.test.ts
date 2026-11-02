import { describe, expect, it } from "vitest";
import { normalizeAccount, normalizeBank } from "@/lib/membership";

describe("bank fallbacks", () => {
  it("cleans free-typed VietinBank names", () => {
    expect(normalizeBank("vietin bank hanoi")).toBe("VietinBank");
  });
  it("defaults to VietinBank when the bank secret is missing", () => {
    expect(normalizeBank(undefined)).toBe("VietinBank");
  });
  it("defaults to the business account when the account secret is missing", () => {
    expect(normalizeAccount("")).toBe("101888586345");
    expect(normalizeAccount(" 1018 8858 6345 ")).toBe("101888586345");
  });
});
