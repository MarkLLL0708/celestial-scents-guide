import { cleanAnchors, cleanTraces, type Anchors, type Traces } from "./traces";
/** Deterministic palm reading: same scan + same date → same report. No AI here; pure and shared by server and screens. */
import { MONTH_TERMS } from "./calendar";
import { ELEMENT_NAMES, ELEMENT_WEIGHTS, FEATURE_IDS, FEATURE_NAMES, FEATURE_TAGS, FOCUS_NAMES, MONTH_KINDS, MONTH_LATE, RULES, SLIPS, STAGES, type Element, type FeatureId, type FocusKey, type Index, type MonthKind, type Rule, type Status } from "./rules";

export type Lang = "vi" | "en";
export interface PalmFeature { status: Status; tags: string[] }
export interface PalmScan { isPalm: boolean; hand?: "left" | "right" | "unknown"; features: Partial<Record<FeatureId, PalmFeature>>; traces?: Traces; anchors?: Anchors }

export const WEIGHT: Record<Status, number> = { clear: 1, partial: 0.7, unclear: 0.3, absent: 0 };
export const INDEXES: Index[] = ["career", "wealth", "love", "romance", "health"];
export const INDEX_NAMES: Record<Index | "overall", { vi: string; en: string }> = {
  career: { vi: "Sự Nghiệp", en: "Career" }, wealth: { vi: "Tài Bạch", en: "Wealth" }, love: { vi: "Phu Thê", en: "Love" },
  romance: { vi: "Đào Hoa", en: "Romance" }, health: { vi: "Sức Khỏe", en: "Health" }, overall: { vi: "Tổng Quan", en: "Overall" },
};
export type Grade = "good" | "even" | "caution";
export const GRADE_NAMES: Record<Grade, { vi: string; en: string }> = { good: { vi: "Cát", en: "Auspicious" }, even: { vi: "Bình", en: "Stable" }, caution: { vi: "Thận", en: "Caution" } };

/** Each score starts at 60, adds rule points × visibility weight, clamps to 45–95. ≥80 good, 60–79 even, <60 caution. */
export const gradeOf = (score: number): Grade => (score >= 80 ? "good" : score >= 60 ? "even" : "caution");
const clamp = (n: number) => Math.max(45, Math.min(95, Math.round(n)));

/** Keeps only known features and tags so a scanner can never inject unknown values. */
export function cleanScan(raw: unknown): PalmScan {
  const o = (raw ?? {}) as { isPalm?: unknown; hand?: unknown; traces?: unknown; anchors?: unknown; features?: Record<string, { status?: unknown; tags?: unknown }> };
  const features: PalmScan["features"] = {};
  for (const id of FEATURE_IDS) {
    const f = o.features?.[id];
    const status = (["clear", "partial", "unclear", "absent"] as const).find((s) => s === f?.status) ?? "absent";
    const allowed = FEATURE_TAGS[id] as readonly string[];
    const tags = Array.isArray(f?.tags) ? [...new Set(f!.tags.filter((t): t is string => typeof t === "string" && allowed.includes(t)))].sort() : [];
    features[id] = { status, tags };
  }
  const hand = o.hand === "left" || o.hand === "right" ? o.hand : "unknown";
  return { isPalm: o.isPalm === true, hand, features, traces: cleanTraces(o.traces), anchors: cleanAnchors(o.anchors) };
}

export interface Hit { rule: Rule; weight: number }
export function matchRules(scan: PalmScan): Hit[] {
  const out: Hit[] = [];
  for (const rule of RULES) {
    const f = scan.features[rule.feature];
    if (!f || !(f.status === "clear" || (f.status === "partial" && !rule.clearOnly))) continue;
    if (rule.tags.every((t) => f.tags.includes(t))) out.push({ rule, weight: WEIGHT[f.status] });
  }
  return out;
}

export function elements(scan: PalmScan) {
  const pts: Record<Element, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  for (const w of ELEMENT_WEIGHTS) {
    const f = scan.features[w.feature];
    if (f && WEIGHT[f.status] >= 0.7 && f.tags.includes(w.tag)) for (const [el, n] of Object.entries(w.el)) pts[el as Element] += n!;
  }
  // Tie-break by this hand's deepest crease, so tied hands do not all collapse into Earth.
  const LINE_EL: Record<string, Element> = { heart: "fire", head: "water", life: "earth", fate: "metal" };
  const DEPTH_N: Record<string, number> = { deep: 3, medium: 2, faint: 1 };
  const CONF_N: Record<string, number> = { high: 3, medium: 2, low: 1 };
  const lead = Object.entries(scan.traces ?? {}).filter(([k, t]) => t && LINE_EL[k]).sort(([ka, a], [kb, b]) => (DEPTH_N[b!.depth ?? ""] ?? 0) * 3 + (CONF_N[b!.confidence] ?? 0) - ((DEPTH_N[a!.depth ?? ""] ?? 0) * 3 + (CONF_N[a!.confidence] ?? 0)) || ka.localeCompare(kb))[0]?.[0];
  if (scan.features.shape?.tags.includes("oblong")) pts.wood += 0.5;
  if (scan.features.shape?.tags.includes("long-fingers")) pts.wood += 0.25;
  if (lead) pts[LINE_EL[lead]!] += 0.5;
  const order: Element[] = ["earth", "fire", "metal", "wood", "water"];
  const ranked = [...order].sort((a, b) => pts[b] - pts[a] || order.indexOf(a) - order.indexOf(b));
  return { main: ranked[0]!, second: ranked[1]!, points: pts };
}

export function scores(hits: Hit[]) {
  const s: Record<Index, number> = { career: 60, wealth: 60, love: 60, romance: 60, health: 60 };
  for (const h of hits) for (const [k, v] of Object.entries(h.rule.scores)) s[k as Index] += v! * h.weight;
  const list = INDEXES.map((k) => ({ key: k as Index | "overall", score: clamp(s[k]) }));
  list.push({ key: "overall", score: Math.round(list.reduce((a, x) => a + x.score, 0) / list.length) });
  return list.map((x) => ({ ...x, grade: gradeOf(x.score) }));
}

/** Supporting element of the hand adds a second, hand-specific clause so hands with the same rules still read differently. */
const SECOND_NOTE: Record<Element, Record<"wealth" | "love" | "health", { vi: string; en: string }>> = {
  wood: { wealth: { vi: "Mộc phụ: tiền lớn đến từ việc học thêm một nghề.", en: "Wood support: big money comes from learning one more skill." }, love: { vi: "Mộc phụ: cần người cùng lớn lên, không phải người giữ chân.", en: "Wood support: you need someone who grows with you, not one who holds you back." }, health: { vi: "Mộc phụ: gan và mắt là chỗ yếu khi căng thẳng.", en: "Wood support: liver and eyes weaken first under stress." } },
  fire: { wealth: { vi: "Hỏa phụ: tiền đến nhanh khi bạn dám đứng ra nói.", en: "Fire support: money comes fast when you speak up first." }, love: { vi: "Hỏa phụ: yêu nóng, giận nhanh — học cách hạ giọng.", en: "Fire support: you love hot and anger fast — learn to lower your voice." }, health: { vi: "Hỏa phụ: tim, huyết áp và giấc ngủ cần giữ.", en: "Fire support: guard heart, blood pressure and sleep." } },
  earth: { wealth: { vi: "Thổ phụ: tài sản cố định giữ tiền tốt hơn tiền mặt.", en: "Earth support: property holds your money better than cash." }, love: { vi: "Thổ phụ: chung thủy nhưng ít nói lời ngọt — hãy nói ra.", en: "Earth support: loyal but short on sweet words — say them." }, health: { vi: "Thổ phụ: dạ dày phản ánh tâm trạng, ăn đúng giờ.", en: "Earth support: your stomach mirrors your mood — eat on time." } },
  metal: { wealth: { vi: "Kim phụ: kỷ luật sổ sách là thứ làm bạn giàu.", en: "Metal support: disciplined accounts are what make you rich." }, love: { vi: "Kim phụ: tiêu chuẩn cao — đừng chấm điểm người thương.", en: "Metal support: high standards — stop grading the one you love." }, health: { vi: "Kim phụ: phổi, da và hơi thở là chỗ cần giữ.", en: "Metal support: lungs, skin and breathing need care." } },
  water: { wealth: { vi: "Thủy phụ: tiền chảy theo quan hệ — giữ mối, giữ tài.", en: "Water support: money flows through contacts — keep the ties, keep the wealth." }, love: { vi: "Thủy phụ: tinh tế, đọc được lòng người, nhưng dễ nghĩ quá.", en: "Water support: perceptive and intuitive, but prone to overthinking." }, health: { vi: "Thủy phụ: thận, lưng và giữ ấm cơ thể là gốc.", en: "Water support: kidneys, lower back and staying warm are the root." } },
};

const DEFAULT_LINE: Record<"wealth" | "love" | "health", { vi: string; en: string }> = {
  wealth: { vi: "Tài vận bình ổn, tiền đến từ sức mình, giữ kỷ luật chi tiêu là đủ.", en: "Steady money that comes from your own work — spending discipline is enough." },
  love: { vi: "Tình cảm bình lặng, duyên đến theo nhịp tự nhiên, không cần cưỡng cầu.", en: "Love moves at a natural pace — no need to force it." },
  health: { vi: "Sức khỏe nền ổn, giữ giờ ngủ và ăn đúng bữa là giữ được vận.", en: "A sound base — regular sleep and meals keep your luck." },
};

/** Free tier: fortune slip, element, six gauges and three one-line verdicts. */
export function freeReading(scan: PalmScan, lang: Lang) {
  const hits = matchRules(scan);
  const el = elements(scan);
  const slip = SLIPS[`${el.main}-${el.second}`] ?? { vi: `${ELEMENT_NAMES[el.main].vi} ${ELEMENT_NAMES[el.second].vi} tương tham`, en: `${ELEMENT_NAMES[el.main].en} with ${ELEMENT_NAMES[el.second].en}` };
  const pick = (themes: Array<Index | "overall">, key: "wealth" | "love" | "health") => {
    const best = hits.filter((h) => themes.includes(h.rule.theme)).sort((a, b) => Math.abs(sum(b)) - Math.abs(sum(a)) || a.rule.id.localeCompare(b.rule.id))[0];
    return `${best ? best.rule.short[lang] : DEFAULT_LINE[key][lang]}. ${SECOND_NOTE[el.second][key][lang]}`;
  };
  const legible = FEATURE_IDS.filter((id) => WEIGHT[scan.features[id]?.status ?? "absent"] >= 0.7).length;
  return {
    slip: slip[lang],
    element: { main: ELEMENT_NAMES[el.main][lang], second: ELEMENT_NAMES[el.second][lang], nature: ELEMENT_NAMES[el.main].nature[lang], key: el.main },
    scores: scores(hits).map((s) => ({ ...s, label: INDEX_NAMES[s.key][lang], gradeLabel: GRADE_NAMES[s.grade][lang] })),
    verdicts: [
      { key: "wealth", label: lang === "vi" ? "Tài vận" : "Wealth", text: pick(["wealth"], "wealth") },
      { key: "love", label: lang === "vi" ? "Tình duyên" : "Love", text: pick(["love", "romance"], "love") },
      { key: "health", label: lang === "vi" ? "Sức khỏe" : "Health", text: pick(["health"], "health") },
    ],
    matched: hits.length,
    legible,
  };
}
const sum = (h: Hit) => Object.values(h.rule.scores).reduce((a, b) => a + Math.abs(b ?? 0), 0);

const GEN: Record<Element, Element> = { wood: "fire", fire: "earth", earth: "metal", metal: "water", water: "wood" };
const CTRL: Record<Element, Element> = { wood: "earth", earth: "water", water: "fire", fire: "metal", metal: "wood" };
const EL_CODE: Record<string, Element> = { w: "wood", f: "fire", e: "earth", m: "metal", a: "water" };
export function relation(hand: Element, month: Element): MonthKind {
  if (hand === month) return "leak";
  if (GEN[hand] === month) return "expression";
  if (CTRL[hand] === month) return "wealth";
  if (GEN[month] === hand) return "mentor";
  return "pressure";
}
/** Solar month containing the date (a month starts on its 节 day), then the next `count` months. */
export function solarMonths(today: Date, count = 6) {
  const ym = `${today.getUTCFullYear()}-${String(today.getUTCMonth() + 1).padStart(2, "0")}`;
  let i = MONTH_TERMS.findIndex((m) => m.startsWith(ym));
  if (i < 0) return [];
  if (today.getUTCDate() < Number(MONTH_TERMS[i]!.split(":")[1])) i = Math.max(0, i - 1);
  return MONTH_TERMS.slice(i, i + count).map((m) => { const [month, day, e] = m.split(":"); return { month: month!, startDay: Number(day), element: EL_CODE[e!]! }; });
}

/** Paid tier: six-month timing, three life periods, line-by-line deductions and focus points. */
export function fullReading(scan: PalmScan, lang: Lang, today: Date) {
  const hits = matchRules(scan);
  const el = elements(scan);
  const months = solarMonths(today).map((m, i, all) => {
    const kind = relation(el.main, m.element);
    // The second month of a season shares the element: use its own wording so cards never repeat.
    const k = i > 0 && all[i - 1]!.element === m.element ? { ...MONTH_KINDS[kind], ...MONTH_LATE[kind] } : MONTH_KINDS[kind];
    const [y, mo] = m.month.split("-");
    return { month: m.month, label: lang === "vi" ? `Tháng ${Number(mo)}/${y}` : `${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][Number(mo) - 1]} ${y}`, from: `${m.startDay}/${Number(mo)}`, kind, grade: k.grade, title: lang === "vi" ? k.vi : k.en, text: lang === "vi" ? k.textVi : k.textEn, good: lang === "vi" ? k.doVi : k.doEn, avoid: lang === "vi" ? k.avoidVi : k.avoidEn, element: ELEMENT_NAMES[m.element][lang] };
  });
  const stages = STAGES.map((s) => {
    const f = scan.features[s.feature];
    const tag = f && WEIGHT[f.status] >= 0.7 ? f.tags[0] : undefined;
    return { span: s.span, title: lang === "vi" ? s.vi : s.en, text: tag && s.text[tag] ? s.text[tag][lang] : (lang === "vi" ? "Cung này chưa hiện rõ trong ảnh — chụp lại sáng hơn để luận đoạn đời này." : "This palace is not clear in the photo — retake in better light to read this period.") };
  });
  const lines = FEATURE_IDS.map((id) => {
    const f = scan.features[id]!;
    const own = hits.filter((h) => h.rule.feature === id);
    return { id, name: FEATURE_NAMES[id][lang], status: f.status, items: own.map((h) => ({ id: h.rule.id, short: h.rule.short[lang], text: h.rule.text[lang] })) };
  }).filter((l) => l.items.length || l.status === "unclear" || l.status === "absent");
  const focus = new Map<FocusKey, number>();
  for (const h of hits) if (h.rule.focus) focus.set(h.rule.focus.key, (focus.get(h.rule.focus.key) ?? 0) + h.rule.focus.weight * h.weight);
  const topFocus = [...focus.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 3).map(([k]) => FOCUS_NAMES[k][lang]);
  return { months, stages, lines, focus: topFocus };
}
