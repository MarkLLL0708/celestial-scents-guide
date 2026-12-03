import { describe, expect, it } from "vitest";
import { cleanTraces, isEstimate, tracePath } from "./traces";

describe("palm crease traces", () => {
  it("drops lines with too few or out-of-frame points", () => {
    const t = cleanTraces({ heart: { points: [[10, 50], [40, 48]], confidence: "high" }, head: { points: [[10, 50], [140, 48], [50, 60], [60, 62]], confidence: "high" } });
    expect(t.heart).toBeUndefined();
    expect(t.head?.points).toHaveLength(3);
  });
  it("treats unknown confidence as low", () => {
    expect(cleanTraces({ life: { points: [[1, 1], [2, 2], [3, 3]], confidence: "sure" } }).life?.confidence).toBe("low");
  });
  it("only high confidence is not an estimate", () => {
    expect(isEstimate({ points: [], confidence: "high" })).toBe(false);
    expect(isEstimate({ points: [], confidence: "medium" })).toBe(true);
    expect(isEstimate(undefined)).toBe(true);
  });
  it("path starts at the first point and ends at the last", () => {
    const d = tracePath([[10, 20], [30, 25], [50, 40]]);
    expect(d.startsWith("M10 20")).toBe(true);
    expect(d.endsWith("50 40")).toBe(true);
  });
});

import { cleanAnchors, mirrorPath, visibleTrace } from "./traces";
describe("palm anchors and visibility", () => {
  it("hides low-confidence traces", () => {
    expect(visibleTrace({ points: [], confidence: "low" })).toBeUndefined();
    expect(visibleTrace({ points: [], confidence: "medium" })).toBeDefined();
  });
  it("keeps only in-frame known anchors", () => {
    expect(cleanAnchors({ venus: [30, 70], fork: [120, 5], bogus: [1, 1] })).toEqual({ venus: [30, 70] });
  });
  it("mirrors x but not y", () => expect(mirrorPath("M20 52 C 32 48")).toBe("M80 52 C 68 48"));
  it("keeps valid depth", () => expect(cleanTraces({ life: { points: [[1, 1], [2, 2], [3, 3]], confidence: "high", depth: "deep" } }).life?.depth).toBe("deep"));
});

import { majorCreaseCount, MIN_MAJOR_CREASES } from "./traces";
import { test as t3, expect as e3 } from "vitest";
const L = (confidence: "high" | "medium" | "low") => ({ points: [[1, 1], [2, 2], [3, 3]] as [number, number][], confidence });
t3("a palm needs two visible main creases; low-confidence or fate-only lines never pass", () => {
  e3(majorCreaseCount({ heart: L("high"), life: L("medium") })).toBeGreaterThanOrEqual(MIN_MAJOR_CREASES);
  e3(majorCreaseCount({ heart: L("high"), head: L("low"), fate: L("high") })).toBeLessThan(MIN_MAJOR_CREASES);
  e3(majorCreaseCount({})).toBe(0);
});
