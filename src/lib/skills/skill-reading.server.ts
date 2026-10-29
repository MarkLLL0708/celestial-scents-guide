/**
 * Live skill-driven reading: loads the enabled uploaded skill files (private storage) for each life topic
 * and has the reading model apply them to the calculated chart facts. Server-only.
 */
import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";
import { createLovableAiGatewayRunIdFetch } from "@/lib/ai/run-id";

export type Lang = "en" | "vi";
export interface ChartFacts {
  gender: "male" | "female";
  birthYear: number;
  pillars: string;
  bureau: string;
  soul: string;
  body: string;
  palaces: { name: string; stem: string; branch: string; isBody: boolean; decade: [number, number]; major: string[]; minor: string[] }[];
}
export interface ReadingContext { rel: string; work: string; health: string; year: number }
export interface SkillSection { id: string; title: string; lines: string[]; sources: string[] }

/** Topic → manifest domains it draws on. Every enabled skill belongs to at least one topic. */
export const TOPICS: { id: string; domains: string[]; en: string; vi: string; ask: string }[] = [
  { id: "self", domains: ["personality", "core"], en: "How you are built", vi: "Con người bạn", ask: "Describe how this person actually behaves, decides and handles pressure, and their biggest blind spot, in concrete everyday situations." },
  { id: "career", domains: ["career", "study"], en: "Work and career", vi: "Công việc và sự nghiệp", ask: "What kind of work pays this person, employed vs own business, which roles/industries fit, when job changes or promotions happen (give years and ages), and the main career trap. Tailor to their current work situation." },
  { id: "wealth", domains: ["wealth", "support"], en: "Money", vi: "Tiền bạc", ask: "How money comes in, how it leaks (lending, partnerships, family), which years money is tight or rises (give years and ages), and whether property/assets suit them." },
  { id: "love", domains: ["love", "family"], en: "Love, marriage and family", vi: "Tình cảm, hôn nhân và gia đình", ask: "Tailored to their relationship status: what the partner is like and where they meet, marriage timing or the state of the current marriage, risk years for separation, children and parents. Give years and ages." },
  { id: "health", domains: ["health", "accident", "legal"], en: "Health, accidents and legal risk", vi: "Sức khỏe, tai nạn và rủi ro pháp lý", ask: "Which body systems/organs are weakest, which years carry health checks, surgery, injury or accident risk, and any legal/dispute risk years. Give years and ages and practical prevention. Tailor to their health focus. Never predict death dates." },
  { id: "timing", domains: ["timing"], en: "Your timeline by decade and year", vi: "Dòng thời gian theo từng giai đoạn và năm", ask: "Go decade by decade (with age ranges and calendar years) saying what concretely happens in each, then the current year and next year month-season detail." },
];

const CJK = /[\u3400-\u9fff\uf900-\ufaff]/;
const BUDGET = 250_000; // characters of skill text per topic (pruned rulebooks)
const fileCache = new Map<string, string>();
const readingCache = new Map<string, SkillSection[]>();

type Row = { name: string; path: string; domains: string[]; priority: number; skill_set: string };

async function loadSkills(domains: string[], admin: any): Promise<{ text: string; sources: string[] }> {
  const { data, error } = await admin
    .from("skills_manifest")
    .select("name,path,domains,priority,skill_set")
    .eq("enabled", true)
    .eq("kind", "skill")
    .overlaps("domains", [...domains, "core"])
    .order("priority");
  if (error) throw new Error("Skill library unavailable.");
  const rows = (data ?? []) as Row[];
  // Topic-specific skills first, then the general method skills.
  rows.sort((a, b) => Number(a.domains.includes("core")) - Number(b.domains.includes("core")) || a.priority - b.priority);
  let used = 0;
  const parts: string[] = [];
  const sources: string[] = [];
  for (const r of rows) {
    if (used >= BUDGET) break;
    let text = fileCache.get(r.path);
    if (text === undefined) {
      const { data: blob } = await admin.storage.from("skills").download(r.path);
      text = blob ? await blob.text() : "";
      fileCache.set(r.path, text ?? "");
    }
    if (!text) continue;
    const slice = text.slice(0, Math.max(0, BUDGET - used));
    parts.push(`=== SKILL ${r.skill_set}/${r.name} ===\n${slice}`);
    sources.push(`${r.skill_set}/${r.name}`);
    used += slice.length;
  }
  return { text: parts.join("\n\n"), sources };
}

const SYSTEM = (lang: Lang) => `You are a master destiny reader. You receive (1) private classical rulebooks ("skills") and (2) one person's calculated chart (Zi Wei Dou Shu palaces + Four Pillars).
Apply the rules in the skills to THIS chart. Work out concrete life events, not personality fluff.
Output rules:
- Write ${lang === "vi" ? "in clear, modern, everyday Vietnamese (giọng nói chuyện bình thường, không văn cổ, không thuật ngữ)" : "in plain everyday English"}.
- Answer in EXACTLY four lines, in this order, each starting with its tag, no markdown:
REALITY: 1–2 sentences naming the concrete situation for this person now.
YEARS: the key calendar years with ages and what happens in each (e.g. "2027 (age 46): ...; 2030 (age 49): ...").
TRAP: the one specific pitfall, leak or conflict to watch for.
MOVE: one practical step to take.
- Be specific: name ages and calendar years, situations, people, places, amounts of change.
- NEVER mention star names, palace names, stems, branches, pillars, Ten Gods, book or skill names, or any Chinese characters. The customer does not know these terms.
- State the reading directly and confidently as the skills conclude it. Do NOT add disclaimers such as "for reference only", "cannot be confirmed", "not a certain prediction", or tell the reader the chart cannot know something. One single closing safety hint is allowed only in the health topic.
- Never open with a disclaimer; the first line must already be a concrete finding.
- No fatalism, never predict death; frame risk years as "take care / get checked".`;

function factsText(f: ChartFacts) {
  return JSON.stringify(f);
}

async function callModel(system: string, prompt: string, signal?: AbortSignal) {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new Error("Reading engine is not configured.");
  const runIdFetch = createLovableAiGatewayRunIdFetch(undefined);
  const provider = createOpenAI({
    baseURL: "https://ai.gateway.lovable.dev/v1",
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    fetch: runIdFetch.fetch,
  });
  const result = streamText({
    model: provider.responses("openai/gpt-6-astra"),
    system,
    prompt,
    abortSignal: signal,
    maxRetries: 0,
    providerOptions: { openai: { store: false, forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", include: ["reasoning.encrypted_content"] } },
  });
  return await result.text;
}

const LABELS: Record<Lang, Record<string, string>> = {
  en: { REALITY: "The reality", YEARS: "Key years", TRAP: "Watch out", MOVE: "What to do" },
  vi: { REALITY: "Thực tế", YEARS: "Năm then chốt", TRAP: "Cạm bẫy", MOVE: "Nên làm" },
};
/** Lines become "Label|text" for the four tagged points; untagged lines pass through. */
export const toLines = (text: string, lang: Lang = "en") =>
  text
    .split(/\n+/)
    .map((l) => l.replace(/^[-*•\s]+/, "").replace(/\*\*/g, "").trim())
    .filter((l) => l && !CJK.test(l))
    .map((l) => {
      const m = l.match(/^(REALITY|YEARS|TRAP|MOVE)\s*:\s*(.*)$/i);
      return m ? `${LABELS[lang][m[1]!.toUpperCase()]}|${m[2]}` : l;
    });

export async function writeSkillReading(facts: ChartFacts, ctx: ReadingContext, lang: Lang, signal?: AbortSignal): Promise<SkillSection[]> {
  const key = JSON.stringify([facts, ctx, lang]);
  const hit = readingCache.get(key);
  if (hit) return hit;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const age = ctx.year - facts.birthYear;
  const situation = `Current year ${ctx.year}, age ${age}. Relationship status: ${ctx.rel}. Work: ${ctx.work}. Health focus: ${ctx.health}.`;
  const sections = await Promise.all(
    TOPICS.map(async (t) => {
      const { text, sources } = await loadSkills(t.domains, supabaseAdmin);
      const prompt = `SKILLS:\n${text}\n\nCHART:\n${factsText(facts)}\n\nSITUATION: ${situation}\n\nQUESTION: ${t.ask}`;
      const out = await callModel(SYSTEM(lang), prompt, signal);
      return { id: t.id, title: lang === "vi" ? t.vi : t.en, lines: toLines(out, lang), sources };
    }),
  );
  readingCache.set(key, sections);
  return sections;
}

export async function writeSkillMatch(a: ChartFacts, b: ChartFacts, year: number, lang: Lang, signal?: AbortSignal) {
  const key = JSON.stringify(["match", a, b, year, lang]);
  const hit = readingCache.get(key);
  if (hit) return hit[0]!;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { text, sources } = await loadSkills(["love", "family"], supabaseAdmin);
  const prompt = `SKILLS:\n${text}\n\nPERSON A:\n${factsText(a)}\n\nPERSON B:\n${factsText(b)}\n\nYEAR: ${year}\n\nQUESTION: Are these two suited as partners? First line exactly "SCORE: <0-100>". Then the four tagged lines: REALITY = attraction and daily friction; YEARS = years that support commitment and years their timing clashes; TRAP = the main conflict (money, family, temperament); MOVE = how to make it work.`;
  const out = await callModel(SYSTEM(lang), prompt, signal);
  const m = out.match(/SCORE:\s*(\d{1,3})/i);
  const section: SkillSection = { id: "match", title: lang === "vi" ? "Độ hợp nhau" : "Compatibility", lines: toLines(out.replace(/SCORE:\s*\d{1,3}/i, ""), lang), sources };
  readingCache.set(key, [section]);
  return { ...section, score: m ? Math.min(100, Number(m[1])) : null };
}
