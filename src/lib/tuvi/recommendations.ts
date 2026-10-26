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
import { BUREAU_VI, MUTAGEN_VI, STAR_VI } from "./blocks";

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
const generatorOf = (e: Wx) => (Object.keys(GENERATES) as Wx[]).find((k) => GENERATES[k] === e)!;
const controllerOf = (e: Wx) => (Object.keys(CONTROLS) as Wx[]).find((k) => CONTROLS[k] === e)!;

const STEMS = "甲乙丙丁戊己庚辛壬癸";
const BRANCHES = "子丑寅卯辰巳午未申酉戌亥";
const NAYIN = ["海中金", "炉中火", "大林木", "路旁土", "剑锋金", "山头火", "涧下水", "城头土", "白蜡金", "杨柳木", "泉中水", "屋上土", "霹雳火", "松柏木", "长流水", "砂中金", "山下火", "平地木", "壁上土", "金箔金", "覆灯火", "天河水", "大驿土", "钗钏金", "桑柘木", "大溪水", "沙中土", "天上火", "石榴木", "大海水"];
const NAYIN_VI = ["Hải Trung Kim", "Lư Trung Hỏa", "Đại Lâm Mộc", "Lộ Bàng Thổ", "Kiếm Phong Kim", "Sơn Đầu Hỏa", "Giản Hạ Thủy", "Thành Đầu Thổ", "Bạch Lạp Kim", "Dương Liễu Mộc", "Tuyền Trung Thủy", "Ốc Thượng Thổ", "Tích Lịch Hỏa", "Tùng Bách Mộc", "Trường Lưu Thủy", "Sa Trung Kim", "Sơn Hạ Hỏa", "Bình Địa Mộc", "Bích Thượng Thổ", "Kim Bạch Kim", "Phú Đăng Hỏa", "Thiên Hà Thủy", "Đại Trạch Thổ", "Thoa Xuyến Kim", "Tang Đố Mộc", "Đại Khê Thủy", "Sa Trung Thổ", "Thiên Thượng Hỏa", "Thạch Lựu Mộc", "Đại Hải Thủy"];
const STEM_VI = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
const BRANCH_VI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

export function napAm(yearPillar: string) {
  const s = STEMS.indexOf(yearPillar[0]), b = BRANCHES.indexOf(yearPillar[1]);
  if (s < 0 || b < 0) return null;
  let i = 0; while (i % 10 !== s || i % 12 !== b) i++;
  const k = i >> 1;
  return { pillarVi: `${STEM_VI[s]} ${BRANCH_VI[b]}`, han: NAYIN[k], vi: NAYIN_VI[k], element: HAN[NAYIN[k].slice(-1)] };
}

/** Star Notes correspondence: catalogue smell words to elements. Unlisted words are neutral. */
export const SMELL_WX: Record<string, Wx> = {
  "clean laundry": "kim", "cold air": "kim",
  garden: "moc", "cut grass": "moc",
  sea: "thuy", "wet pavement": "thuy",
  "orange peel": "hoa", "spicy kitchen": "hoa", smoke: "hoa",
  "warm bread": "tho", "old library": "tho", bitter: "tho", "warm blanket": "tho",
};
/** Star Notes correspondence: traditional colour families (red/pink Fire, brown/nude Earth, deep berry Water) and finishes. */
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
  lifeStars: string[]; // Hán-Việt, with transformations
  perfumeTarget: Wx;
  lipTarget: Wx;
}
export function chartFacts(chart: TuviChart): ChartFacts | null {
  const na = napAm(chart.pillars.split(" ")[0] ?? "");
  const be = HAN[chart.bureau[0]];
  if (!na || !be) return null;
  const m = na.element;
  const relation: ChartFacts["relation"] = m === be ? "same" : GENERATES[m] === be ? "menh-sinh-cuc" : GENERATES[be] === m ? "cuc-sinh-menh" : CONTROLS[m] === be ? "menh-khac-cuc" : "cuc-khac-menh";
  // Star Notes rule: under a controlling relation, aim scent at the bridging element (A produces X, X produces B); otherwise at Bản Mệnh.
  const perfumeTarget = relation === "menh-khac-cuc" ? GENERATES[m] : relation === "cuc-khac-menh" ? GENERATES[be] : m;
  const life = chart.palaces.find((p) => p.name === "命宫");
  const lifeStars = (life ? [...life.major, ...life.minor] : []).filter((s) => STAR_VI[s.name]).slice(0, 4)
    .map((s) => STAR_VI[s.name] + (s.mutagen ? ` ${MUTAGEN_VI[s.mutagen] ?? ""}`.trimEnd() : ""));
  return { napAm: na, bureau: { han: chart.bureau, vi: BUREAU_VI[chart.bureau] ?? chart.bureau, element: be }, relation, lifeStars, perfumeTarget, lipTarget: m };
}

export interface Ranked<T> { item: T; score: number; tied: boolean }
function rank<T extends { id: string }>(items: T[], score: (x: T) => number): Ranked<T>[] {
  const r = items.map((item) => ({ item, score: score(item) })).sort((a, b) => b.score - a.score || a.item.id.localeCompare(b.item.id));
  return r.map((x) => ({ ...x, tied: r.filter((y) => y.score === x.score).length > 1 }));
}

const W = (e: Wx, l: Lang) => WX_NAME[e][l];
const REL: Record<ChartFacts["relation"], { en: string; vi: string }> = {
  same: { en: "same element as the Cục", vi: "cùng hành với Cục" },
  "menh-sinh-cuc": { en: "Mệnh produces Cục", vi: "Mệnh sinh Cục" },
  "cuc-sinh-menh": { en: "Cục produces Mệnh", vi: "Cục sinh Mệnh" },
  "menh-khac-cuc": { en: "Mệnh controls Cục", vi: "Mệnh khắc Cục" },
  "cuc-khac-menh": { en: "Cục controls Mệnh", vi: "Cục khắc Mệnh" },
};

export interface Recommendation {
  kind: "perfume" | "lip";
  id: string;
  name: string;
  score: number;
  tied: boolean;
  evidence: string; // verified chart data
  tradition: string; // traditional rule
  correspondence: string; // Star Notes rule, labelled
  ritual: string;
  alternatives: { name: string; score: number; why: string }[];
  method: string;
}

export function recommendPerfume(chart: TuviChart, perfumes: Perfume[], lang: Lang, ritual: string): Recommendation | null {
  const f = chartFacts(chart); if (!f) return null;
  const pool = perfumes.filter((p) => !p.sold_out && (p.smell_words?.length ?? 0) > 0);
  const ranked = rank(pool, (p) => scorePerfume(p, f.perfumeTarget).score);
  const top = ranked[0]; if (!top) return null;
  const name = (p: Perfume) => (lang === "vi" && p.name_vi ? p.name_vi : p.name);
  const tagLine = (p: Perfume) => scorePerfume(p, f.perfumeTarget).tags.map((t) => `${t.w} (${t.e ? W(t.e, lang) : lang === "vi" ? "trung tính" : "neutral"})`).join(", ");
  const tgt = W(f.perfumeTarget, lang), m = W(f.napAm.element, lang), c = W(f.bureau.element, lang);
  const bridged = f.relation === "menh-khac-cuc" || f.relation === "cuc-khac-menh";
  const alternatives = ranked.slice(1, 3).map((r) => ({ name: name(r.item), score: r.score,
    why: lang === "vi" ? `${tagLine(r.item)}. Điểm ${r.score} so với ${top.score}${r.score === top.score ? ", ngang điểm; xếp sau theo mã sản phẩm" : ""}.` : `${tagLine(r.item)}. Score ${r.score} vs ${top.score}${r.score === top.score ? ", a true tie; ordered by product code" : ""}.` }));
  return {
    kind: "perfume", id: top.item.id, name: name(top.item), score: top.score, tied: top.tied, alternatives,
    evidence: lang === "vi" ? `Năm ${f.napAm.pillarVi}, Bản Mệnh ${f.napAm.vi} (${m}); ${f.bureau.vi} (${c}).` : `Year ${f.napAm.pillarVi}, Bản Mệnh ${f.napAm.vi} (${m}); ${f.bureau.vi} (${c}).`,
    tradition: lang === "vi" ? `Theo ngũ hành: ${REL[f.relation].vi}.` : `By the five-element cycles: ${REL[f.relation].en}.`,
    correspondence: lang === "vi"
      ? `Quy ước của Star Notes: ${bridged ? `hành ${tgt} đứng giữa nối ${m} với ${c}` : `ưu tiên hành ${tgt} của Bản Mệnh`}. Mùi ${tagLine(top.item)}. Đây là cách chúng tôi ghép mùi với hành, không phải phép thay đổi vận mệnh.`
      : `Star Notes convention: ${bridged ? `${tgt} sits between ${m} and ${c} in the producing cycle` : `favour your Bản Mệnh element, ${tgt}`}. Smells: ${tagLine(top.item)}. This is our own scent-to-element pairing, not a way to change fate.`,
    ritual,
    method: lang === "vi" ? `Mỗi mùi: +2 nếu là ${tgt}, +1 nếu là hành sinh ra ${tgt} (${W(generatorOf(f.perfumeTarget), lang)}), −2 nếu là hành khắc ${tgt} (${W(controllerOf(f.perfumeTarget), lang)}).` : `Each smell: +2 if ${tgt}, +1 if it produces ${tgt} (${W(generatorOf(f.perfumeTarget), lang)}), −2 if it controls ${tgt} (${W(controllerOf(f.perfumeTarget), lang)}).`,
  };
}

export function recommendLip(chart: TuviChart, lang: Lang, lips: LipProduct[] = LIP_PRODUCTS): Recommendation | null {
  const f = chartFacts(chart); if (!f) return null;
  const ranked = rank(lips, (l) => scoreLip(l, f.lipTarget).score);
  const top = ranked[0]; if (!top) return null;
  const name = (l: LipProduct) => `${l.brand} ${l.line} ${l.shade}`;
  const tags = (l: LipProduct) => { const m = LIP_WX[l.id]; return m ? `${l.colour[lang]} → ${m.colour.map((e) => W(e, lang)).join("/")}${m.finish ? `; ${l.finish} → ${W(m.finish, lang)}` : ""}` : l.colour[lang]; };
  const tgt = W(f.lipTarget, lang);
  const alternatives = ranked.slice(1, 3).map((r) => ({ name: name(r.item), score: r.score,
    why: lang === "vi" ? `${tags(r.item)}. Điểm ${r.score} so với ${top.score}${r.score === top.score ? ", ngang điểm; xếp sau theo mã sản phẩm" : ""}.` : `${tags(r.item)}. Score ${r.score} vs ${top.score}${r.score === top.score ? ", a true tie; ordered by product code" : ""}.` }));
  return {
    kind: "lip", id: top.item.id, name: name(top.item), score: top.score, tied: top.tied, alternatives,
    evidence: lang === "vi" ? `Bản Mệnh ${f.napAm.vi} (${tgt})${f.lifeStars.length ? `; cung Mệnh có ${f.lifeStars.join(", ")}` : ""}.` : `Bản Mệnh ${f.napAm.vi} (${tgt})${f.lifeStars.length ? `; Life palace holds ${f.lifeStars.join(", ")}` : ""}.`,
    tradition: lang === "vi" ? `Màu theo ngũ hành truyền thống: đỏ, hồng thuộc Hỏa; nâu, vàng đất thuộc Thổ; sẫm thuộc Thủy.` : `Traditional colour correspondences: red and pink are Fire, brown and earth tones Earth, deep shades Water.`,
    correspondence: lang === "vi" ? `Quy ước của Star Notes: son theo hành Bản Mệnh (${tgt}). ${tags(top.item)}. Đây là gợi ý thẩm mỹ mang tính biểu tượng.` : `Star Notes convention: lip colour follows your Bản Mệnh element (${tgt}). ${tags(top.item)}. A symbolic styling choice.`,
    ritual: lang === "vi" ? "Tô một lớp mỏng trước việc cần nói rõ ràng hôm nay." : "Wear one thin layer before the conversation you need to be clear in today.",
    method: lang === "vi" ? `Màu chính ×2, màu phụ ×1, chất son ×1; mỗi phần +2 nếu là ${tgt}, +1 nếu sinh ra ${tgt}, −2 nếu khắc ${tgt}.` : `Main colour ×2, secondary ×1, finish ×1; each +2 if ${tgt}, +1 if it produces ${tgt}, −2 if it controls ${tgt}.`,
  };
}
