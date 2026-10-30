import type { ChartFacts } from "../skill-reading.server";
import type { Star, ZiweiChart } from "./types";
import { detectPatterns } from "./patterns";

const BRANCHES = "子丑寅卯辰巳午未申酉戌亥";
export function ziweiStructure(facts: ChartFacts, year: number) {
  const palaces = facts.palaces.map((p) => {
    const branch = BRANCHES.indexOf(p.branch);
    if (branch < 0 || p.branch.length !== 1) throw new Error("Invalid Zi Wei branch.");
    const stars: Star[] = [...p.major, ...p.minor].map((raw, i) => {
      const transform = raw.match(/化([禄权科忌])$/)?.[1];
      const detail = p.stars?.find((s) => s.name === raw.replace(/化[禄权科忌]$/, ""));
      const siHua = detail?.mutagen || transform;
      return {
        name: raw.replace(/化[禄权科忌]$/, ""), type: i < p.major.length ? "major" : "minor",
        brightness: detail?.brightness === "陷" ? "dim" : ["庙", "旺", "得", "利"].includes(detail?.brightness ?? "") ? "bright" : "normal",
        ...(siHua === "禄" || siHua === "权" || siHua === "科" || siHua === "忌" ? { siHua } : {}),
      };
    });
    // Upstream predicates sometimes look for transformation markers as stars.
    for (const s of [...stars]) if (s.siHua) stars.push({ name: `化${s.siHua}`, type: "minor" });
    return { name: p.name, branch, stars };
  });
  if (new Set(palaces.map((p) => p.branch)).size !== 12) throw new Error("Incomplete Zi Wei chart.");
  const ming = palaces.find((p) => p.name === "命宫");
  const body = facts.palaces.find((p) => p.isBody);
  if (!ming || !body) throw new Error("Missing Zi Wei life or body palace.");
  const chart: ZiweiChart = { palaces, mingGongBranch: ming.branch, shenGongBranch: BRANCHES.indexOf(body.branch) };
  const nominalAge = year - facts.birthYear + 1;
  const current = facts.palaces.find((p) => nominalAge >= p.decade[0] && nominalAge <= p.decade[1]);
  return {
    framework: "Renhuai123/ziwei-doushu · San He", patterns: detectPatterns(chart),
    lifePalace: ming.name, bodyPalace: body.name,
    sanFangSiZheng: palaces.filter((p) => [0, 4, 8, 6].some((d) => (ming.branch + d) % 12 === p.branch)),
    currentCycle: current ? { palace: current.name, nominalAges: current.decade, years: current.decade.map((age) => facts.birthYear + age - 1) } : null,
    calendarAge: year - facts.birthYear, nominalAge,
    timingLimit: "Birth-chart decade ranges are nominal ages. Calendar age is year minus birth year, birthday not supplied. Annual/monthly transit calculations are not supplied; never invent them.",
  };
}