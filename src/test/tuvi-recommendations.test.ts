import { describe, expect, it } from "vitest";
import { buildChart } from "@/lib/tuvi/engine";
import { chartFacts, napAm, recommendLip, recommendPerfume, scorePerfume } from "@/lib/tuvi/recommendations";
import type { Perfume } from "@/data/types";

const sample = buildChart({ name: "T", gender: "female", date: "2006-11-01", time: "09:53", province: "ha-noi", lon: 105.85 });
const mk = (id: string, smell_words: string[]) => ({ id, name: id, sold_out: false, smell_words } as unknown as Perfume);
const shelf = [mk("P-001", ["clean laundry", "cold air"]), mk("P-003", ["bitter", "orange peel"]), mk("P-012", ["garden", "wet pavement"])];

describe("chart-driven recommendations", () => {
  it("Bính Tuất is Ốc Thượng Thổ", () => expect(napAm("丙戌")?.vi).toBe("Ốc Thượng Thổ"));
  it("sample chart: Earth Mệnh controls Water Cục, so scent and shade share one Metal objective", () => {
    const f = chartFacts(sample)!;
    expect(f.relation).toBe("menh-khac-cuc");
    expect(f.target).toBe("kim");
  });
  it("scores Fire smells negatively for a Metal target", () => expect(scorePerfume(mk("x", ["orange peel"]), "kim").score).toBe(-2));
  it("picks by score, not by product name: a renamed Metal perfume still wins", () => {
    const r = recommendPerfume(sample, [mk("Z-9", ["clean laundry", "cold air"]), shelf[1], shelf[2]], "en", "r")!;
    expect(r.id).toBe("Z-9");
    expect(recommendPerfume(sample, shelf, "en", "r")!.alternatives).toHaveLength(2);
  });
  it("discloses ties", () => {
    expect(recommendPerfume(sample, [shelf[0], mk("P-005", ["cold air", "clean laundry"])], "en", "r")!.tied).toBe(true);
  });
  it("labels Star Notes pairings and keeps the default short", () => {
    for (const lang of ["en", "vi"] as const) {
      const p = recommendPerfume(sample, shelf, lang, "Apply lightly to one wrist.")!, l = recommendLip(sample, lang)!;
      expect(p.correspondence).toMatch(/Star Notes/);
      for (const r of [p, l]) {
        const words = [r.name, r.evidence, r.tradition, r.objective, r.correspondence, r.ritual].join(" ").split(/\s+/).length;
        expect(words).toBeLessThanOrEqual(120);
      }
    }
  });
  it("customer consultation shows no scores or formulas and says when a link is indirect", () => {
    const male = buildChart({ name: "N", gender: "male", date: "1990-01-05", time: "23:05", province: "ha-noi", lon: 105.85 });
    for (const lang of ["en", "vi"] as const) {
      const l = recommendLip(male, lang)!, c = l.consult;
      const text = [c.reveals, c.why, c.ritual, ...c.descriptors].join(" ");
      expect(text).not.toMatch(/[+\u2212×]\s?\d|\d\s?vs|Total|Tổng/);
      expect(c.why).toMatch(lang === "en" ? /doesn't directly represent Wood/ : /không mang trực tiếp hành Mộc/);
    }
  });
});
