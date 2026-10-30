export const SKILL_CHARACTER_BUDGET = 250_000;
export interface SkillDocument { name: string; skill_set: string; text: string; domains: string[]; priority: number }
/** Whole documents only. Failing loudly is preferable to silently dropping deduction rules. */
export function selectSkillDocuments(documents: SkillDocument[]) {
  const primary = documents.filter((d) => d.skill_set === "ziwei-main");
  if (!primary.length) throw new Error("The primary Zi Wei rule library is unavailable.");
  const sorted = [...primary, ...documents.filter((d) => d.skill_set !== "ziwei-main").sort((a, b) => a.priority - b.priority)];
  const parts = sorted.map((d) => `=== ${d.skill_set === "ziwei-main" ? "PRIMARY ZI WEI" : "SUPPORTING SKILL"} ${d.skill_set}/${d.name} ===\n${d.text}`);
  const text = parts.join("\n\n");
  if (text.length > SKILL_CHARACTER_BUDGET) throw new Error("This topic exceeds the complete-rule reading limit. Narrow the rule routing before generating; no rules were truncated.");
  return { text, sources: sorted.map((d) => `${d.skill_set}/${d.name}`) };
}