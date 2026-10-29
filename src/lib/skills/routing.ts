/** Default routing for uploaded skill files. Pure; applied when a file is first uploaded. */
export interface SkillDefaults { domains: string[]; priority: number; risky: boolean; enabled: boolean }

const MANGPAI: Record<string, SkillDefaults> = {
  "ps-zonglun": { domains: ["core"], priority: 1, risky: false, enabled: true },
  "ps-tiwei-zuogong": { domains: ["core"], priority: 2, risky: false, enabled: true },
  "ps-xiazhongqi-bufa": { domains: ["personality"], priority: 10, risky: false, enabled: true },
  "ps-duan-zhiye": { domains: ["career"], priority: 10, risky: false, enabled: true },
  "ps-xiazhongqi-quxiang": { domains: ["career"], priority: 11, risky: false, enabled: true },
  "ps-duan-xiangfa": { domains: ["career"], priority: 12, risky: false, enabled: true },
  "ps-xiazhongqi-cailu": { domains: ["wealth"], priority: 10, risky: false, enabled: true },
  "ps-duan-shizhan": { domains: ["wealth", "love"], priority: 12, risky: false, enabled: true },
  "ps-xiazhongqi-hunyin": { domains: ["love"], priority: 10, risky: false, enabled: true },
  "ps-xiazhongqi-liuqin": { domains: ["family"], priority: 10, risky: false, enabled: true },
  "ps-duan-zhongji": { domains: ["study", "timing"], priority: 10, risky: false, enabled: true },
  "ps-shensha": { domains: ["support"], priority: 90, risky: false, enabled: true },
  "ps-xiazhongqi-jiankang": { domains: ["health"], priority: 20, risky: true, enabled: false },
  "ps-xiazhongqi-zaihai": { domains: ["accident"], priority: 20, risky: true, enabled: false },
  "ps-minglizhenbao-gangban": { domains: ["health", "legal"], priority: 20, risky: true, enabled: false },
};
/** Never loaded at runtime. */
export const NEVER_LOAD = new Set(["ps-anli-ku", "ps-duan-guibao", "ps-jinkoujue"]);

/** "mangpai/ps-zonglun/SKILL.md" → name ps-zonglun, kind skill. */
export function describe(path: string) {
  const parts = path.split("/").filter(Boolean);
  const file = parts[parts.length - 1] ?? "";
  const kind: "skill" | "reference" = file === "SKILL.md" ? "skill" : "reference";
  const name = kind === "skill" ? (parts[parts.length - 2] ?? file) : file.replace(/\.md$/i, "");
  return { name, kind };
}

export function defaultsFor(set: string, name: string, kind: "skill" | "reference"): SkillDefaults {
  const off = { domains: [], priority: 50, risky: false, enabled: false };
  if (kind === "reference" || NEVER_LOAD.has(name)) return off;
  return (set === "mangpai" ? MANGPAI[name] : undefined) ?? { ...off, enabled: false };
}

/** Safe storage path segment. */
export const cleanSegment = (s: string) => s.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "x";
