import { describe, expect, it } from "vitest";
import { luckPeriods } from "./luck";
import { computeWealth, parsePillars } from "./boss";

describe("BaZi luck periods", () => {
  it("male born 1990-08-03 06:00 (yang year) runs forward from 甲申 starting age 3", () => {
    const l = luckPeriods("1990-08-03", "06:00", "male");
    expect(l.slice(0, 3)).toEqual([
      { stem: "甲", branch: "申", decade: [3, 12] },
      { stem: "乙", branch: "酉", decade: [13, 22] },
      { stem: "丙", branch: "戌", decade: [23, 32] },
    ]);
  });
  it("female with the same birth runs backward from the month pillar 癸未", () => {
    const l = luckPeriods("1990-08-03", "06:00", "female");
    expect(l[0]!.stem + l[0]!.branch).toBe("壬午");
    expect(l[1]!.stem + l[1]!.branch).toBe("辛巳");
  });
  it("breakthrough and caution windows come from the luck period on the key branch and its clash", () => {
    const luck = [
      { stem: "甲", branch: "卯", decade: [25, 34] as [number, number] },
      { stem: "乙", branch: "酉", decade: [55, 64] as [number, number] },
    ];
    const v = computeWealth(parsePillars("庚戌 癸未 乙未 己卯")!, luck);
    expect(v.boom).toEqual([25, 34]);
    expect(v.risk).toEqual([55, 64]);
  });
  it("no clash period in the lifetime gives no caution window", () => {
    const v = computeWealth(parsePillars("庚戌 癸未 乙未 己卯")!, [{ branch: "卯", decade: [5, 14] }]);
    expect(v.risk).toBeNull();
  });
});
