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
