import { describe, expect, it } from "vitest";
import { buildShareChapters, teaserOf } from "@/lib/shareSummary";

describe("share summary", () => {
  it("keeps the first sentence of up to two paragraphs plus the anchor", () => {
    const t = teaserOf({ title: "Career", lines: ["p|Strong start. More detail.", "p|Second idea! Extra.", "p|Third.", "anchor|ANCHOR: Build slowly."] });
    expect(t.bullets).toEqual(["Strong start.", "Second idea!"]);
    expect(t.anchor).toBe("Build slowly.");
  });
  it("caps at 15 chapters", () => {
    expect(buildShareChapters(Array.from({ length: 20 }, (_, i) => ({ title: `c${i}`, lines: ["x"] }))).length).toBe(15);
  });
});
