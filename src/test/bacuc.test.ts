import { describe, expect, it } from "vitest";
import { analyse } from "@/lib/numbers/bacuc";

describe("Bát Cực Linh Số", () => {
  it("5697 reads 69 Tuyệt Mệnh (amplified by 5) then 97 Ngũ Quỷ", () => {
    const a = analyse("5697");
    expect(a.pairs.map((p) => [p.pair, p.energy, p.amplified])).toEqual([["69", "tuyetmenh", true], ["97", "nguquy", false]]);
    expect(a.verdict).toBe("challenging");
  });
  it("1368 is all favourable: Thiên Y, Ngũ Quỷ? no — 13 Thiên Y, 36 Ngũ Quỷ, 68 Thiên Y is mixed", () => {
    expect(analyse("1368").verdict).toBe("mixed");
  });
  it("1314 is favourable", () => expect(analyse("1314").verdict).toBe("favourable"));
  it("0 hides the next pair", () => expect(analyse("1069").pairs[0]).toMatchObject({ pair: "16", hidden: true }));
  it("0000 has no energy", () => expect(analyse("0000").verdict).toBe("neutral"));
  it("rejects non-4-digit input", () => expect(() => analyse("123")).toThrow());
});
