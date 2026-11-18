/** Server-only: the vision model only fills the observation checklist; it never writes the reading. */
import { generateResponse } from "@lovable.dev/ai-gateway";
import { cleanScan, type PalmScan } from "./engine";
import { FEATURE_TAGS } from "./rules";

const SYSTEM = `You are a careful palm observer. You ONLY record what is visible in the photo; you never interpret or predict.
Return ONE JSON object, no prose:
{"isPalm": boolean, "hand": "left"|"right"|"unknown", "features": { "<featureId>": {"status": "clear"|"partial"|"unclear"|"absent", "tags": [..]} }, "traces": { "<line>": {"points": [[x,y],...], "confidence": "high"|"medium"|"low"} } }
Traces: for each of heart, head, life, fate that you can SEE, give 4-7 points following the actual crease in order along the line, as x,y percentages of the full image (0,0 = top-left, 100,100 = bottom-right). confidence high = crease clearly visible and points sit on it; medium = mostly visible; low = faint/guessed. Omit a line entirely if you cannot see it.
Status: clear = whole feature visible; partial = main body visible but faint/broken/partly hidden; unclear = only a trace; absent = not in frame or not present.
Never invent a line to fill a field. If unsure between two tags, omit the tag. Use ONLY these tags per feature:
${Object.entries(FEATURE_TAGS).map(([k, v]) => `${k}: ${v.join(", ")}`).join("\n")}
Meanings: heart=heart line (long; ends-index-middle = ends between index and middle finger; rises-to-index = low at palm edge rising toward index; fine-crossings = fine lines crossing its middle; many-branches).
head=head line (joined-life = starts joined with life line; medium/long length; gentle-slope downward; fades-at-end). life=life line (wide-arc around thumb; mid-crossings = messy crossings mid-way; ends-mid-base = ends at middle of palm base).
fate=vertical career line (starts-center = starts mid-palm; broken = discontinuous; stops-short = does not reach middle finger base; reaches-finger). health=line toward little finger (touches-heart).
shape: oblong/square, thick/thin, fine-lines (many fine lines), short-fingers (fingers shorter than palm) / long-fingers. center: hollow-center (raised edges, shallow centre).
color: ruddy (red overall), pale, yellowish, red-edges (thumb base/edge/base redder than centre). venus=thumb mount full. moon=outer lower mount full. kan=palm base reddish.
xun (under index finger), li (under ring finger), kun (under little finger): exactly one of fuller, even-full, flat, sunken.
thumb: thick-long, wide-angle (opens wide). pinky: splayed. fingers: smooth-knuckles/knotty-knuckles, round-tips/pointed-tips. print: whorl on middle fingertip only if visible. wrist: two-clear (two clear wrist creases).
If the image is not a human palm, return {"isPalm": false, "features": {}}.`;

export async function scanPalm(imageDataUrl: string): Promise<PalmScan> {
  const res = await generateResponse({
    model: "openai/gpt-6.1-sol",
    instructions: SYSTEM,
    input: [{ role: "user", content: [{ type: "input_text", text: "Record the observation JSON for this photo." }, { type: "input_image", image_url: imageDataUrl, detail: "high" }] }],
  });
  let text = "";
  for (const item of res.output ?? []) if (item.type === "message") for (const c of item.content ?? []) if (c.type === "output_text") text += c.text;
  const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  return cleanScan(JSON.parse(json || "{}"));
}
