/**
 * Chart-driven scent and shade recommendations.
 * Layer 1 (verified): facts read from the computed chart.
 * Layer 2 (traditional): Nạp Âm, Cục and the five-element cycles.
 * Layer 3 (Star Notes): our own correspondences from rules to catalogue attributes; never presented as proven effects.
 * Every score is reproducible from the tables below; no product is hard-coded.
 */
import type { Perfume } from "@/data/types";
import type { TuviChart } from "./types";
import { LIP_PRODUCTS, type LipProduct } from "@/lib/lips";
import { BUREAU_VI } from "./blocks";
import { SMELL_VI } from "@/lib/reading/fallback";
import { bureauLabel, ganZhiLabel, mutagenLabel, starLabel } from "./labels";
import { FINISH_FEEL, INTENT, linkText, reasoningText, revealText, type Consultation } from "./rec-consult";

type Lang = "en" | "vi";
export type Wx = "kim" | "moc" | "thuy" | "hoa" | "tho";
const HAN: Record<string, Wx> = { 金: "kim", 木: "moc", 水: "thuy", 火: "hoa", 土: "tho" };
export const WX_NAME: Record<Wx, { en: string; vi: string }> = {
  kim: { en: "Metal", vi: "Kim" }, moc: { en: "Wood", vi: "Mộc" }, thuy: { en: "Water", vi: "Thủy" }, hoa: { en: "Fire", vi: "Hỏa" }, tho: { en: "Earth", vi: "Thổ" },
};
/** Traditional generating cycle: each element produces the next. */
const GENERATES: Record<Wx, Wx> = { moc: "hoa", hoa: "tho", tho: "kim", kim: "thuy", thuy: "moc" };
/** Traditional controlling cycle. */
const CONTROLS: Record<Wx, Wx> = { moc: "tho", tho: "thuy", thuy: "hoa", hoa: "kim", kim: "moc" };
export const generatorOf = (e: Wx) => (Object.keys(GENERATES) as Wx[]).find((k) => GENERATES[k] === e)!;
export const controllerOf = (e: Wx) => (Object.keys(CONTROLS) as Wx[]).find((k) => CONTROLS[k] === e)!;

const STEMS = "甲乙丙丁戊己庚辛壬癸";
const BRANCHES = "子丑寅卯辰巳午未申酉戌亥";
const NAYIN = ["海中金", "炉中火", "大林木", "路旁土", "剑锋金", "山头火", "涧下水", "城头土", "白蜡金", "杨柳木", "泉中水", "屋上土", "霹雳火", "松柏木", "长流水", "砂中金", "山下火", "平地木", "壁上土", "金箔金", "覆灯火", "天河水", "大驿土", "钗钏金", "桑柘木", "大溪水", "沙中土", "天上火", "石榴木", "大海水"];
const NAYIN_VI = ["Hải Trung Kim", "Lư Trung Hỏa", "Đại Lâm Mộc", "Lộ Bàng Thổ", "Kiếm Phong Kim", "Sơn Đầu Hỏa", "Giản Hạ Thủy", "Thành Đầu Thổ", "Bạch Lạp Kim", "Dương Liễu Mộc", "Tuyền Trung Thủy", "Ốc Thượng Thổ", "Tích Lịch Hỏa", "Tùng Bách Mộc", "Trường Lưu Thủy", "Sa Trung Kim", "Sơn Hạ Hỏa", "Bình Địa Mộc", "Bích Thượng Thổ", "Kim Bạch Kim", "Phú Đăng Hỏa", "Thiên Hà Thủy", "Đại Trạch Thổ", "Thoa Xuyến Kim", "Tang Đố Mộc", "Đại Khê Thủy", "Sa Trung Thổ", "Thiên Thượng Hỏa", "Thạch Lựu Mộc", "Đại Hải Thủy"];
const STEM_VI = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
const BRANCH_VI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

const NAYIN_EN = ["Gold in the Sea", "Fire in the Furnace", "Great Forest Wood", "Roadside Earth", "Sword-edge Metal", "Mountain-top Fire", "Stream Water", "City-wall Earth", "White Wax Metal", "Willow Wood", "Spring Water", "Rooftop Earth", "Thunderbolt Fire", "Pine and Cypress Wood", "Long-flowing Water", "Sand Metal", "Fire below the Mountain", "Flatland Wood", "Wall Earth", "Gold Foil Metal", "Lamp Fire", "Heavenly River Water", "Great Post-road Earth", "Hairpin Metal", "Mulberry Wood", "Great Stream Water", "Sand Earth", "Heavenly Fire", "Pomegranate Wood", "Great Sea Water"];
export function napAm(yearPillar: string) {
  const s = STEMS.indexOf(yearPillar[0]), b = BRANCHES.indexOf(yearPillar[1]);
  if (s < 0 || b < 0) return null;
  let i = 0; while (i % 10 !== s || i % 12 !== b) i++;
  const k = i >> 1;
  return { pillarVi: `${STEM_VI[s]} ${BRANCH_VI[b]}`, pillarEn: ganZhiLabel(yearPillar, "en"), han: NAYIN[k], vi: NAYIN_VI[k], en: NAYIN_EN[k], element: HAN[NAYIN[k].slice(-1)] };
}

/** Star Notes correspondence: catalogue smell words to elements. Unlisted words are neutral. */
export const SMELL_WX: Record<string, Wx> = {
  "clean laundry": "kim", "cold air": "kim",
  garden: "moc", "cut grass": "moc",
  sea: "thuy", "wet pavement": "thuy",
  "orange peel": "hoa", "spicy kitchen": "hoa", smoke: "hoa",
  "warm bread": "tho", "old library": "tho", bitter: "tho", "warm blanket": "tho",
};
/** Star Notes classification of each shade into the traditional five colours (green Wood, red Fire, yellow-brown Earth, white Metal, dark Water), plus our own finish-to-element convention. */
export const LIP_WX: Record<string, { colour: Wx[]; finish: Wx | null }> = {
  "dior-rouge-999": { colour: ["hoa"], finish: "tho" }, "dior-rouge-720": { colour: ["tho", "hoa"], finish: null }, "dior-rouge-100": { colour: ["tho"], finish: "tho" },
  "dior-glow-001": { colour: ["hoa"], finish: "thuy" }, "dior-glow-004": { colour: ["hoa"], finish: "thuy" }, "dior-maximizer-001": { colour: ["hoa"], finish: "thuy" },
  "dior-oil-012": { colour: ["tho", "hoa"], finish: "thuy" }, "armani-power-400": { colour: ["hoa"], finish: null }, "armani-maestro-400": { colour: ["hoa", "tho"], finish: "tho" },
  "armani-maestro-405": { colour: ["hoa", "thuy"], finish: "tho" }, "ysl-rpc-01": { colour: ["hoa"], finish: null }, "ysl-slim-1966": { colour: ["hoa", "tho"], finish: "tho" },
  "ysl-slim-21": { colour: ["thuy", "hoa"], finish: "tho" }, "ysl-candy-glaze": { colour: ["hoa"], finish: "thuy" },
};

/** +2 target, +1 generator of target, −2 controller of target, 0 otherwise. Primary colour counts double. */
const weight = (e: Wx, target: Wx) => (e === target ? 2 : e === generatorOf(target) ? 1 : e === controllerOf(target) ? -2 : 0);
export function scorePerfume(p: Pick<Perfume, "smell_words">, target: Wx) {
  const tags = (p.smell_words ?? []).map((w) => ({ w, e: SMELL_WX[w] as Wx | undefined }));
  return { score: tags.reduce((n, t) => n + (t.e ? weight(t.e, target) : 0), 0), tags };
}
export function scoreLip(l: LipProduct, target: Wx) {
  const m = LIP_WX[l.id]; if (!m) return { score: 0, tags: [] as Wx[] };
  const score = m.colour.reduce((n, e, i) => n + weight(e, target) * (i === 0 ? 2 : 1), 0) + (m.finish ? weight(m.finish, target) : 0);
  return { score, tags: [...m.colour, ...(m.finish ? [m.finish] : [])] };
}

export interface ChartFacts {
  napAm: NonNullable<ReturnType<typeof napAm>>;
  bureau: { han: string; vi: string; element: Wx };
  relation: "same" | "menh-sinh-cuc" | "cuc-sinh-menh" | "menh-khac-cuc" | "cuc-khac-menh";
  lifeStars: { name: string; mutagen: string }[];
  /** One symbolic objective for both scent and shade, so the two cards never argue. */
  target: Wx;
}
export function chartFacts(chart: TuviChart): ChartFacts | null {
  const na = napAm(chart.pillars.split(" ")[0] ?? "");
  const be = HAN[chart.bureau[0]];
  if (!na || !be) return null;
  const m = na.element;
  const relation: ChartFacts["relation"] = m === be ? "same" : GENERATES[m] === be ? "menh-sinh-cuc" : GENERATES[be] === m ? "cuc-sinh-menh" : CONTROLS[m] === be ? "menh-khac-cuc" : "cuc-khac-menh";
  // Star Notes rule: under a controlling relation, aim at the bridging element (A produces X, X produces B); otherwise support Bản Mệnh.
  const target = relation === "menh-khac-cuc" ? GENERATES[m] : relation === "cuc-khac-menh" ? GENERATES[be] : m;
  const life = chart.palaces.find((p) => p.name === "命宫");
  const lifeStars = (life ? life.major : []).map((s) => ({ name: s.name, mutagen: s.mutagen }));
  return { napAm: na, bureau: { han: chart.bureau, vi: BUREAU_VI[chart.bureau] ?? chart.bureau, element: be }, relation, lifeStars, target };
}

export interface Ranked<T> { item: T; score: number; tied: boolean }
/** Sorted by score; equal scores stay equal (id order is display order only, never a tie-breaker in the explanation). */
function rank<T extends { id: string }>(items: T[], score: (x: T) => number): Ranked<T>[] {
  const r = items.map((item) => ({ item, score: score(item) })).sort((a, b) => b.score - a.score || a.item.id.localeCompare(b.item.id));
  return r.map((x) => ({ ...x, tied: r.filter((y) => y.score === x.score).length > 1 }));
}

const W = (e: Wx, l: Lang) => WX_NAME[e][l];
/** Traditional reading of the Bản Mệnh–Cục relation (five-element cycles), kept to what the relation itself says. */
const REL: Record<ChartFacts["relation"], { en: string; vi: string }> = {
  same: { en: "Year element and Bureau are the same element; traditionally read as a consistent structure with no inner clash.", vi: "Bản Mệnh và Cục cùng hành; theo truyền thống là thế đồng khí, không có xung khắc bên trong." },
  "menh-sinh-cuc": { en: "The year element produces the Bureau; traditionally read as a chart that spends its own energy to feed its structure.", vi: "Mệnh sinh Cục; theo truyền thống là thế mình bỏ sức nuôi Cục, dễ hao." },
  "cuc-sinh-menh": { en: "The Bureau produces the year element; traditionally read as a supportive structure that feeds the person.", vi: "Cục sinh Mệnh; theo truyền thống là thế được nâng đỡ, Cục nuôi Mệnh." },
  "menh-khac-cuc": { en: "The year element controls the Bureau; traditionally read as tension between the person and the chart's structure.", vi: "Mệnh khắc Cục; theo truyền thống là thế có giằng co giữa người và Cục." },
  "cuc-khac-menh": { en: "The Bureau controls the year element; traditionally read as the structure pressing on the person.", vi: "Cục khắc Mệnh; theo truyền thống là thế Cục đè lên Mệnh." },
};
function objective(f: ChartFacts, l: Lang) {
  const t = W(f.target, l), m = W(f.napAm.element, l), c = W(f.bureau.element, l);
  const bridged = f.relation === "menh-khac-cuc" || f.relation === "cuc-khac-menh";
  return l === "en"
    ? bridged ? `Star Notes objective: favour ${t}, which bridges ${m} and ${c} in the producing cycle.` : `Star Notes objective: keep your year element, ${t}, supported.`
    : bridged ? `Mục tiêu của Star Notes: ưu tiên hành ${t}, cầu nối giữa ${m} và ${c} trong vòng tương sinh.` : `Mục tiêu của Star Notes: giữ cho hành ${t} của Bản Mệnh được nâng đỡ.`;
}
/** Explains each attribute's contribution under the published weights. */
function contribution(e: Wx | null | undefined, target: Wx, l: Lang) {
  if (!e) return l === "en" ? "neutral 0" : "trung tính 0";
  const w = weight(e, target), n = W(e, l), t = W(target, l);
  if (w === 2) return `${n} +2`;
  if (w === 1) return l === "en" ? `${n} produces ${t} +1` : `${n} sinh ${t} +1`;
  if (w === -2) return l === "en" ? `${n} controls ${t} −2` : `${n} khắc ${t} −2`;
  return `${n} 0`;
}
function limitation(direct: boolean, score: number, target: Wx, l: Lang) {
  const t = W(target, l), g = W(generatorOf(target), l);
  if (score <= 0) return l === "en" ? ` No product in the catalogue supports ${t} under these rules; treat this as the least conflicting option, not a match.` : ` Danh mục chưa có món nào hợp ${t} theo quy tắc này; đây chỉ là lựa chọn ít xung nhất.`;
  if (!direct) return l === "en" ? ` Nothing in the catalogue carries ${t} itself; this scores through ${g}, which produces ${t}.` : ` Danh mục chưa có món mang hành ${t}; món này được điểm nhờ ${g} sinh ${t}.`;
  return "";
}

export interface Recommendation {
  kind: "perfume" | "lip";
  id: string;
  name: string;
  score: number;
  tied: boolean;
  /** Every product sharing the top score, shown as equals. */
  ties: { id: string; name: string }[];
  evidence: string; // verified chart data
  tradition: string; // traditional rule
  objective: string; // Star Notes symbolic objective
  correspondence: string; // Star Notes product attributes, labelled
  ritual: string;
  alternatives: { name: string; score: number; why: string }[];
  method: string;
  /** Customer-facing consultation; no scores or formulas. */
  consult: Consultation;
}

function evidence(f: ChartFacts, l: Lang) {
  const stars = f.lifeStars.map((s) => `${starLabel(s.name, l)}${s.mutagen ? ` ${mutagenLabel(s.mutagen, l)}` : ""}`).join(", ");
  return l === "en"
    ? `Year pillar ${f.napAm.pillarEn}: Na Yin ${f.napAm.en} (${W(f.napAm.element, l)}). ${bureauLabel(f.bureau.han, l)} (${W(f.bureau.element, l)}).${stars ? ` Life palace: ${stars} (used in the reading, not in the score).` : ""}`
    : `Năm ${f.napAm.pillarVi}: Bản Mệnh ${f.napAm.vi} (${W(f.napAm.element, l)}). ${f.bureau.vi} (${W(f.bureau.element, l)}).${stars ? ` Cung Mệnh: ${stars} (dùng cho bài luận, không tính điểm).` : ""}`;
}
const alsoClose = (names: string[], l: Lang) => names.length ? [l === "en" ? `Also close for your chart: ${names.join(", ")}.` : `Cũng khá hợp với lá số của bạn: ${names.join(", ")}.`] : [];
const smellWord = (w: string, l: Lang) => (l === "vi" ? SMELL_VI[w] ?? w : w);
const tieNote = (r: Ranked<unknown>, top: number, l: Lang) => (r.score === top ? (l === "en" ? ", an equal score" : ", ngang điểm") : "");

export function recommendPerfume(chart: TuviChart, perfumes: Perfume[], lang: Lang, ritual: string): Recommendation | null {
  const f = chartFacts(chart); if (!f) return null;
  const pool = perfumes.filter((p) => !p.sold_out && (p.smell_words?.length ?? 0) > 0);
  const ranked = rank(pool, (p) => scorePerfume(p, f.target).score);
  const top = ranked[0]; if (!top) return null;
  const name = (p: Perfume) => (lang === "vi" && p.name_vi ? p.name_vi : p.name);
  const tagLine = (p: Perfume) => scorePerfume(p, f.target).tags.map((t) => `${smellWord(t.w, lang)} (${contribution(t.e, f.target, lang)})`).join("; ");
  const ties = ranked.filter((r) => r.score === top.score);
  const direct = scorePerfume(top.item, f.target).tags.some((t) => t.e === f.target);
  const alternatives = ranked.filter((r) => r.score < top.score).slice(0, 2).map((r) => ({ name: name(r.item), score: r.score,
    why: lang === "vi" ? `${tagLine(r.item)}. Tổng ${r.score} so với ${top.score}.` : `${tagLine(r.item)}. Total ${r.score} vs ${top.score}.` }));
  const tgt = W(f.target, lang);
  const tg = scorePerfume(top.item, f.target).tags;
  const role = (k: number) => tg.filter((t) => t.e && weight(t.e, f.target) === k).map((t) => smellWord(t.w, lang));
  const notes = (ws: string[]) => ws.length ? [lang === "en" ? `${ws.join(" and ")} ${ws.length > 1 ? "notes" : "note"}` : `hương ${ws.join(" và ")}`] : [];
  const consult: Consultation = {
    descriptors: (top.item.smell_words ?? []).slice(0, 3).map((w) => smellWord(w, lang)),
    reveals: revealText(f, lang),
    why: linkText(name(top.item), notes(role(2)), notes(role(1)), notes(role(-2)), f, lang, { en: "fragrance", vi: "mùi hương" }),
    ritual: lang === "en" ? `${ritual} Let it be a small reminder of ${INTENT[f.target].en}.` : `${ritual} Để mùi hương nhắc bạn về ${INTENT[f.target].vi}.`,
    reasoning: [...reasoningText(f, lang, "perfume"), ...alsoClose(alternatives.map((a) => a.name), lang)],
  };
  return {
    consult,
    kind: "perfume", id: top.item.id, name: name(top.item), score: top.score, tied: ties.length > 1,
    ties: ties.map((r) => ({ id: r.item.id, name: name(r.item) })), alternatives,
    evidence: evidence(f, lang),
    tradition: REL[f.relation][lang],
    objective: objective(f, lang),
    correspondence: (lang === "vi"
      ? `Cách ghép mùi với hành của Star Notes: ${tagLine(top.item)}. Tổng ${top.score}.`
      : `Star Notes scent-to-element pairing: ${tagLine(top.item)}. Total ${top.score}.`) + limitation(direct, top.score, f.target, lang),
    ritual,
    method: lang === "vi" ? `Mỗi mùi: +2 nếu là ${tgt}, +1 nếu là hành sinh ra ${tgt} (${W(generatorOf(f.target), lang)}), −2 nếu là hành khắc ${tgt} (${W(controllerOf(f.target), lang)}), còn lại 0. Đây là quy ước biểu tượng, không thay đổi vận mệnh.` : `Each smell: +2 if ${tgt}, +1 if it produces ${tgt} (${W(generatorOf(f.target), lang)}), −2 if it controls ${tgt} (${W(controllerOf(f.target), lang)}), otherwise 0. A symbolic convention, not a way to change fate.`,
  };
}

const FINISH_VI: Record<string, string> = { velvet: "lì mịn", satin: "satin", matte: "lì", shine: "bóng", glow: "dưỡng ánh" };
export function recommendLip(chart: TuviChart, lang: Lang, lips: LipProduct[] = LIP_PRODUCTS): Recommendation | null {
  const f = chartFacts(chart); if (!f) return null;
  const ranked = rank(lips, (l) => scoreLip(l, f.target).score);
  const top = ranked[0]; if (!top) return null;
  const name = (l: LipProduct) => `${l.brand} ${l.line} ${l.shade}`;
  const tags = (l: LipProduct) => {
    const m = LIP_WX[l.id]; if (!m) return l.colour[lang];
    const colour = m.colour.map((e, i) => `${contribution(e, f.target, lang)}${i === 0 ? " ×2" : ""}`).join(" / ");
    const fin = lang === "vi" ? FINISH_VI[l.finish] ?? l.finish : l.finish;
    return `${l.colour[lang]} (${colour}); ${fin} (${contribution(m.finish, f.target, lang)})`;
  };
  const ties = ranked.filter((r) => r.score === top.score);
  const tm = LIP_WX[top.item.id];
  const direct = !!tm && (tm.colour.includes(f.target) || tm.finish === f.target);
  const alternatives = ranked.filter((r) => r.score < top.score).slice(0, 2).map((r) => ({ name: name(r.item), score: r.score,
    why: lang === "vi" ? `${tags(r.item)}. Tổng ${r.score} so với ${top.score}.` : `${tags(r.item)}. Total ${r.score} vs ${top.score}.` }));
  const tgt = W(f.target, lang);
  const lp = top.item, fin = FINISH_FEEL[lp.finish];
  const colourRole = (k: number) => (tm?.colour ?? []).some((e) => weight(e, f.target) === k);
  const finRole = (k: number) => !!tm?.finish && weight(tm.finish, f.target) === k;
  const colourWord = lang === "en" ? `${lp.colour.en.replace(/^an? /, "")} colour` : `sắc ${lp.colour.vi}`;
  const finWord = fin ? fin.label[lang] : lp.finish;
  const pick = (k: number) => [...(colourRole(k) ? [colourWord] : []), ...(finRole(k) ? [finWord] : [])];
  const consult: Consultation = {
    descriptors: [lang === "en" ? lp.colour.en.replace(/^an? /, "") : lp.colour.vi, fin ? fin.label[lang] : lp.finish, fin && !lp.colour[lang].includes(fin.feel[lang]) ? fin.feel[lang] : ""].filter(Boolean),
    reveals: revealText(f, lang),
    why: `${linkText(lang === "vi" ? "Thỏi son này" : name(lp), pick(2), pick(1), pick(-2), f, lang, { en: "lip colour", vi: "màu son" }, lang === "vi" ? "thỏi son này" : name(lp), "plain")}${fin ? ` ${fin[lang]}` : ""}`,
    ritual: lang === "en" ? `Apply a light layer before a meeting or conversation that calls for ${INTENT[f.target].en}. It is a way to express yourself, not a way to change how others act.` : `Thoa một lớp mỏng trước buổi gặp hay cuộc trò chuyện cần ${INTENT[f.target].vi}. Đây là cách thể hiện bản thân, không phải cách thay đổi người khác.`,
    reasoning: [...reasoningText(f, lang, "lip"), ...alsoClose(alternatives.map((a) => a.name), lang)],
  };
  return {
    consult,
    kind: "lip", id: top.item.id, name: name(top.item), score: top.score, tied: ties.length > 1,
    ties: ties.map((r) => ({ id: r.item.id, name: name(r.item) })), alternatives,
    evidence: evidence(f, lang),
    tradition: REL[f.relation][lang],
    objective: objective(f, lang),
    correspondence: (lang === "vi"
      ? `Cách xếp màu và chất son của Star Notes: ${tags(top.item)}. Tổng ${top.score}.`
      : `Star Notes colour and finish classification: ${tags(top.item)}. Total ${top.score}.`) + limitation(direct, top.score, f.target, lang),
    ritual: lang === "vi" ? "Tô một lớp mỏng trước việc cần nói rõ ràng hôm nay." : "Wear one thin layer before the conversation you need to be clear in today.",
    method: lang === "vi" ? `Màu xếp theo năm màu truyền thống (xanh Mộc, đỏ Hỏa, vàng nâu Thổ, trắng Kim, sẫm Thủy); chất son theo quy ước riêng của Star Notes. Màu chính ×2, màu phụ ×1, chất son ×1; mỗi phần +2 nếu là ${tgt}, +1 nếu sinh ra ${tgt}, −2 nếu khắc ${tgt}. Đây là gợi ý thẩm mỹ mang tính biểu tượng.` : `Shades follow the traditional five colours (green Wood, red Fire, yellow-brown Earth, white Metal, dark Water); finishes follow Star Notes' own convention. Main colour ×2, secondary ×1, finish ×1; each +2 if ${tgt}, +1 if it produces ${tgt}, −2 if it controls ${tgt}. A symbolic styling choice.`,
  };
}
