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

import { INCENSE_BURN_MS, incenseFlames } from "@/lib/membership";
describe("incense lighting", () => {
  it("peace lights 1 stick, no candles", () => expect(incenseFlames("binh-an")).toEqual({ sticks: 1, candles: false }));
  it("opening luck lights 3 sticks, no candles", () => expect(incenseFlames("khai-van")).toEqual({ sticks: 3, candles: false }));
  it("grand blessing lights 3 sticks and candles", () => expect(incenseFlames("dai-cat")).toEqual({ sticks: 3, candles: true }));
  it("burns for 3 hours", () => expect(INCENSE_BURN_MS).toBe(10_800_000));
});
