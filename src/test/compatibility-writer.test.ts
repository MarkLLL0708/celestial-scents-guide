import { describe, expect, it, vi } from "vitest";
import type { ChartFacts } from "@/lib/skills/skill-reading.server";

const fake = vi.hoisted(() => {
  const refs = ["geju", "huaxiang", "zongheng", "gonghu", "yingqi", "jiating", "jixian", "jinyong", "buhe-matrix", "input-contract"];
  const row = (name: string, kind: string) => ({ name, kind, path: `pshehun/${name}.md`, skill_set: "pshehun", domains: ["core", "love", "family"], priority: 0 });
  const manifest = [{ ...row("nihai-core", "skill"), path: "ziwei-main/SKILL.md", skill_set: "ziwei-main" }, row("pshehun", "skill"), ...refs.map((n) => row(n, "reference"))];
  function query() {
    let rows = [...manifest];
    return {
      select() { return this; },
      eq(key: string, value: unknown) { if (key === "kind") rows = rows.filter((r) => r.kind === value); return this; },
      overlaps() { return this; }, order() { return this; }, limit() { return this; },
      then(resolve: (data: { data: typeof manifest; error: null }) => unknown) { return Promise.resolve(resolve({ data: rows, error: null })); },
    };
  }
  return {
    admin: {
      from: (table: string) => table === "skills_manifest" ? query() : {
        select() { return this; }, eq() { return this; }, maybeSingle: async () => ({ data: null }), upsert: async () => ({ error: null }),
      },
      storage: { from: () => ({ download: async () => ({ data: { text: async () => "fixture rules" }, error: null }) }) },
    },
  };
});
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: fake.admin }));
vi.mock("@ai-sdk/openai", () => ({ createOpenAI: () => ({ chat: () => ({}) }) }));
vi.mock("ai", () => ({ streamText: ({ system }: { system: string }) => ({ text: Promise.resolve(system.includes("FREE PREVIEW ONLY") ? "COMMUNICATION: A talks first.\nMONEY: B saves first.\nFRICTION: Different decision pace." : system.includes("DETAILED REPORT:") ? "BASELINE: A talks first.\nEXPECTATIONS: B needs time.\nCOMPLEMENT: A plans.\nINTERACTION: Discuss first.\nTIMING: No clear window.\nFAMILY: Agree boundaries." : "OVERVIEW: fixture.\nADVICE: fixture.\nANCHOR: fixture.") }) }));
vi.mock("@/lib/ai/run-id", () => ({ createLovableAiGatewayRunIdFetch: () => ({ fetch: vi.fn() }) }));

const { writeSkillMatch, writeSkillReading, writeNumberReading } = await import("@/lib/skills/skill-reading.server");
const { buildChart } = await import("@/lib/tuvi/engine");
const chart = await buildChart({ name: "Test", gender: "male", date: "1990-01-05", time: "08:00", province: "ha-noi", lon: 105.85 });
const facts: ChartFacts = {
  gender: chart.input.gender, birthYear: chart.birthYear, pillars: chart.pillars, bureau: chart.bureau, soul: chart.soul, body: chart.body,
  palaces: chart.palaces.map((p) => ({ name: p.name, stem: p.stem, branch: p.branch, isBody: p.isBody, decade: p.decade, major: p.major.map((s) => s.name), minor: p.minor.map((s) => s.name), stars: [...p.major, ...p.minor] })),
};

describe("private compatibility writer isolation", () => {
  it("separates the three free findings from the six detailed axes; free uses the slim core-skill context, full keeps every rule", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "fixture-key");
    try {
      const free = await writeSkillMatch(facts, facts, 2026, "en", undefined, "free");
      const full = await writeSkillMatch(facts, facts, 2026, "vi", undefined, "full");
      expect(free.lines.map((l) => l.split("|")[0])).toEqual(["communication", "money", "friction"]);
      expect(full.lines.map((l) => l.split("|")[0])).toEqual(["baseline", "expectations", "complement", "interaction", "timing", "family"]);
      expect(free.sources.filter((s) => s.startsWith("pshehun/"))).toEqual(["pshehun/pshehun"]);
      expect(full.sources.filter((s) => s.startsWith("pshehun/"))).toHaveLength(11);
    } finally { vi.unstubAllEnvs(); }
  });
  it("loads every couple rule and reference only for partner checks", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "fixture-key");
    try {
      const result = await writeSkillMatch(facts, facts, 2026, "en");
      expect(result.sources[0]).toBe("ziwei-main/nihai-core");
      expect(result.sources.filter((s) => s.startsWith("pshehun/"))).toHaveLength(11);
      expect(result.score).toBeNull();
    } finally { vi.unstubAllEnvs(); }
  });
  it("does not trigger pshehun in single-chart love chapters, even when tags were edited", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "fixture-key");
    try {
      const results = await writeSkillReading(facts, { year: 2026, rel: "unspecified", work: "unspecified", health: "unspecified" }, "en", ["love"]);
      expect(results[0]?.sources).toEqual(["ziwei-main/nihai-core"]);
    } finally { vi.unstubAllEnvs(); }
  });
  it("does not trigger pshehun in the lucky number writer", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "fixture-key");
    try {
      const result = await writeNumberReading(facts, "6868", "phone", 2026, "en");
      expect(result.sources).toEqual(["ziwei-main/nihai-core"]);
    } finally { vi.unstubAllEnvs(); }
  });
});