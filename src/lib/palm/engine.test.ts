import { describe, expect, it } from "vitest";
import { cleanScan, freeReading, fullReading, gradeOf, matchRules, relation, solarMonths } from "./engine";
import { RULES } from "./rules";

const scan = cleanScan({ isPalm: true, features: {
  heart: { status: "clear", tags: ["long", "ends-index-middle"] },
  shape: { status: "clear", tags: ["oblong", "thick", "fine-lines"] },
  color: { status: "clear", tags: ["ruddy"] },
  fate: { status: "partial", tags: ["reaches-finger"] },
  xun: { status: "clear", tags: ["fuller"] },
  bogus: { status: "clear", tags: ["x"] },
} });

describe("palm engine", () => {
  it("ports all 31 rules from the source library", () => expect(RULES).toHaveLength(31));
  it("grades: 80+ auspicious, 60–79 stable, below 60 caution", () => {
    expect(gradeOf(80)).toBe("good"); expect(gradeOf(79)).toBe("even"); expect(gradeOf(59)).toBe("caution");
  });
  it("only fires 'reaches finger' when the fate line is fully clear", () => {
    expect(matchRules(scan).some((h) => h.rule.id === "F04")).toBe(false);
  });
  it("scores start at 60, add points × weight, clamp 45–95", () => {
    const r = freeReading(scan, "vi");
    expect(r.scores.find((s) => s.key === "love")!.score).toBe(70);
    expect(r.scores.find((s) => s.key === "wealth")!.score).toBe(75); // 60 + 4 + 8 + 3
    for (const s of r.scores) { expect(s.score).toBeGreaterThanOrEqual(45); expect(s.score).toBeLessThanOrEqual(95); }
  });
  it("earth main + fire second gives the matching slip", () => {
    expect(freeReading(scan, "vi").slip).toBe("Hỏa Thổ tương sinh · Tay dày tụ tài");
  });
  it("hand controls month element = money month; same element = leak month", () => {
    expect(relation("earth", "water")).toBe("wealth"); expect(relation("earth", "earth")).toBe("leak"); expect(relation("earth", "wood")).toBe("pressure");
  });
  it("solar month starts on its term day (Feb 2026 term on 4th)", () => {
    expect(solarMonths(new Date(Date.UTC(2026, 1, 2)))[0]!.month).toBe("2026-01");
    expect(solarMonths(new Date(Date.UTC(2026, 10, 18)))).toHaveLength(6);
  });
  it("same scan and date give identical reports", () => {
    const d = new Date(Date.UTC(2026, 10, 18));
    expect(JSON.stringify(fullReading(scan, "en", d))).toBe(JSON.stringify(fullReading(scan, "en", d)));
  });
});

import { fullReading as fr, cleanScan as cs } from "./engine";
import { test as t2, expect as e2 } from "vitest";
t2("consecutive same-element months never repeat their text", () => {
  const months = fr(cs({ isPalm: true, features: {} }), "en", new Date("2027-01-20T00:00:00Z")).months;
  for (let i = 1; i < months.length; i++) e2(months[i]!.text).not.toBe(months[i - 1]!.text);
});
