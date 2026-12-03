/** Server-only: the vision model only fills the observation checklist; it never writes the reading. */
import { generateResponse } from "@lovable.dev/ai-gateway";
import { cleanScan, type PalmScan } from "./engine";
import { FEATURE_TAGS } from "./rules";
import { MIN_MAJOR_CREASES, majorCreaseCount } from "./traces";

const SYSTEM = `You are a careful palm observer. You ONLY record what is visible in the photo; you never interpret or predict.
Return ONE JSON object, no prose:
{"isPalm": boolean, "hand": "left"|"right"|"unknown", "features": { "<featureId>": {"status": "clear"|"partial"|"unclear"|"absent", "tags": [..]} }, "traces": { "<line>": {"points": [[x,y],...], "confidence": "high"|"medium"|"low", "depth": "deep"|"medium"|"faint"} }, "anchors": {"venus": [x,y], "fork": [x,y], "xun": [x,y], "li": [x,y]}, "palmBox": [x1,y1,x2,y2] }
palmBox = tight box around the PALM SURFACE only (wrist crease to finger bases, thumb edge to little-finger edge), in % of the full image. Tables, chairs, wood grain, cloth, shadows and finger joints are NOT creases: every trace point must lie on palm skin inside palmBox.
Coordinates are x,y percentages of the FULL image as given (0,0 = top-left, 100,100 = bottom-right), never of the palm alone. First locate the palm, which hand it is (thumb side tells you) and its rotation.
Traces: for each of heart, head, life, fate that you can SEE, give 6-8 points placed exactly INSIDE the dark groove of the crease, in order from start to end. Life line curves around the thumb mount; heart line runs under the fingers across the top of the palm; head line runs across the middle; fate line runs vertically up the centre. Each point must lie on visible crease pixels, not on smooth skin beside it. confidence high = groove clearly visible and every point sits on it; medium = mostly visible; low = faint/guessed. depth = how dark and deep the groove looks. Omit a line entirely if you cannot see it.
Anchors: venus = centre of the thumb mount; fork = where head and life lines meet/start near the thumb-index gap; xun = mount under the index finger; li = mount under the ring finger. Omit any you cannot locate.
Status: clear = whole feature visible; partial = main body visible but faint/broken/partly hidden; unclear = only a trace; absent = not in frame or not present.
Never invent a line to fill a field. If unsure between two tags, omit the tag. Use ONLY these tags per feature:
${Object.entries(FEATURE_TAGS).map(([k, v]) => `${k}: ${v.join(", ")}`).join("\n")}
Meanings: heart=heart line (long; ends-index-middle = ends between index and middle finger; rises-to-index = low at palm edge rising toward index; fine-crossings = fine lines crossing its middle; many-branches).
head=head line (joined-life = starts joined with life line; medium/long length; gentle-slope downward; fades-at-end). life=life line (wide-arc around thumb; mid-crossings = messy crossings mid-way; ends-mid-base = ends at middle of palm base).
fate=vertical career line (starts-center = starts mid-palm; broken = discontinuous; stops-short = does not reach middle finger base; reaches-finger). health=line toward little finger (touches-heart).
shape: oblong/square, thick/thin, fine-lines (many fine lines), short-fingers (fingers shorter than palm) / long-fingers. center: hollow-center (raised edges, shallow centre).
color: ruddy (red overall), pale, yellowish, red-edges (thumb base/edge/base redder than centre). venus=thumb mount full. moon=outer lower mount full. kan=palm base reddish.
xun (under index finger), li (under ring finger), kun (under little finger): exactly one of fuller, even-full, flat, sunken — whenever status is clear or partial you MUST give one tag (pick the closest), never an empty list.
For heart, head, life and fate: when status is clear or partial, give every tag that fits (at least one if any applies); judge length and shape, do not leave tags empty out of caution.
thumb: thick-long, wide-angle (opens wide). pinky: splayed. fingers: smooth-knuckles/knotty-knuckles, round-tips/pointed-tips. print: whorl on middle fingertip only if visible. wrist: two-clear (two clear wrist creases).
HUMAN PALM CHECK (do this first): isPalm is true ONLY for a real photo of the INNER side of a human hand where you can see the palm skin, the finger bases and the thumb with its thumb mount. isPalm is false for: the back of a hand, animal paws, gloves, drawings, statues, screenshots or phone screens, documents, furniture, wood grain, fabric, leaves or any other texture with line patterns. A slightly tilted hand, closed fingers or busy background are fine if the palm skin itself is visible.
If the image is not a human palm, return {"isPalm": false, "features": {}}.`;

const REFINE = `You are checking palm crease coordinates on a photo. You receive draft traces and anchors (x,y as percentages of the full image).
For each line, look at the photo and move every point so it sits exactly inside the dark groove of that crease; keep 6-8 points in order. If a line is not really visible, set confidence "low". Fix anchors the same way.
Return ONE JSON object only: {"traces": {...same shape...}, "anchors": {...same shape...}}`;

async function ask(instructions: string, text: string, imageDataUrl: string): Promise<any> {
  const res = await generateResponse({
    model: "openai/gpt-6.1-sol",
    // Low reasoning: the checklist is observation, not deduction — cuts the scan from ~40s to ~9s.
    reasoning: { effort: "low" },
    instructions,
    input: [{ role: "user", content: [{ type: "input_text", text }, { type: "input_image", image_url: imageDataUrl, detail: "high" }] }],
  });
  let out = "";
  for (const item of res.output ?? []) if (item.type === "message") for (const c of item.content ?? []) if (c.type === "output_text") out += c.text;
  const json = out.slice(out.indexOf("{"), out.lastIndexOf("}") + 1);
  return JSON.parse(json || "{}");
}

type Box = [number, number, number, number];
const boxOf = (b: unknown): Box | null => Array.isArray(b) && b.length === 4 && b.every((n) => typeof n === "number" && n >= 0 && n <= 100) && b[2] > b[0] && b[3] > b[1] ? (b as Box) : null;
/** Drops any line whose points leave the palm surface (e.g. furniture edges) and any anchor outside it. */
function insidePalm(scan: PalmScan, raw: unknown): PalmScan {
  const box = boxOf(raw);
  if (!box) return scan;
  const pad = 3;
  const inside = ([x, y]: [number, number]) => x >= box[0] - pad && x <= box[2] + pad && y >= box[1] - pad && y <= box[3] + pad;
  const traces = Object.fromEntries(Object.entries(scan.traces ?? {}).filter(([, t]) => t && t.points.every(inside)));
  const anchors = Object.fromEntries(Object.entries(scan.anchors ?? {}).filter(([, p]) => p && inside(p)));
  return { ...scan, traces, anchors };
}

export async function scanPalm(imageDataUrl: string): Promise<PalmScan> {
  const draft = await ask(SYSTEM, "Record the observation JSON for this photo.", imageDataUrl);
  const scan = insidePalm(cleanScan(draft), draft.palmBox);
  // Code gate: never trust the vision verdict alone — a palm needs a palm box and two real main creases on palm skin.
  if (scan.isPalm && (!boxOf(draft.palmBox) || majorCreaseCount(scan.traces) < MIN_MAJOR_CREASES)) return { ...scan, isPalm: false };
    // Single pass for speed: the palm-box filter already drops off-palm lines.
  return scan;
}
