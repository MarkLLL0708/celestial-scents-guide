import { describe, expect, it } from "vitest";
import { INCENSE_TIERS, incenseAmount } from "@/lib/membership";

describe("incense donation tiers", () => {
  it("are 19k / 49k / 99k", () => {
    expect(INCENSE_TIERS.map((t) => t.amount)).toEqual([19_000, 49_000, 99_000]);
  });
  it("rejects unknown tiers", () => {
    expect(incenseAmount("free-money")).toBeNull();
  });
});
