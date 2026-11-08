import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { validate, voiceIssue } from "./validation";
export { validate } from "./validation";
import { chartBalance, rankForBalance, variedRitual } from "./balance";
import { LIVE_READING_PROMPT } from "./voice.server";
import { writeFallback } from "./fallback";
import { pickLip, lipLine, lipName, pairLine } from "@/lib/lips";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "content-type": "application/json" } });
const placement = z.object({ planet: z.string().max(20), sign: z.enum(["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"]), house: z.number().int().min(1).max(12).nullable() });
const inputSchema = placement.extend({ language: z.enum(["en", "vi"]), surface: z.enum(["reading", "placement", "daily"]).default("reading"), elements: z.object({ fire: z.number().min(0).max(100), earth: z.number().min(0).max(100), air: z.number().min(0).max(100), water: z.number().min(0).max(100) }), sections: z.array(placement.extend({ angle: z.string().max(60) })).max(5).optional(), blocks: z.array(z.object({ transiting: z.string().max(20), natal: z.string().max(20), aspect: z.string().max(20), kind: z.string().max(20).optional() })).max(3).optional(), context: z.string().max(120).default(""), allowedPerfumeIds: z.array(z.string().max(60)).min(1).max(40).optional() }).strict();
export type VoiceInput = z.infer<typeof inputSchema>;
export interface VoiceReading { truth: string; cost: string; scent: string; ritual: string; sections: string[]; blocks: string[]; summary: string; perfume: { id: string; name: string }; ritualId: string; lip: string; lipProduct: { id: string; name: string } }
const output = z.object({ truth: z.string(), cost: z.string(), scent: z.string(), ritual: z.string().default(""), sections: z.array(z.string()).default([]), blocks: z.array(z.string()).default([]), summary: z.string().default("") });
const cache = new Map<string, VoiceReading>();
const pending = new Map<string, Promise<VoiceReading>>();
async function generate(data: VoiceInput, signal: AbortSignal, aiAllowed = true): Promise<VoiceReading> {
  const apiKey = aiAllowed ? process.env["LOVABLE_API_KEY"] ?? "" : "";
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Catalogue unavailable.");
  const client = createClient<Database>(url, key, { auth: { persistSession: false }, global: { fetch: (input, init) => {
    const headers = new Headers(init?.headers);
    if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
    headers.set("apikey", key);
    return fetch(input, { ...init, headers });
  } } });
  void client;
  const namedPerfumes = (await import("@/data/perfume-names.json")).default as Array<{ id: string; name: string; name_vi?: string; top_notes: string[]; heart_notes: string[]; base_notes: string[] }>;
  const rows = namedPerfumes.map((p) => ({ id: p.id, name: p.name, name_vi: p.name_vi ?? null, top_notes: p.top_notes, heart_notes: p.heart_notes, base_notes: p.base_notes, smell_words: [] as string[] }));
  const eligible = rows.filter((p) => !data.allowedPerfumeIds || data.allowedPerfumeIds.includes(p.id));
  const ranked = rankForBalance(eligible, data.elements);
  const perfume = ranked[0];
  if (!perfume) throw new Error("No matching perfume is available.");
  const ritual = variedRitual(data.context || `${data.planet}.${data.sign}`, data.language, 0, chartBalance(data.elements).least[0]);
  const packet = { surface: data.surface, placement: { planet: data.planet, sign: data.sign, house: data.house }, language: data.language, balance: chartBalance(data.elements), perfume: { name: data.language === "vi" ? perfume.name_vi ?? perfume.name : perfume.name, smell_words: perfume.smell_words ?? [], notes: [...perfume.top_notes, ...perfume.heart_notes, ...perfume.base_notes].slice(0, 2) }, ritual: ritual.action, blocks: data.blocks };
  // Lip pick is chosen in code from the chart balance; every reading carries one.
  const lipPick = pickLip(data.elements, data.context || `${data.planet}.${data.sign}`);
  const meta = { perfume: { id: perfume.id, name: packet.perfume.name }, ritualId: ritual.id, lip: `${lipLine(data.language, data.elements, lipPick)} ${pairLine(data.language, data.elements, lipPick, packet.perfume.name)}`, lipProduct: { id: lipPick.id, name: lipName(lipPick) } };
  const fallback = (): VoiceReading => ({ ...writeFallback({ ...data, perfume: packet.perfume, ritual: ritual.action }), ...meta });
  if (!apiKey || signal.aborted) return fallback();
  try { return await generateAi(); } catch { if (signal.aborted) throw new Error("Aborted"); return fallback(); }
  async function generateAi(): Promise<VoiceReading> {
  const { streamText } = await import("ai");
  const { createAnthropic } = await import("@ai-sdk/anthropic");
  const { createLovableAiGatewayRunIdFetch } = await import("@/lib/ai/gateway-helpers.server");
  const gateway = createLovableAiGatewayRunIdFetch(undefined);
  const anthropic = createAnthropic({ baseURL: "https://ai.gateway.lovable.dev/v1", apiKey, headers: { "X-Lovable-AIG-SDK": "vercel-ai-sdk" }, fetch: gateway.fetch });
  const model = process.env["READING_MODEL"] || "anthropic/claude-haiku-4-5";
  async function call(prompt: string) {
    const res = streamText({ model: anthropic(model), maxOutputTokens: 1800, maxRetries: 0, abortSignal: signal, system: LIVE_READING_PROMPT, prompt });
    const text = await res.text;
    if (await res.finishReason === "content-filter" || !text.trim()) throw new Error("The provider declined this request.");
    return JSON.parse(text.replace(/```json|```/g, "").trim());
  }
  let feedback = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    // Only malformed/invalid generated content gets a fresh validation attempt. Provider errors terminate immediately.
    let raw: unknown;
    try { raw = await call(JSON.stringify(packet) + (feedback ? `\nCorrect the invalid output: ${feedback}` : "")); }
    catch (error) { if (error instanceof SyntaxError) { feedback = "Return valid JSON without fences."; continue; } throw error; }
    const parsed = output.safeParse(raw);
    if (!parsed.success) { feedback = "Return the required JSON fields."; continue; }
    const bad = validate(parsed.data, data.language);
    if (bad) { feedback = bad; continue; }
    let sections: string[] = [];
    if (data.sections?.length) {
      const result = await call(JSON.stringify({ language: data.language, surface: "chapters", sections: data.sections }) + '\nFor this call return only {"sections":[five strings in order]}. Each string is one or two short sentences about its exact supplied placement and angle. No scent or ritual.');
      sections = z.array(z.string()).length(data.sections.length).parse(result.sections);
      const sectionIssue = voiceIssue(sections, data.language);
      if (sectionIssue) { feedback = sectionIssue; continue; }
    }
    if (parsed.data.blocks.length !== (data.blocks?.length ?? 0)) { feedback = "Return exactly one block per supplied transit."; continue; }
    return { ...parsed.data, sections, ...meta };
  }
  throw new Error("We couldn't write a valid reading. Please try again.");
  }
}
export async function handleWriteReading(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const origin = req.headers.get("origin");
    if (origin && origin !== new URL(req.url).origin) return json({ error: "Forbidden" }, 403);
    const parsed = inputSchema.safeParse(await req.json());
    if (!parsed.success) return json({ error: "Invalid reading input." }, 400);
    const key = JSON.stringify(parsed.data);
    const cached = cache.get(key);
    if (cached) return json(cached);
    let work = pending.get(key);
    if (work) return json(await work);
    // Anonymous visitors are capped per visitor and globally; over the cap they get the written backup with no AI call.
    const { takeQuota } = await import("@/lib/ai/quota.server");
    let aiAllowed = false;
    try { aiAllowed = await takeQuota("reading", parsed.data.language, req); } catch (e) { console.error("write-reading quota", e); }
    work = generate(parsed.data, req.signal, aiAllowed);
    pending.set(key, work);
    try { const reading = await work; if (aiAllowed) { if (cache.size >= 150) cache.clear(); cache.set(key, reading); } return json(reading); }
    finally { pending.delete(key); }
  } catch (error) {
    const status = error && typeof error === "object" && "statusCode" in error && typeof error.statusCode === "number" ? error.statusCode : 502;
    return json({ error: error instanceof Error ? error.message : "Reading unavailable." }, req.signal.aborted ? 499 : status);
  }
}
