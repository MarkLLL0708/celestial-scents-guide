import { describe, expect, it } from "vitest";
import { computeWealth, parsePillars, fullWealth, freeWealth } from "./boss";
const cycles = "子丑寅卯辰巳午未申酉戌亥".split("").map((b, i) => ({ branch: b, decade: [2 + i * 10, 11 + i * 10] as [number, number] }));
describe("wealth tier rules", () => {
  it("rejects malformed pillars", () => { expect(parsePillars("甲子 乙亥")).toBeNull(); });
  it("README example 庚戌 癸未 乙未 己卯: wood day captures year earth wealth via 卯戌 combine → empire", () => {
    const v = computeWealth(parsePillars("庚戌 癸未 乙未 己卯")!, cycles);
    expect(v.tier).toBe("empire"); expect(v.target).toBe(0); expect(v.method).toBe("combine"); expect(v.key).toBe("卯");
    expect(v.boom).toEqual([32, 41]); // cycle on 卯
    expect(v.risk).toEqual([92, 101]); // cycle on 酉 clashes 卯
  });
  it("captures only the month → independent master", () => {
    const v = computeWealth(parsePillars("甲子 戊辰 甲申 丙戌")!, cycles); // hour 戌 clashes month 辰 (earth wealth); year holds none
    expect(v.tier).toBe("master"); expect(v.target).toBe(1); expect(v.method).toBe("clash");
  });
  it("no relation between home and outside → foundation pillar with no boom cycle", () => {
    const v = computeWealth(parsePillars("甲寅 丙寅 甲寅 丙寅")!, cycles);
    expect(v.tier).toBe("pillar"); expect(v.boom).toBeNull();
  });
  it("same chart always yields same text", () => {
    const v = computeWealth(parsePillars("庚戌 癸未 乙未 己卯")!, cycles);
    expect(fullWealth(v, 1990, "vi")).toEqual(fullWealth(v, 1990, "vi"));
    expect(freeWealth(v, "en")[0]!.title).toBe("Grounded vault");
  });
});
