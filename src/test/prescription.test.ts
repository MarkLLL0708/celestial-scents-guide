import { describe, expect, it } from "vitest";
import { LIPS, SCENTS, lackingAndDominant } from "@/lib/tuvi/prescription";

describe("elemental prescription template", () => {
  it("has exactly 40 scents, 8 per element", () => {
    expect(SCENTS).toHaveLength(40);
    for (const e of ["kim", "moc", "thuy", "hoa", "tho"]) expect(SCENTS.filter((s) => s.element === e)).toHaveLength(8);
  });
  it("has exactly 20 lip products, 4 per element", () => {
    expect(LIPS).toHaveLength(20);
    expect(LIPS.filter((l) => l.element === "hoa")).toHaveLength(4);
  });
  it("picks the lowest element as lacking and highest as strong", () => {
    expect(lackingAndDominant({ kim: 3, moc: 0, thuy: 2, hoa: 5, tho: 1 })).toEqual({ lacking: "moc", dominant: "hoa" });
  });
});
