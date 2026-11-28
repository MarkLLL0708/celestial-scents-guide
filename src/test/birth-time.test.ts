import { describe, expect, it } from "vitest";
import { APPROX_TIMES, birthTimeReady, estimatedTime } from "@/lib/tuvi/birth-time";

describe("birth-time uncertainty shared by all chart-based readings", () => {
  it("never substitutes noon when no birth time is known", () => {
    expect(APPROX_TIMES[6]).toBe("");
    expect(birthTimeReady(APPROX_TIMES[6], "unknown")).toBe(false);
    expect(birthTimeReady("12:00", "unknown")).toBe(false);
  });
  it("allows a remembered morning window as a provisional reading", () => {
    expect(APPROX_TIMES[1]).toBe("09:00");
    expect(birthTimeReady(APPROX_TIMES[1], "approximate")).toBe(true);
    expect(estimatedTime("approximate")).toBe(true);
  });
  it("keeps an explicitly chosen finder result estimated, not exact", () => {
    expect(birthTimeReady("08:05", "rectified")).toBe(true);
    expect(estimatedTime("rectified")).toBe(true);
  });
  it("accepts a recorded birth hour without an estimated flag", () => {
    expect(birthTimeReady("06:30", "exact")).toBe(true);
    expect(estimatedTime("exact")).toBe(false);
  });
  it("rejects missing and invalid birth times", () => {
    expect(birthTimeReady("", "exact")).toBe(false);
    expect(birthTimeReady("24:00", "exact")).toBe(false);
    expect(birthTimeReady("12:60", "approximate")).toBe(false);
  });
});