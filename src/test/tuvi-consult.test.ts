import { describe, expect, it } from "vitest";
import { buildChart } from "@/lib/tuvi/engine";
import { composeConsult } from "@/lib/tuvi/consult";
import { TOPICS } from "@/lib/tuvi/reading";

const sample = buildChart({ name: "T", gender: "female", date: "2006-11-01", time: "09:53", province: "ha-noi", lon: 105.85 });
const others = [
  buildChart({ name: "B", gender: "male", date: "2010-05-12", time: "12:00", province: "ha-noi", lon: 105.85 }),
  buildChart({ name: "C", gender: "female", date: "1979-08-07", time: "08:00", province: "ha-noi", lon: 105.85 }),
];
const YEAR = 2026;

describe("approved consultation readings", () => {
  it("love on the 2006-11-01 Hà Nội chart reads Tai Yang: older husband", () => {
    const en = composeConsult(sample, "love", YEAR, "en");
    expect(en.keys).toContain("STAR_太阳_partner");
    expect(en.hook).toMatch(/older man/);
    expect(composeConsult(sample, "love", YEAR, "vi").hook).toMatch(/lớn hơn bạn/);
  });
  it("health on that chart reads Tan Lang: sleep before 11 PM", () => {
    expect(composeConsult(sample, "health", YEAR, "en").keys).toContain("STAR_贪狼_health");
    expect(composeConsult(sample, "health", YEAR, "en").advHook).toMatch(/11 PM/);
  });
  it("overview on that chart reads Tian Ji with Hua Quan", () => {
    const r = composeConsult(sample, "overview", YEAR, "en");
    expect(r.keys).toContain("STAR_天机_self");
    expect(r.body).toMatch(/Tian Ji carries Hua Quan/);
  });
  it("names only the current decade and the current year", () => {
    for (const t of TOPICS) for (const l of ["en", "vi"] as const) {
      const r = composeConsult(sample, t.key, YEAR, l);
      expect(r.body.match(/\d+–\d+/g), `${t.key}/${l}`).toEqual(["12–21"]);
      expect(r.body).toContain("2026");
      for (const part of [r.hook, r.body, r.advHook, r.adv, r.verdict]) expect(part).not.toMatch(/\{|\}|undefined/);
    }
  });
  it("a male client gets a female partner", () => {
    expect(composeConsult(others[0], "love", YEAR, "en").hook).toMatch(/woman/);
  });
  it("different births give different readings", () => {
    const hooks = [sample, ...others].map((c) => composeConsult(c, "overview", YEAR, "en").hook + composeConsult(c, "love", YEAR, "en").hook);
    expect(new Set(hooks).size).toBe(3);
  });
});
