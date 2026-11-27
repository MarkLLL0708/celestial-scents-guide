import { COMPATIBILITY_REFERENCES, isCompatibilitySkill, isRectifySkill } from "./routing";

export interface CompatibilityRow {
  name: string;
  path: string;
  domains: string[];
  priority: number;
  skill_set: string;
  kind: "skill" | "reference";
}

/** Complete, dedicated pack: generic helper budgets must never silently omit an axis. */
export function compatibilityRows(rows: CompatibilityRow[]) {
  const selected = rows.filter((r) =>
    !isRectifySkill(r.domains, r.skill_set) && isCompatibilitySkill(r.domains, r.skill_set, r.name) &&
    (r.kind === "skill" || COMPATIBILITY_REFERENCES.has(r.name)),
  ).sort((a, b) => (a.kind === "skill" ? 0 : 1) - (b.kind === "skill" ? 0 : 1) || a.priority - b.priority || a.path.localeCompare(b.path));
  if (!selected.some((r) => r.kind === "skill")) throw new Error("The partner compatibility skill is not installed.");
  const required = ["geju", "huaxiang", "zongheng", "gonghu", "yingqi", "jiating", "jixian", "jinyong", "buhe-matrix"];
  if (required.some((name) => !selected.some((r) => r.kind === "reference" && r.name === name)) ||
      !selected.some((r) => r.kind === "reference" && ["input-contract", "输入契约"].includes(r.name)))
    throw new Error("The partner compatibility reference pack is incomplete.");
  return selected;
}