/**
 * Bát Cực Linh Số (8 magnetic energies). Pure: 4 digits → consecutive digit pairs → energy.
 * 0 hides the energy next to it, 5 amplifies it; both are skipped when pairing.
 */
export type Energy = "sinhkhi" | "thieny" | "diennien" | "phucvi" | "hoahai" | "lucsat" | "nguquy" | "tuyetmenh";
export type NumberKind = "phone" | "car" | "home";

const TABLE: Record<Energy, string[]> = {
  sinhkhi: ["14", "41", "67", "76", "39", "93", "28", "82"],
  thieny: ["13", "31", "68", "86", "49", "94", "27", "72"],
  diennien: ["19", "91", "78", "87", "34", "43", "26", "62"],
  phucvi: ["11", "22", "33", "44", "66", "77", "88", "99"],
  hoahai: ["17", "71", "89", "98", "46", "64", "23", "32"],
  lucsat: ["16", "61", "47", "74", "38", "83", "29", "92"],
  nguquy: ["18", "81", "79", "97", "36", "63", "24", "42"],
  tuyetmenh: ["12", "21", "69", "96", "48", "84", "37", "73"],
};
export const GOOD: Energy[] = ["sinhkhi", "thieny", "diennien", "phucvi"];
/** Plain meaning sent to the reading writer; never shown as jargon. */
export const MEANING: Record<Energy, string> = {
  sinhkhi: "growth, benefactors, new opportunities, career help",
  thieny: "direct cash flow, earnings, kind partner, health support",
  diennien: "leadership, responsibility, stamina, long-term stability",
  phucvi: "waiting, holding position, patience, slow steady build",
  hoahai: "arguments, careless words, small losses, gossip",
  lucsat: "emotional strain, romance trouble, moodiness, home friction",
  nguquy: "sudden change, volatility, sharp ideas, instability, deception risk",
  tuyetmenh: "high-risk drive, big wins and big losses, disputes, legal or contract risk",
};

export function energyOf(pair: string): Energy | null {
  for (const [e, list] of Object.entries(TABLE)) if (list.includes(pair)) return e as Energy;
  return null;
}

export interface PairResult { pair: string; energy: Energy; amplified: boolean; hidden: boolean }
export interface NumberAnalysis { digits: string; pairs: PairResult[]; good: number; bad: number; verdict: "favourable" | "mixed" | "challenging" | "neutral" }

export function analyse(digits: string): NumberAnalysis {
  if (!/^\d{4}$/.test(digits)) throw new Error("Enter exactly 4 digits.");
  const core: { d: string; amp: boolean; hid: boolean }[] = [];
  let amp = false, hid = false;
  for (const d of digits) {
    if (d === "5") { amp = true; continue; }
    if (d === "0") { hid = true; continue; }
    core.push({ d, amp, hid });
    amp = false; hid = false;
  }
  const pairs: PairResult[] = [];
  for (let i = 0; i + 1 < core.length; i++) {
    const a = core[i]!, b = core[i + 1]!;
    const energy = energyOf(a.d + b.d);
    if (energy) pairs.push({ pair: a.d + b.d, energy, amplified: b.amp || (i === 0 && a.amp), hidden: b.hid || (i === 0 && a.hid) });
  }
  const good = pairs.filter((p) => GOOD.includes(p.energy)).length;
  const bad = pairs.length - good;
  const verdict = !pairs.length ? "neutral" : bad === 0 ? "favourable" : good === 0 ? "challenging" : "mixed";
  return { digits, pairs, good, bad, verdict };
}
