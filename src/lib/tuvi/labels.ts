/**
 * Presentation-layer labels for Tử Vi charts. Engine data keeps its Chinese keys;
 * screens must go through these helpers so English shows Pinyin/English and Vietnamese shows Hán-Việt,
 * and no raw Chinese characters ever reach the page.
 */
import { BRANCH_VI, BRIGHT_VI, BUREAU_VI, MUTAGEN_VI, PALACE, STAR_VI, STEM_VI } from "./blocks";
import type { TuviChart } from "./types";

export type Lang = "en" | "vi";

export const STAR_EN: Record<string, string> = {
  紫微: "Zi Wei", 天机: "Tian Ji", 太阳: "Tai Yang", 武曲: "Wu Qu", 天同: "Tian Tong", 廉贞: "Lian Zhen", 天府: "Tian Fu",
  太阴: "Tai Yin", 贪狼: "Tan Lang", 巨门: "Ju Men", 天相: "Tian Xiang", 天梁: "Tian Liang", 七杀: "Qi Sha", 破军: "Po Jun",
  左辅: "Zuo Fu", 右弼: "You Bi", 文昌: "Wen Chang", 文曲: "Wen Qu", 天魁: "Tian Kui", 天钺: "Tian Yue",
  擎羊: "Qing Yang", 陀罗: "Tuo Luo", 火星: "Huo Xing", 铃星: "Ling Xing", 地空: "Di Kong", 地劫: "Di Jie", 禄存: "Lu Cun", 天马: "Tian Ma",
};
export const BRIGHT_EN: Record<string, string> = { 庙: "Temple", 旺: "Prosperous", 得: "Gained", 利: "Favourable", 平: "Neutral", 不: "Weak", 陷: "Fallen" };
export const MUTAGEN_EN: Record<string, string> = { 禄: "Hua Lu", 权: "Hua Quan", 科: "Hua Ke", 忌: "Hua Ji" };
const STEM_EN: Record<string, string> = { 甲: "Jia", 乙: "Yi", 丙: "Bing", 丁: "Ding", 戊: "Wu", 己: "Ji", 庚: "Geng", 辛: "Xin", 壬: "Ren", 癸: "Gui" };
const BRANCH_EN: Record<string, string> = { 子: "Zi", 丑: "Chou", 寅: "Yin", 卯: "Mao", 辰: "Chen", 巳: "Si", 午: "Wu", 未: "Wei", 申: "Shen", 酉: "You", 戌: "Xu", 亥: "Hai" };
const BUREAU_EN: Record<string, string> = { 水二局: "Water · life cycles start at age 2", 木三局: "Wood · life cycles start at age 3", 金四局: "Metal · life cycles start at age 4", 土五局: "Earth · life cycles start at age 5", 火六局: "Fire · life cycles start at age 6" };
export const PALACE_NAME_EN: Record<string, string> = {
  命宫: "Life", 兄弟: "Siblings", 夫妻: "Spouse", 子女: "Children", 财帛: "Wealth", 疾厄: "Health",
  迁移: "Travel", 仆役: "Friends", 官禄: "Career", 田宅: "Property", 福德: "Fortune", 父母: "Parents",
};
export const PALACE_DOMAIN_EN: Record<string, string> = {
  命宫: "who you are", 兄弟: "siblings and business partners", 夫妻: "love and marriage", 子女: "children and the people you mentor",
  财帛: "money", 疾厄: "health", 迁移: "travel and life outside home", 仆役: "friends, contacts and staff",
  官禄: "work and career", 田宅: "home, property and family life", 福德: "your inner life and how you rest", 父母: "parents, superiors and paperwork",
};

export const starLabel = (name: string, l: Lang) => (l === "en" ? STAR_EN[name] : STAR_VI[name]) ?? "";
export const brightLabel = (b: string, l: Lang) => (l === "en" ? BRIGHT_EN[b] : BRIGHT_VI[b]) ?? "";
export const mutagenLabel = (m: string, l: Lang) => (l === "en" ? MUTAGEN_EN[m] : MUTAGEN_VI[m]) ?? "";
export const palaceLabel = (name: string, l: Lang) => (l === "en" ? PALACE_NAME_EN[name] : PALACE[name]?.vi) ?? "";
export const palaceDomain = (name: string, l: Lang) => (l === "en" ? PALACE_DOMAIN_EN[name] : PALACE[name]?.domain) ?? "";
export const stemLabel = (s: string, l: Lang) => (l === "en" ? STEM_EN[s] : STEM_VI[s]) ?? "";
export const branchLabel = (b: string, l: Lang) => (l === "en" ? BRANCH_EN[b] : BRANCH_VI[b]) ?? "";
export const ganZhiLabel = (gz: string, l: Lang) => `${stemLabel(gz[0], l)} ${branchLabel(gz[1], l)}`.trim();
export const pillarsLabel = (pillars: string, l: Lang) => pillars.split(" ").map((g) => ganZhiLabel(g, l)).join(" · ");
export const bureauLabel = (b: string, l: Lang) => (l === "en" ? BUREAU_EN[b] : BUREAU_VI[b]) ?? "";
export const noMajorLabel = (l: Lang) => (l === "en" ? "No major star" : "Vô chính diệu");

const STEMS = "甲乙丙丁戊己庚辛壬癸";
const BRANCHES = "子丑寅卯辰巳午未申酉戌亥";
export const yearGanZhiRaw = (year: number) => `${STEMS[(year - 4) % 10]}${BRANCHES[(year - 4) % 12]}`;

/** Lunar date from the engine's numeric lunar fields; never shows the engine's Chinese string. */
export function lunarLabel(c: TuviChart, l: Lang) {
  const lu = c.lunar;
  if (!lu) return "";
  return l === "en"
    ? `Day ${lu.day}, ${lu.leap ? "leap " : ""}month ${lu.month}, lunar year ${lu.year} (${ganZhiLabel(c.pillars.split(" ")[0], l)})`
    : `Ngày ${lu.day} tháng ${lu.leap ? "nhuận " : ""}${lu.month} năm ${ganZhiLabel(c.pillars.split(" ")[0], l)} (${lu.year})`;
}

/** Vietnamese mate lines live in blocks.ts; these are their English counterparts. */
const MATE_EN: Record<string, string> = {
  紫微: "someone who also wants to run things", 天机: "someone changeable and hard to read", 太阳: "someone bright and noticed by many",
  武曲: "someone firm who rarely says sweet things", 天同: "someone gentle who indulges you but resists change", 廉贞: "someone magnetic but turbulent",
  天府: "someone safe and attentive", 太阴: "someone soft and private who needs reassurance", 贪狼: "someone charming whom many people notice",
  巨门: "someone who argues and lands every point", 天相: "someone thorough who bends to other people's wishes", 天梁: "someone mature, like an older sibling",
  七杀: "someone stubborn who refuses to lose", 破军: "someone impulsive and unpredictable",
};
const SELF_EN: Record<string, string> = {
  紫微: "you are born to run things", 天机: "your mind plans three moves ahead", 太阳: "you give warmth and help freely",
  武曲: "you are decisive and money-minded", 天同: "you are easygoing and comfort-loving", 廉贞: "you are intense and principled",
  天府: "you are steady and careful", 太阴: "you are gentle and observant", 贪狼: "you are charming and curious",
  巨门: "you are sharp-tongued and analytical", 天相: "you are fair and diplomatic", 天梁: "you are protective, the elder in the room",
  七杀: "you are bold and impatient", 破军: "you tear things down to rebuild them",
};

export interface HookLines { question: string; showAnswer: boolean; yes: string; no: string; contradiction: string; year: string }
interface HookFacts {
  decade: { start: number; end: number; year: number; palace: string; past: boolean };
  menh?: string; phu?: string; menhCoreVi?: string; phuMateVi?: string;
  year: number; yearPalace: string;
}
export function hookLines(f: HookFacts, l: Lang): HookLines {
  const pl = palaceLabel(f.decade.palace, l), dm = palaceDomain(f.decade.palace, l);
  const yp = palaceLabel(f.yearPalace, l), yd = palaceDomain(f.yearPalace, l);
  const gz = ganZhiLabel(yearGanZhiRaw(f.year), l);
  const range = `${f.decade.start}–${f.decade.end}`;
  if (l === "en") {
    return {
      question: f.decade.past
        ? `Around ${f.decade.year}, when you entered the ${range} cycle (East Asian age), did your life change direction noticeably?`
        : `In ${f.decade.year}, at ${f.decade.start} (East Asian age), you enter a new ten-year cycle.`,
      showAnswer: f.decade.past,
      yes: `That matches the major cycle: from that year the focus moved to your ${pl} palace, meaning ${dm}.`,
      no: `Sometimes the shift is quieter. Look back at ${dm} since that year and you may see it.`,
      contradiction: f.menh && f.phu
        ? `Your Life palace says ${SELF_EN[f.menh] ?? ""} (${starLabel(f.menh, l)}), yet your Spouse palace points to ${MATE_EN[f.phu] ?? ""} (${starLabel(f.phu, l)}).`
        : "Your Life and Spouse palaces follow circumstance: whoever arrives at the right time stays.",
      year: `${f.year} (${gz}) falls on your ${yp} palace, so this year runs hottest around ${yd}.`,
    };
  }
  return {
    question: f.decade.past
      ? `Năm ${f.decade.year}, khoảng ${f.decade.start} tuổi mụ, khi bước vào đại hạn ${range}, đời mình có đổi hướng rõ không?`
      : `Năm ${f.decade.year}, khoảng ${f.decade.start} tuổi mụ, vận sẽ sang chặng mới.`,
    showAnswer: f.decade.past,
    yes: `Đúng nhịp đại hạn: từ năm đó trọng tâm chuyển sang cung ${pl}, tức chuyện ${dm}.`,
    no: `Có khi đổi âm thầm hơn, nhìn lại chuyện ${dm} từ năm đó sẽ thấy.`,
    contradiction: f.menhCoreVi && f.phuMateVi && f.menh && f.phu
      ? `Bản thân thì ${f.menhCoreVi.charAt(0).toLowerCase()}${f.menhCoreVi.slice(1)} (${starLabel(f.menh, l)}), mà người mình chọn lại là ${f.phuMateVi} (${starLabel(f.phu, l)}).`
      : "Mệnh và Phu Thê đi theo hoàn cảnh, ai đến đúng lúc thì ở lại.",
    year: `Năm ${f.year} (${gz}) dồn vào cung ${yp}: chuyện ${yd} là chỗ nóng nhất năm nay.`,
  };
}
