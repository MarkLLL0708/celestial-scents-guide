import { describe, expect, it } from "vitest";
import { PROVINCES } from "@/lib/tuvi/provinces";
import { buildChart } from "@/lib/tuvi/engine";
import { factsOf } from "@/features/tuvi-life";
import { anchorsText, baseStar, coupleAnchors, dayBranch, personAnchors, LIFE_STAR_RULES, MUTAGEN_RULES, WEALTH_STAR_RULES, DAY_BRANCH_RULES } from "@/lib/skills/couple-anchors";

const hn = PROVINCES.find((p) => p.id === "ha-noi")!;
const mk = (gender: "male" | "female", date: string, time: string) => factsOf(buildChart({ name: "", gender, date, time, province: hn.id, lon: hn.lon }));
const ids = (f: ReturnType<typeof mk>) => personAnchors(f).map((x) => x.rule.id);

describe("couple anchors from installed skill rules", () => {
  it("strips transformation suffixes so 武曲化忌 is still read as 武曲", () => {
    expect(baseStar("武曲化忌")).toBe("武曲");
    const a = mk("male", "1992-03-14", "07:30");
    expect(a.palaces.find((p) => p.name === "命宫")?.major).toContain("武曲化忌");
    expect(ids(a)).toEqual(["life-wuqu", "life-pojun", "life-pojun-money", "life-ji", "wealth-qisha"]);
  });
  it("couple 1: woman 1994 reads 天府 and a 化权 spouse palace; day branches do not interact", () => {
    const a = mk("male", "1992-03-14", "07:30"), b = mk("female", "1994-09-02", "21:15");
    expect(ids(b)).toEqual(["life-tianfu", "life-tianfu-money", "spouse-quan"]);
    expect(coupleAnchors(a, b).interaction.map((x) => x.rule.id)).toEqual(["day-none"]);
  });
  it("couple 2: bright 巨门 woman vs fallen 天相 man, same day branch", () => {
    const a = mk("female", "1988-12-25", "13:00"), b = mk("male", "1985-06-08", "04:45");
    expect(ids(a)).toEqual(["life-jumen-bright", "spouse-quan", "wealth-ji"]);
    expect(ids(b)).toEqual(["life-tianxiang"]);
    expect(dayBranch(a.pillars)).toBe(dayBranch(b.pillars));
    expect(coupleAnchors(a, b).interaction.map((x) => x.rule.id)).toEqual(["day-same"]);
    expect(anchorsText(coupleAnchors(a, b))).toContain("B · money: no fixed anchor");
  });
  it("couple 3: both 破军 life palaces, 禄存 wealth for the man, 化科 spouse palace for the woman", () => {
    const a = mk("male", "1997-07-19", "18:20"), b = mk("female", "1996-01-30", "10:10");
    expect(ids(a)).toEqual(["life-pojun", "life-pojun-money", "wealth-lucun", "wealth-qisha"]);
    expect(ids(b)).toEqual(["life-pojun", "life-pojun-money", "spouse-ke", "wealth-qisha"]);
  });
  it("an empty Life palace borrows the opposite palace's stars", () => {
    const f = mk("female", "1983-05-20", "15:00");
    expect(f.palaces.find((p) => p.name === "命宫")?.major).toEqual([]);
    const list = personAnchors(f);
    expect(list[0]?.rule.id).toBe("borrow");
    expect(list.filter((x) => x.rule.id.startsWith("life-")).every((x) => x.borrowed)).toBe(true);
  });
  it("化忌 in the Life palace adds the hard-edged anchor", () => {
    const f = mk("female", "1990-10-10", "09:00");
    expect(f.palaces.find((p) => p.name === "命宫")?.major).toContain("天同化忌");
    expect(ids(f)).toContain("life-ji");
  });
  it("same couple always yields the same anchor text", () => {
    const run = () => anchorsText(coupleAnchors(mk("male", "1992-03-14", "07:30"), mk("female", "1994-09-02", "21:15")));
    expect(run()).toBe(run());
  });
  it("every rule row cites a skill source and an original Chinese phrase", () => {
    const rows = [...Object.values(LIFE_STAR_RULES).flat(), ...Object.values(MUTAGEN_RULES).flatMap((m) => Object.values(m)), ...WEALTH_STAR_RULES.map((w) => w.rule), ...Object.values(DAY_BRANCH_RULES)];
    for (const row of rows) { expect(row?.source.file).toBeTruthy(); expect(row?.source.heading).toBeTruthy(); expect(row?.zh).toMatch(/[\u4e00-\u9fff]/); }
  });
});
describe("太阳 life anchor follows its own section", () => {
  const sun = (gender: "male" | "female", branch: string) => personAnchors({ gender, pillars: "甲子 甲子 甲子 甲子", palaces: [{ name: "命宫", branch, major: ["太阳"], minor: [], stars: [{ name: "太阳", brightness: "旺", mutagen: "" }] }] }).map((x) => x.rule.id);
  it("applies only to a woman with 太阳 in 卯", () => {
    expect(sun("female", "卯")).toContain("life-taiyang");
    expect(sun("male", "卯")).not.toContain("life-taiyang");
    expect(sun("female", "午")).not.toContain("life-taiyang");
  });
});
