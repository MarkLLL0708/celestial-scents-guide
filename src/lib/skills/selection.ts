/** Room for supporting skills on top of the whole primary Zi Wei library (kept small for speed). */
export const SKILL_CHARACTER_BUDGET = 15_000;
export interface SkillDocument { name: string; skill_set: string; text: string; domains: string[]; priority: number }

/**
 * The primary Zi Wei library (skill_set "ziwei-main") is always included whole and first.
 * Supporting skills then fill the remaining budget as whole documents: those tagged with the topic's
 * own domains first, then shared "core" skills, each group by priority. Nothing is cut mid-document;
 * skipped helpers are reported in `skipped` so the choice is traceable.
 */
export function selectSkillDocuments(documents: SkillDocument[], topicDomains: string[] = [], budget = SKILL_CHARACTER_BUDGET) {
  const primary = documents.filter((d) => d.skill_set === "ziwei-main");
  if (!primary.length) throw new Error("The primary Zi Wei rule library is unavailable.");
  const block = (d: SkillDocument) => `=== ${d.skill_set === "ziwei-main" ? "PRIMARY ZI WEI" : "SUPPORTING SKILL"} ${d.skill_set}/${d.name} ===\n${d.text}`;
  const chosen = [...primary];
  let used = primary.reduce((n, d) => n + block(d).length + 2, 0);
  const limit = used + budget;
  const relevant = (d: SkillDocument) => (d.domains.some((x) => topicDomains.includes(x)) ? 0 : 1);
  const helpers = documents
    .filter((d) => d.skill_set !== "ziwei-main")
    .sort((a, b) => relevant(a) - relevant(b) || a.priority - b.priority || a.text.length - b.text.length);
  const skipped: string[] = [];
  for (const d of helpers) {
    const size = block(d).length + 2;
    if (used + size <= limit) { chosen.push(d); used += size; } else skipped.push(`${d.skill_set}/${d.name}`);
  }
  return { text: chosen.map(block).join("\n\n"), sources: chosen.map((d) => `${d.skill_set}/${d.name}`), skipped };
}
