/**
 * MetisZiwei-style topic evidence: each chapter is read from its own palace, that palace's
 * three-way + opposite palaces, borrowed stars when empty, and the four transformations touching it.
 * Pure and deterministic, so two different charts always hand the writer different evidence.
 */
import type { ChartFacts } from "../skill-reading.server";
import { STAR_DETAIL, type StarRule } from "./star-detail";
import { STAR_IN_FUQI_GU } from "@/lib/ziwei/heming-knowledge";

const BRANCHES = "子丑寅卯辰巳午未申酉戌亥";
/** iztro zh-CN palace names (only 命宫 keeps 宫; friends palace is 仆役). */
export const TOPIC_PALACE: Record<string, string> = {
  self: "命宫", career: "官禄", wealth: "财帛", love: "夫妻", health: "疾厄", siblings: "兄弟",
  children: "子女", travel: "迁移", network: "仆役", property: "田宅", inner: "福德", parents: "父母",
};
const SECOND: Record<string, string> = { wealth: "田宅", property: "财帛", career: "财帛" };
const FIELD: Record<string, keyof StarRule> = { career: "career", love: "relationship", wealth: "wealth", property: "wealth", health: "health" };
const MAJOR14 = new Set(Object.keys(STAR_DETAIL));
const AFFLICT = new Set(["擎羊", "陀罗", "火星", "铃星", "地空", "地劫"]);
const BENEFIC = new Set(["左辅", "右弼", "文昌", "文曲", "天魁", "天钺", "禄存"]);
const BRIGHT: Record<string, string> = { 庙: "very strong", 旺: "strong", 得: "good", 利: "fair", 平: "neutral", 不: "weak", 陷: "weak (fallen)" };

type P = ChartFacts["palaces"][number];
const starsOf = (p: P) => (p.stars?.length ? p.stars : [...p.major, ...p.minor].map((n) => ({ name: n.replace(/化.$/, ""), brightness: "", mutagen: n.match(/化(.)$/)?.[1] ?? "" })));
const describe = (p: P) => {
  const s = starsOf(p);
  return {
    palace: p.name,
    majorStars: s.filter((x) => MAJOR14.has(x.name)).map((x) => `${x.name}${x.brightness ? ` [${BRIGHT[x.brightness] ?? x.brightness}]` : ""}${x.mutagen ? ` 化${x.mutagen}` : ""}`),
    helpers: s.filter((x) => BENEFIC.has(x.name)).map((x) => x.name + (x.mutagen ? `化${x.mutagen}` : "")),
    afflictions: s.filter((x) => AFFLICT.has(x.name) || x.mutagen === "忌").map((x) => x.name + (x.mutagen === "忌" ? "化忌" : "")),
    transformations: s.filter((x) => x.mutagen).map((x) => `${x.name}化${x.mutagen}`),
    empty: !s.some((x) => MAJOR14.has(x.name)),
  };
};

/** Overall constellation family of the Life palace's three-way set (drives the archetype). */
export function constellation(names: string[]) {
  const has = (...n: string[]) => n.filter((x) => names.includes(x)).length;
  if (has("七杀", "破军", "贪狼") >= 2) return "Sát Phá Tham: pioneer, change-maker, big swings, does best owning results";
  if (has("紫微", "天府", "武曲", "天相") >= 2) return "Tử Phủ Vũ Tướng: authority, institutions, managing capital and people";
  if (has("天机", "太阴", "天同", "天梁") >= 2) return "Cơ Nguyệt Đồng Lương: planner, specialist, adviser, steady systems";
  if (has("巨门", "太阳") >= 2) return "Cự Nhật: voice, negotiation, public and foreign-facing work";
  return "mixed: read each palace on its own stars";
}

export function topicFocus(facts: ChartFacts, topic: string, year: number) {
  const byName = (n: string) => facts.palaces.find((p) => p.name === n);
  const nominal = year - facts.birthYear + 1;
  const decade = facts.palaces.find((p) => nominal >= p.decade[0] && nominal <= p.decade[1]);
  const targetName = TOPIC_PALACE[topic] ?? decade?.name ?? "命宫";
  const target = byName(targetName);
  if (!target) return null;
  const at = (offset: number) => facts.palaces.find((p) => p.branch === BRANCHES[(BRANCHES.indexOf(target.branch) + offset) % 12]);
  const opposite = at(6);
  const trines = [at(4), at(8)].filter(Boolean) as P[];
  const main = describe(target);
  const borrowed = main.empty && opposite ? describe(opposite).majorStars : [];
  const life = byName("命宫");
  const lifeSet = life ? [life, ...[4, 8, 6].map((o) => facts.palaces.find((p) => p.branch === BRANCHES[(BRANCHES.indexOf(life.branch) + o) % 12]))].filter(Boolean) as P[] : [];
  const field = FIELD[topic] ?? "niHaixia";
  const ruleStars = (main.empty ? borrowed : main.majorStars).map((s) => s.split(" ")[0]!.replace(/化.$/, ""));
  const rules = ruleStars.filter((n) => STAR_DETAIL[n]).map((n) => ({ star: n, rule: STAR_DETAIL[n]![field], master: STAR_DETAIL[n]!.niHaixia }));
  const marriage = topic === "love" ? ruleStars.filter((n) => STAR_IN_FUQI_GU[n]).map((n) => ({ star: n, ...STAR_IN_FUQI_GU[n] })) : [];
  const second = SECOND[topic] ? byName(SECOND[topic]!) : undefined;
  const verdicts: Record<string, string> = {};
  const has = (...n: string[]) => ruleStars.some((x) => n.includes(x));
  if (topic === "career") {
    verdicts.workMode = has("七杀", "破军", "贪狼", "武曲")
      ? "INDEPENDENT FAVOURED: own business, commission, deal-making or running their own unit suits them; say when and with what preparation, do NOT tell them to avoid starting a business."
      : has("紫微", "天府", "天相", "天梁", "太阴", "天同", "天机")
        ? "INSTITUTION FAVOURED: authority inside an organisation (management, specialist, adviser) suits them better than founding a company."
        : "EITHER: role defined by public/legal/negotiation work; describe both paths, no blanket ban.";
  }
  if (topic === "love") {
    const harsh = has("武曲", "七杀", "破军", "紫微", "天机", "巨门") || main.afflictions.length > 0;
    verdicts.marriageTiming = harsh
      ? "LATER MARRIAGE IS SUPPORTED by these stars; explain why in plain words."
      : "NO LATE-MARRIAGE SIGNAL: do NOT say they must marry late or that early marriage breaks; describe the relationship's real character instead.";
    verdicts.partnerTone = main.transformations.some((t) => t.endsWith("禄")) || main.helpers.length ? "Partner is a resource: supportive, brings money, contacts or charm." : main.afflictions.length ? "Real friction signals present: name them concretely." : "Neutral: read from the stars' nature only.";
  }
  return {
    codeVerdicts: verdicts,
    topicPalace: main,
    emptyPalaceNote: main.empty ? "No major star here: read it through the opposite palace's borrowed stars, weaker and more dependent on circumstances." : undefined,
    borrowedFromOpposite: borrowed,
    opposite: opposite ? describe(opposite) : null,
    trines: trines.map(describe),
    secondary: second ? describe(second) : undefined,
    bodyPalaceHere: target.isBody,
    currentDecadePalace: decade ? { palace: decade.name, nominalAges: decade.decade, ...describe(decade) } : null,
    lifeConstellation: constellation(lifeSet.flatMap((p) => starsOf(p).map((s) => s.name))),
    masterRules: rules,
    marriageRules: marriage,
  };
}
