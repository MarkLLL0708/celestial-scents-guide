/**
 * Approved consultation composer (owner-approved tone and depth, 25 Oct 2026).
 * Layout per topic: bold hook → specific traits from the palace's real stars → current decade + current year only
 * → bold imperative advice → one-line verdict. Pure and deterministic; no AI at render time.
 */
import { BRIGHT_VI, LUCKY, SHA, STAR_VI } from "./blocks";
import { STARS_EN, PALACES_EN } from "./consult-en";
import { STARS_VI, PALACES_VI } from "./consult-vi";
import type { Section, StarText } from "./consult-types";
import { EXTRA_EN, EXTRA_VI } from "./consult-extra";
import { MAJOR_ARCHETYPE, MINOR_MEANING, MUTAGEN_MEANING } from "./star-meanings";
import { palaceOf, rulers, nominalAge, TOPICS, type TopicKey } from "./reading";
import type { TuviChart, TuviPalace, TuviStar } from "./types";

export type Lang = "en" | "vi";
export interface Consult extends Section { keys: string[]; glossary: [string, string][] }

const BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
const BRIGHT_EN: Record<string, string> = { 庙: "Temple", 旺: "Prosperous", 得: "Gained", 利: "Favourable", 平: "Neutral", 不: "Weak", 陷: "Fallen" };
const MINOR_EN: Record<string, string> = {
  紫微: "Zi Wei", 天机: "Tian Ji", 太阳: "Tai Yang", 武曲: "Wu Qu", 天同: "Tian Tong", 廉贞: "Lian Zhen", 天府: "Tian Fu",
  太阴: "Tai Yin", 贪狼: "Tan Lang", 巨门: "Ju Men", 天相: "Tian Xiang", 天梁: "Tian Liang", 七杀: "Qi Sha", 破军: "Po Jun",
  左辅: "Zuo Fu", 右弼: "You Bi", 文昌: "Wen Chang", 文曲: "Wen Qu", 天魁: "Tian Kui", 天钺: "Tian Yue",
  擎羊: "Qing Yang", 陀罗: "Tuo Luo", 火星: "Huo Xing", 铃星: "Ling Xing", 地空: "Di Kong", 地劫: "Di Jie", 禄存: "Lu Cun", 天马: "Tian Ma",
};
const DOMAIN: Record<string, [string, string]> = {
  命宫: ["your character and direction", "con người và hướng đi của bạn"],
  兄弟: ["siblings and partners", "anh chị em và người hùn hạp"],
  夫妻: ["love and marriage", "tình cảm, hôn nhân"],
  子女: ["children and juniors", "con cái và người nhỏ"],
  财帛: ["money", "tiền bạc"],
  疾厄: ["health", "sức khỏe"],
  迁移: ["travel and life outside home", "đi xa và ra ngoài xã hội"],
  仆役: ["friends and associates", "bạn bè, người cộng sự"],
  官禄: ["career", "công việc, sự nghiệp"],
  田宅: ["home and property", "nhà cửa, đất đai"],
  福德: ["your inner state", "tâm cảnh, sự bình yên trong lòng"],
  父母: ["parents and superiors", "cha mẹ, cấp trên"],
};
const SECTION: Partial<Record<TopicKey, keyof Omit<StarText, "tone">>> = {
  overview: "self", personality: "mind", love: "partner", career: "work", wealth: "money", health: "health",
};

const isBright = (b: string) => ["庙", "旺", "得"].includes(b);
const isDim = (b: string) => ["不", "陷"].includes(b);
const starName = (s: TuviStar, l: Lang) => (l === "vi" ? STAR_VI[s.name] : MINOR_EN[s.name]) ?? s.name;
const dom = (p: TuviPalace, l: Lang) => DOMAIN[p.name][l === "en" ? 0 : 1];
const cap = (s: string) => s.replace(/(^|[.!?]\s+)(\p{Ll})/gu, (_, a: string, b: string) => a + b.toUpperCase());

function fill(text: string, l: Lang, partnerMale: boolean) {
  const t = l === "en"
    ? text.replace(/\{he\}/g, partnerMale ? "he" : "she").replace(/\{him\}/g, partnerMale ? "him" : "her").replace(/\{his\}/g, partnerMale ? "his" : "her").replace(/\{man\}/g, partnerMale ? "man" : "woman").replace(/himself/g, partnerMale ? "himself" : "herself")
    : text.replace(/\{ng\}/g, partnerMale ? "anh ấy" : "cô ấy").replace(/\{nam\}/g, partnerMale ? "người đàn ông" : "người phụ nữ");
  return cap(t);
}

/** First mention of a major star carries its archetype so readers know what it does. */
const named = (s: TuviStar, l: Lang) => {
  const a = MAJOR_ARCHETYPE[s.name];
  return a ? `${starName(s, l)} (${a[l === "en" ? 0 : 1]})` : starName(s, l);
};

function modifiers(c: TuviChart, p: TuviPalace, l: Lang, keys: string[], gloss: Map<string, string>): string[] {
  const out: string[] = [];
  const { stars, borrowed } = rulers(c, p);
  const en = l === "en";
  const main = stars[0];
  for (const s of stars) { const a = MAJOR_ARCHETYPE[s.name]; if (a) gloss.set(starName(s, l), a[en ? 0 : 1]); }
  if (borrowed) {
    keys.push("VCD_BORROW");
    out.push(en
      ? `This palace has no major star of its own, so it borrows ${stars.map((s) => named(s, l)).join(", ") || "the opposite palace"} from across the chart; the effect is real but arrives indirectly, often through other people.`
      : `Cung này không có chính tinh (vô chính diệu) nên phải mượn ${stars.map((s) => named(s, l)).join(", ") || "sao cung đối"} chiếu sang; ảnh hưởng vẫn có, chỉ là đến vòng hơn, thường thông qua người khác.`);
  }
  if (main && isBright(main.brightness)) {
    keys.push(`BRIGHT_${main.name}`);
    out.push(en ? `${named(main, l)} sits at ${BRIGHT_EN[main.brightness]} strength here, so these traits show at full force.` : `${named(main, l)} ở thế mạnh (${BRIGHT_VI[main.brightness]} địa), nên những nét kể trên thường thể hiện khá rõ.`);
  } else if (main && isDim(main.brightness)) {
    keys.push(`DIM_${main.name}`);
    out.push(en ? `${named(main, l)} is ${BRIGHT_EN[main.brightness]} here, so the weak side tends to show first and the good side has to be earned.` : `${named(main, l)} ở thế yếu (${BRIGHT_VI[main.brightness]} địa), nên mặt chưa hay dễ lộ ra trước, còn mặt tốt thì phải tự rèn mới thấy.`);
  }
  const second = stars[1];
  const secondText = second && (en ? STARS_EN : STARS_VI)[second.name];
  if (second && secondText) { keys.push(`PAIR_${second.name}`); out.push(secondText.tone); }
  const lucky = p.minor.filter((s) => LUCKY.includes(s.name));
  const sha = p.minor.filter((s) => SHA.includes(s.name));
  let luckySaid = 0;
  let shaSaid = 0;
  for (const s of [...lucky, ...sha]) {
    const m = MINOR_MEANING[s.name];
    if (!m) continue;
    keys.push(`MINOR_${s.name}`);
    const isSha = SHA.includes(s.name);
    // Vietnamese: link helper and malefic stars into one explanation instead of stacking separate sentences.
    const lead = isSha
      ? (shaSaid ? "Bên cạnh đó, " : luckySaid ? "Ngược lại, " : "")
      : (luckySaid ? "Thêm vào đó, " : "");
    if (isSha) shaSaid++; else luckySaid++;
    out.push(en ? m.lineEn : `${lead}${m.lineVi}`);
    gloss.set(starName(s, l), en ? m.en : m.vi);
  }
  if (lucky.length) keys.push("LUCKY");
  if (sha.length) keys.push("SHA"); else keys.push("NO_SHA");
  for (const s of [...p.major, ...p.minor].filter((x) => x.mutagen)) {
    keys.push(`MUT_${s.mutagen}`);
    const n = starName(s, l);
    const d = dom(p, l);
    const lines: Record<string, [string, string]> = {
      禄: [`${n} carries Hua Lu, the abundance transformation, so opportunity keeps flowing into ${d}.`, `${n} hóa Lộc khiến chuyện ${d} có duyên lộc: cơ hội, tiền bạc, người tốt thường lần lượt tìm tới.`],
      权: [`${n} carries Hua Quan, the authority transformation, so you hold the initiative in ${d}: your words carry weight and people naturally follow your arrangements.`, `${n} hóa Quyền cho bạn thế chủ động trong chuyện ${d}: bạn nói có trọng lượng, người khác dễ nghe theo cách bạn sắp xếp.`],
      科: [`${n} carries Hua Ke, the reputation transformation, so ${d} brings recognition and a good name.`, `${n} hóa Khoa giúp bạn có tiếng tốt trong chuyện ${d}, dễ được người ta công nhận và nể.`],
      忌: [`${n} carries Hua Ji, the obstacle transformation, which marks the knot of this chart: ${d} is where worry and repeated trouble gather.`, `${n} hóa Kỵ đánh dấu chỗ vướng của lá số: chuyện ${d} là nơi bạn dễ lo nghĩ, và rắc rối hay quay lại nếu không gỡ tận gốc.`],
    };
    if (lines[s.mutagen]) {
      out.push(lines[s.mutagen][en ? 0 : 1]);
      const mm = MUTAGEN_MEANING[s.mutagen];
      gloss.set(en ? `Hua ${{ 禄: "Lu", 权: "Quan", 科: "Ke", 忌: "Ji" }[s.mutagen]}` : `Hóa ${{ 禄: "Lộc", 权: "Quyền", 科: "Khoa", 忌: "Kỵ" }[s.mutagen]}`, mm[en ? 0 : 1].replace(/^[^(]*\(|\)$/g, ""));
    }
  }
  return out;
}

function timing(c: TuviChart, p: TuviPalace, year: number, l: Lang, keys: string[]) {
  const en = l === "en";
  const age = nominalAge(c, year);
  const cur = c.palaces.find((q) => age >= q.decade[0] && age <= q.decade[1]);
  const yp = c.palaces.find((q) => q.branch === BRANCHES[(year - 4) % 12])!;
  const out: string[] = [];
  if (cur) {
    keys.push(`DECADE_${cur.name}`);
    const [a, b] = cur.decade;
    const rough = cur.minor.some((s) => SHA.includes(s.name)) || [...cur.major, ...cur.minor].some((s) => s.mutagen === "忌");
    out.push(en ? `You are currently in the ${a}–${b} major cycle, centred on ${dom(cur, l)}.` : `Hiện tại bạn đang đi đại hạn ${a}–${b} tuổi, trọng tâm ở ${dom(cur, l)}.`);
    if (age === b) out.push(en ? "This year is the final year of this decade." : "Năm nay cũng là năm cuối của vận mười năm này.");
    else if (age === a) out.push(en ? "This year opens the new decade." : "Năm nay mở ra vận mười năm mới.");
    if (cur.name === p.name) out.push(en ? "This decade sits right on this palace, so it is the main thread of these ten years." : "Đại hạn đóng ngay cung này, nên đây là chuyện chính của cả mười năm.");
    out.push(rough
      ? (en ? "This decade carries some friction, so progress comes through persistence." : "Vận này có chút va vấp, cứ bền bỉ thì mới đi xa được.")
      : (en ? "This decade runs steadily without major interference." : "Vận này khá êm, ít bị xáo trộn, cứ thế mà đi."));
  }
  keys.push(`YEAR_${yp.name}`);
  out.push(yp.name === p.name
    ? (en ? `This year (${year}) the weight falls right on this area, so expect clear movement here.` : `Riêng năm nay (${year}), trọng tâm rơi thẳng vào chuyện này, nên nhiều khả năng sẽ có chuyển động rõ.`)
    : (en ? `This year (${year}) the focus is on ${dom(yp, l)}, so this area moves at a steady pace.` : `Riêng năm nay (${year}), trọng tâm nằm ở ${dom(yp, l)}, còn chuyện này cứ đi đều.`));
  const close = yp.name === p.name
    ? (en ? "This year is the right time to act on this." : "Năm nay là thời điểm tốt để bắt tay vào việc.")
    : (en ? "For these ten years, move at your own pace on this." : "Trong vận này, cứ giữ đúng nhịp của mình là ổn.");
  return { lines: out, close };
}

export function composeConsult(c: TuviChart, topic: TopicKey, year: number, l: Lang): Consult {
  const t = TOPICS.find((x) => x.key === topic)!;
  const p = palaceOf(c, t.palace);
  const { stars } = rulers(c, p);
  const main = stars[0];
  const bank = l === "en" ? STARS_EN : STARS_VI;
  const text = main ? bank[main.name] : undefined;
  const keys: string[] = [`PALACE_${p.name}`];
  const partnerMale = c.input.gender === "female";
  const field = SECTION[topic];
  let base: Section;
  if (field && text) {
    keys.push(`STAR_${main!.name}_${field}`);
    base = (l === "en" ? EXTRA_EN : EXTRA_VI)[main!.name]?.[field] ?? text[field];
  } else {
    const pt = (l === "en" ? PALACES_EN : PALACES_VI)[p.name] ?? (l === "en" ? PALACES_EN : PALACES_VI)["福德"];
    keys.push(`PALACE_TEXT_${p.name}`);
    base = { ...pt, body: text ? `${pt.body} ${text.tone}` : pt.body };
    if (text) keys.push(`TONE_${main!.name}`);
  }
  const gloss = new Map<string, string>();
  const mods = modifiers(c, p, l, keys, gloss);
  const time = timing(c, p, year, l, keys);
  const ky = [...p.major, ...p.minor].some((s) => s.mutagen === "忌");
  const kyAdv = ky ? (l === "en" ? "Wherever Hua Ji sits, slow down and double-check before you commit." : "Chuyện gì dính tới hóa Kỵ thì chậm lại một nhịp, xem kỹ rồi hãy quyết.") : "";
  const f = (s: string) => fill(s, l, partnerMale);
  return {
    keys,
    hook: f(base.hook),
    body: f([base.body, ...mods, ...time.lines].join(" ")),
    advHook: f(base.advHook),
    adv: f([base.adv, kyAdv, time.close].filter(Boolean).join(" ")),
    verdict: f(base.verdict),
    glossary: [...gloss.entries()],
  };
}
