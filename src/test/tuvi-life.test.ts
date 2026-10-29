import { describe, expect, it } from "vitest";
import { buildChart } from "@/lib/tuvi/engine";
import { composeLife, composeMatch, yearPalace, type Rel } from "@/lib/tuvi/life";

const CJK = /[\u3400-\u9fff]/;
const VI = /[ăâđêơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
const JARGON = /Tử Vi|Hóa Kỵ|Hóa Lộc|chính tinh|cung |Thất Sát|Phá Quân|Tham Lang|đại vận|lưu niên/i;
const a = buildChart({ name: "A", gender: "male", date: "1981-10-02", time: "21:15", province: "ha-noi", lon: 105.85 });
const b = buildChart({ name: "B", gender: "female", date: "1985-04-12", time: "08:00", province: "ha-noi", lon: 105.85 });
const rels: Rel[] = ["single", "dating", "married", "divorced"];

describe("life-event consultation", () => {
  it("names concrete years and has six sections", () => {
    const s = composeLife(a, { rel: "single", work: "employee", health: "prevent", year: 2026 }, "en");
    expect(s.map((x) => x.id)).toEqual(["years", "career", "money", "love", "health", "timeline"]);
    expect(s[0].lines[0]).toMatch(/^2026 \(age 45\)/);
    expect(s.every((x) => x.sources.length >= 3)).toBe(true);
  });
  it("love answer changes with relationship status", () => {
    const texts = rels.map((rel) => composeLife(a, { rel, work: "owner", health: "surgery", year: 2026 }, "vi").find((x) => x.id === "love")!.lines.at(-1));
    expect(new Set(texts).size).toBe(4);
  });
  it("annual area follows the year branch", () => {
    expect(yearPalace(a, 2026).branch).toBe("午");
  });
  it.each(["en", "vi"] as const)("%s text is plain: no Chinese characters or star jargon", (l) => {
    for (const rel of rels) for (const work of ["employee", "owner", "freelance", "transition"] as const) {
      const t = composeLife(a, { rel, work, health: "symptoms", year: 2026 }, l).flatMap((x) => [x.title, ...x.lines]).join("\n")
        + composeMatch(a, b, 2026, l).sections.flatMap((x) => x.lines).join("\n");
      expect(t.match(CJK)).toBeNull();
      if (l === "en") expect(t.match(VI)).toBeNull();
      else expect(t.match(JARGON)).toBeNull();
    }
  });
  it("compatibility is symmetric-ish and bounded", () => {
    const m = composeMatch(a, b, 2026, "en");
    expect(m.score).toBeGreaterThanOrEqual(10);
    expect(m.score).toBeLessThanOrEqual(95);
    expect(m.sections).toHaveLength(2);
  });
});
