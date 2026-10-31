import { describe, expect, it } from "vitest";
import { selectSkillDocuments } from "@/lib/skills/selection";

const doc = (skill_set: string, name: string, domains: string[], size: number, priority = 10) => ({ skill_set, name, domains, priority, text: "x".repeat(size) });

describe("Zi Wei-first skill selection", () => {
  it("refuses to read without the primary Zi Wei library", () => {
    expect(() => selectSkillDocuments([doc("mangpai", "a", ["love"], 10)], ["love"])).toThrow();
  });
  it("always puts the Zi Wei library first and whole", () => {
    const r = selectSkillDocuments([doc("mangpai", "a", ["love"], 10), doc("ziwei-main", "nihai-core", ["core"], 50)], ["love"], 1000);
    expect(r.sources[0]).toBe("ziwei-main/nihai-core");
  });
  it("prefers topic helpers over shared core helpers when space is short", () => {
    const r = selectSkillDocuments([
      doc("ziwei-main", "z", ["core"], 100),
      doc("yueyan", "core-helper", ["core"], 300, 1),
      doc("mangpai", "love-helper", ["love"], 300, 50),
    ], ["love"], 600);
    expect(r.sources).toContain("mangpai/love-helper");
    expect(r.skipped).toEqual(["yueyan/core-helper"]);
  });
});
