import { describe, expect, it } from "vitest";
import { buildChart } from "@/lib/tuvi/engine";
import { composeConsult } from "@/lib/tuvi/consult";
import { composeHookLines, composeReading, TOPICS } from "@/lib/tuvi/reading";
import { composeAsk, composeToday } from "@/lib/tuvi/daily";
import { recommendLip, recommendPerfume, chartFacts } from "@/lib/tuvi/recommendations";
import { lunarLabel, pillarsLabel, bureauLabel } from "@/lib/tuvi/labels";
import names from "@/data/perfume-names.json";
import type { Perfume } from "@/data/types";

const CJK = /[\u3400-\u9fff]/;
const VI = /[ăâđêơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
const births = [
  { gender: "male", date: "1990-01-05", time: "23:05" }, { gender: "female", date: "1990-01-05", time: "23:05" },
  { gender: "female", date: "2006-11-01", time: "09:53" }, { gender: "male", date: "1979-08-07", time: "08:00" },
  { gender: "female", date: "2010-05-12", time: "12:00" },
] as const;
const charts = births.map((b) => buildChart({ name: "T", province: "ha-noi", lon: 105.85, ...b }));
const perfumes = names as unknown as Perfume[];
const elements = { fire: 1, earth: 2, air: 1, water: 3 };

function allText(c: (typeof charts)[number], lang: "en" | "vi") {
  const out: string[] = [lunarLabel(c, lang), pillarsLabel(c.pillars, lang), bureauLabel(c.bureau, lang)];
  const h = composeHookLines(c, 2026, lang); out.push(h.question, h.yes, h.no, h.contradiction, h.year);
  for (const t of TOPICS) {
    const k = composeConsult(c, t.key, 2026, lang); out.push(k.hook, k.body, k.advHook, k.adv, k.verdict, ...k.glossary.flat());
    const r = composeReading(c, t.key, 2026, lang); out.push(...r.core, ...r.rules, ...r.glossary.flat());
  }
  const today = composeToday(c, "2026-10-26", lang, elements); out.push(today.ganZhi, today.palace, today.stars, ...today.lines);
  out.push(...composeAsk(c, lang === "en" ? "what about my love life" : "tình cảm của tôi thế nào", lang, 2026, elements, null, "").paragraphs);
  for (const r of [recommendPerfume(c, perfumes, lang, "r")!, recommendLip(c, lang)!]) out.push(r.evidence, r.tradition, r.objective, r.correspondence, r.method, ...r.alternatives.map((a) => a.why), ...r.consult.descriptors, r.consult.reveals, r.consult.why, r.consult.ritual, ...r.consult.reasoning);
  return out.join("\n");
}

describe("Tử Vi text follows the selected language", () => {
  it.each(charts.map((c, i) => [i, c] as const))("chart %i: English has no Chinese characters or Vietnamese letters", (_, c) => {
    const t = allText(c, "en");
    expect(t.match(CJK)).toBeNull();
    expect(t.match(VI)?.[0] ?? null, t.slice(Math.max(0, t.search(VI) - 60), t.search(VI) + 20)).toBeNull();
  });
  it.each(charts.map((c, i) => [i, c] as const))("chart %i: Vietnamese has no Chinese characters", (_, c) => {
    expect(allText(c, "vi").match(CJK)).toBeNull();
  });
});

describe("5 Jan 1990 23:05 Hà Nội test chart", () => {
  const male = charts[0], female = charts[1];
  it("matches the engine facts shown on the page", () => {
    expect(male.solar.time).toBe("23:03");
    expect(pillarsLabel(male.pillars, "vi")).toBe("Kỷ Tỵ · Đinh Sửu · Tân Mùi · Mậu Tý");
    expect(male.bureau).toBe("水二局");
    const life = male.palaces.find((p) => p.name === "命宫")!;
    expect(life.stem + life.branch).toBe("丁丑");
    expect(life.major.map((s) => s.name)).toEqual(["天同", "巨门"]);
    expect(lunarLabel(male, "en")).toBe("Day 9, month 12, lunar year 1989 (Ji Si)");
  });
  it("male (yin year): cycles run counter-clockwise, so 2026 (age 37) is the 32–41 Children cycle", () => {
    expect(composeHookLines(male, 2026, "en").question).toContain("32–41");
    expect(composeHookLines(male, 2026, "vi").yes).toContain("Tử Tức");
    expect(composeConsult(male, "overview", 2026, "en").body).toContain("32–41 major cycle, centred on children");
  });
  it("female (yin year): cycles run clockwise, so the same year is the 32–41 Property cycle", () => {
    expect(composeHookLines(female, 2026, "vi").yes).toContain("Điền Trạch");
  });
  it("2026 (Bính Ngọ) lands on the Friends palace in both languages", () => {
    expect(composeHookLines(male, 2026, "en").year).toContain("Bing Wu");
    expect(composeHookLines(male, 2026, "en").year).toContain("Friends palace");
    expect(composeHookLines(male, 2026, "vi").year).toContain("Nô Bộc");
  });
  it("scent and shade share one objective: Wood Mệnh fed by Water Cục, so support Wood", () => {
    const f = chartFacts(male)!;
    expect(f.relation).toBe("cuc-sinh-menh");
    expect(f.target).toBe("moc");
    const lip = recommendLip(male, "en")!;
    expect(lip.objective).toContain("Wood");
    expect(lip.correspondence).toContain("Nothing in the catalogue carries Wood itself");
    expect(lip.correspondence).not.toMatch(/follows your Bản Mệnh/);
  });
  it("perfume ties are shown as equals, not broken by product code", () => {
    const r = recommendPerfume(male, perfumes, "en", "r")!;
    for (const x of r.ties) expect(perfumes.find((p) => p.id === x.id)).toBeTruthy();
    expect(r.alternatives.every((a) => a.score < r.score)).toBe(true);
  });
});
