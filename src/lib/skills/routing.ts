/** Default routing for uploaded skill files. Pure; applied when a file is first uploaded. */
export interface SkillDefaults { domains: string[]; priority: number; risky: boolean; enabled: boolean }

/**
 * Owner rule (29 Oct 2026): every uploaded skill is used. Health, accident and legal skills are tagged
 * risky: true for traceability but stay enabled. Only case libraries / raw verse banks are excluded.
 */
const EXACT: Record<string, Omit<SkillDefaults, "enabled">> = {
  "ps-zonglun": { domains: ["core"], priority: 1, risky: false },
  "ps-tiwei-zuogong": { domains: ["core"], priority: 2, risky: false },
  "ps-minglizhenbao-gangban": { domains: ["health", "legal"], priority: 20, risky: true },
  "ps-duan-shizhan": { domains: ["wealth", "love"], priority: 12, risky: false },
  "ps-duan-zhongji": { domains: ["study", "timing"], priority: 10, risky: false },
  // Primary Zi Wei brain (Ni Haixia / Renhuai ziwei-doushu, skill_set "ziwei-main"); loaded before any supporting pack.
  "nihai-core": { domains: ["core"], priority: 0, risky: false },
  "nihai-sihua-timing": { domains: ["core", "timing"], priority: 0, risky: false },
  "nihai-career-wealth": { domains: ["career", "study", "wealth", "support"], priority: 0, risky: false },
  "nihai-love-family": { domains: ["love", "family", "personality"], priority: 0, risky: false },
  "nihai-health": { domains: ["health", "accident", "legal"], priority: 0, risky: true },
};
/** Keyword → domain, checked in order. */
const KEYWORDS: [RegExp, string[], boolean][] = [
  [/jiankang|jibing|shouyao|hanshou|mianshou/, ["health"], true],
  [/zaihai|yichi/, ["accident"], true],
  [/hunyin|nvming|xiaoer/, ["love"], false],
  [/liuqin/, ["family"], false],
  [/zhiye|quxiang|xiangfa|guan|sha-ge|shiye|shangguan|qisha|lu-ren|jianlu/, ["career"], false],
  [/cai|fugui/, ["wealth"], false],
  [/suiyun|dayun|xingyun|duanshi|tieban|biange/, ["timing"], false],
  [/xingqing|mbti|renge|kanning|shishen|bufa/, ["personality"], false],
  [/nayin|naying|tiyong|tiaohou/, ["senses"], false],
  [/yuanzhuo|zhendian|pipeline|panduan|zonglun|tiwei|paipan|zhengge|fuyi|shuaiwang|quyong/, ["core"], false],
  [/shensha/, ["support"], false],
];
/** Never loaded at runtime: case banks and verse indexes, used only as reference. */
export const NEVER_LOAD = new Set(["ps-anli-ku", "ps-duan-guibao", "ps-jinkoujue", "ps-gdc-jinkoujue"]);

/**
 * Birth-hour rectification (Pstime) is its own exclusive domain: it must never enter life readings,
 * so uploads of that pack are tagged "rectify" instead of falling through to "core".
 */
export const RECTIFY_DOMAIN = "rectify";
const RECTIFY_PACK = /pstime|dingshichen|rectif/i;
/** Small Pstime data files the finder needs; the large classical references stay off for speed and cost. */
const RECTIFY_REFS_ON = new Set(["ask-list", "xiangyan-table"]);
/** True for any birth-hour file: tagged "rectify", or belonging to the Pstime pack even if its domains were edited. */
export const isRectifySkill = (domains: readonly string[], set = "") => domains.includes(RECTIFY_DOMAIN) || RECTIFY_PACK.test(set);

/** Couple-only material must not leak into single-chart chapters or the number check. */
export const COMPATIBILITY_DOMAIN = "compatibility";
export const isCompatibilitySkill = (domains: readonly string[], set = "", name = "") =>
  domains.includes(COMPATIBILITY_DOMAIN) || /ps[-_]?hehun/i.test(set) || /ps[-_]?hehun/i.test(name);
export const COMPATIBILITY_REFERENCES = new Set([
  "geju", "huaxiang", "zongheng", "gonghu", "yingqi", "jiating", "jixian", "jinyong", "buhe-matrix", "input-contract", "输入契约",
]);

/** "mangpai/ps-zonglun/SKILL.md" → name ps-zonglun, kind skill. */
export function describe(path: string) {
  const parts = path.split("/").filter(Boolean);
  const file = parts[parts.length - 1] ?? "";
  const kind: "skill" | "reference" = file === "SKILL.md" ? "skill" : "reference";
  const name = kind === "skill" ? (parts[parts.length - 2] ?? file) : file.replace(/\.md$/i, "");
  return { name, kind };
}

export function defaultsFor(set: string, name: string, kind: "skill" | "reference"): SkillDefaults {
  if (RECTIFY_PACK.test(set) || RECTIFY_PACK.test(name))
    return { domains: [RECTIFY_DOMAIN], priority: kind === "skill" ? 0 : 5, risky: false, enabled: kind === "skill" || RECTIFY_REFS_ON.has(name) };
  if (isCompatibilitySkill([], set, name))
    return { domains: [COMPATIBILITY_DOMAIN], priority: kind === "skill" ? 0 : 5, risky: false, enabled: kind === "skill" || COMPATIBILITY_REFERENCES.has(name) };
  if (kind === "reference" || NEVER_LOAD.has(name)) return { domains: [], priority: 50, risky: false, enabled: false };
  const exact = EXACT[name];
  if (exact) return { ...exact, enabled: true };
  for (const [re, domains, risky] of KEYWORDS) if (re.test(name)) return { domains, priority: risky ? 20 : 10, risky, enabled: true };
  return { domains: ["core"], priority: 30, risky: false, enabled: true };
}

/** Safe storage path segment. */
export const cleanSegment = (s: string) => s.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "x";
