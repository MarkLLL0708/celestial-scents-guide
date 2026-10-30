import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const facts = z.object({
  gender: z.enum(["male", "female"]),
  birthYear: z.number().int().min(1900).max(2100),
  pillars: z.string().max(60),
  bureau: z.string().max(30),
  soul: z.string().max(20),
  body: z.string().max(20),
  palaces: z.array(z.object({
    name: z.string().max(10), stem: z.string().max(4), branch: z.string().max(4), isBody: z.boolean(),
    decade: z.tuple([z.number().int(), z.number().int()]),
    major: z.array(z.string().max(16)).max(8), minor: z.array(z.string().max(16)).max(30),
    stars: z.array(z.object({ name: z.string().max(16), brightness: z.string().max(8), mutagen: z.string().max(8) })).max(40).optional(),
  })).length(12),
});
const lang = z.enum(["en", "vi"]);

/** Customer reading: every section is written live from the uploaded skill files. */
export const skillReading = createServerFn({ method: "POST" })
  .inputValidator(z.object({
    facts, lang,
    ctx: z.object({ rel: z.string().max(20), work: z.string().max(20), health: z.string().max(20), year: z.number().int().min(1900).max(2200) }),
  }))
  .handler(async ({ data }) => {
    const { writeSkillReading } = await import("@/lib/skills/skill-reading.server");
    try {
      const sections = await writeSkillReading(data.facts, data.ctx, data.lang);
      return { sections: sections.map(({ id, title, lines }) => ({ id, title, lines })), error: null as string | null };
    } catch (e) {
      console.error("skillReading", e);
      return { sections: [], error: readingError(e, data.lang) };
    }
  });

export const skillMatch = createServerFn({ method: "POST" })
  .inputValidator(z.object({ a: facts, b: facts, year: z.number().int(), lang }))
  .handler(async ({ data }) => {
    const { writeSkillMatch } = await import("@/lib/skills/skill-reading.server");
    try {
      const m = await writeSkillMatch(data.a, data.b, data.year, data.lang);
      return { title: m.title, lines: m.lines, score: (m as { score?: number | null }).score ?? null, error: null as string | null };
    } catch (e) {
      console.error("skillMatch", e);
      return { title: "", lines: [], score: null, error: readingError(e, data.lang) };
    }
  });

function readingError(error: unknown, lang: "en" | "vi") {
  const e = error as { statusCode?: number; responseBody?: string; message?: string };
  if (e?.responseBody) {
    try {
      const body = JSON.parse(e.responseBody);
      const message = body?.error?.message ?? body?.message;
      if (typeof message === "string" && [400, 401, 402, 403, 404, 429].includes(e.statusCode ?? 0)) return message;
    } catch { /* Do not expose unstructured provider responses. */ }
  }
  return lang === "vi" ? "Chưa viết được bài luận lúc này. Vui lòng kiểm tra quyền truy cập AI trước khi thử lại." : "The reading is unavailable right now. Check AI access before starting another request.";
}
