/**
 * Customer-facing consultation wording for scent and shade picks.
 * Reads the same chart facts and Star Notes correspondences as recommendations.ts and never shows scores or formulas.
 */
import type { ChartFacts, Wx } from "./recommendations";
import { WX_NAME, generatorOf, controllerOf } from "./recommendations";

type Lang = "en" | "vi";
export interface Consultation {
  descriptors: string[];
  reveals: string;
  why: string;
  ritual: string;
  /** Plain-language traditional reasoning for the collapsed panel. */
  reasoning: string[];
}

const W = (e: Wx, l: Lang) => WX_NAME[e][l];
const QUAL: Record<Wx, { en: string; vi: string }> = {
  moc: { en: "steady growth, resilience and long-term potential", vi: "sự phát triển bền bỉ, sức sống dẻo dai và tiềm năng lâu dài" },
  hoa: { en: "warmth, visibility and drive", vi: "sự ấm áp, nhiệt huyết và khả năng tỏa sáng" },
  tho: { en: "stability, reliability and patience", vi: "sự vững vàng, đáng tin cậy và kiên nhẫn" },
  kim: { en: "clarity, discipline and clean decisions", vi: "sự rõ ràng, kỷ luật và quyết đoán" },
  thuy: { en: "depth, adaptability and quiet insight", vi: "chiều sâu, sự linh hoạt và trực giác lặng lẽ" },
};
const IMAGE: Record<Wx, { en: string; vi: string }> = {
  moc: { en: "water feeding a tree", vi: "nước nuôi cây" }, hoa: { en: "wood feeding a fire", vi: "củi nuôi lửa" },
  tho: { en: "fire leaving fertile ash", vi: "lửa hóa tro thành đất" }, kim: { en: "earth holding metal ore", vi: "đất ủ quặng kim loại" },
  thuy: { en: "cool metal gathering dew", vi: "kim loại đọng sương thành nước" },
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const list = (xs: string[], l: Lang) => xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${l === "en" ? "and" : "và"} ${xs[xs.length - 1]}`;

/** Shared chart reading: the same for scent and shade. */
export function revealText(f: ChartFacts, l: Lang): string {
  const m = f.napAm.element, c = f.bureau.element, t = f.target;
  const na = l === "en" ? f.napAm.en : f.napAm.vi;
  const open = l === "en"
    ? `Your birth chart is associated with ${na}, ${m === "tho" ? "an" : "a"} ${W(m, l)} symbol of ${QUAL[m].en}.`
    : `Bản mệnh của bạn mang hình tượng ${na}, thuộc hành ${W(m, l)}, tượng trưng cho ${QUAL[m].vi}.`;
  const rel: Record<ChartFacts["relation"], { en: string; vi: string }> = {
    same: {
      en: `The structure of your chart is also ${W(c, l)}. Traditionally, when the two share one element, the chart is read as consistent: your nature and your circumstances pull in the same direction.`,
      vi: `Cục của lá số cũng thuộc hành ${W(c, l)}. Theo truyền thống, khi hai bên cùng hành, lá số được xem là đồng khí: bản tính và hoàn cảnh của bạn đi cùng một hướng.`,
    },
    "cuc-sinh-menh": {
      en: `Your chart also carries ${W(c, l)} in its structure. In traditional Five Elements theory, ${W(c, l)} nourishes ${W(m, l)}, like ${IMAGE[m].en}. You may find it more helpful to build on the support around you than to push for everything alone.`,
      vi: `Cục của lá số thuộc hành ${W(c, l)}. Theo ngũ hành, ${W(c, l)} sinh ${W(m, l)} — như ${IMAGE[m].vi}. Bạn thường đi xa hơn khi biết dựa vào sự hỗ trợ quanh mình, thay vì gồng gánh mọi thứ một mình.`,
    },
    "menh-sinh-cuc": {
      en: `Your chart's structure is ${W(c, l)}. In traditional Five Elements theory, ${W(m, l)} feeds ${W(c, l)}, so the reading points to someone who tends to give energy outwards. Pacing yourself matters more than it may seem.`,
      vi: `Cục của lá số thuộc hành ${W(c, l)}. Theo ngũ hành, ${W(m, l)} sinh ${W(c, l)}, nên lá số cho thấy bạn hay dồn sức cho bên ngoài. Biết giữ nhịp cho mình quan trọng hơn bạn nghĩ.`,
    },
    "menh-khac-cuc": {
      en: `Your chart's structure is ${W(c, l)}, and in traditional Five Elements theory ${W(m, l)} restrains ${W(c, l)}. This is read as a quiet tension between who you are and the situations you find yourself in.`,
      vi: `Cục của lá số thuộc hành ${W(c, l)}, mà theo ngũ hành thì ${W(m, l)} khắc ${W(c, l)}. Điều này được hiểu là có chút giằng co giữa con người bạn và hoàn cảnh bạn đang đứng.`,
    },
    "cuc-khac-menh": {
      en: `Your chart's structure is ${W(c, l)}, and in traditional Five Elements theory ${W(c, l)} restrains ${W(m, l)}. This is read as outside pressure pressing on your natural way of doing things.`,
      vi: `Cục của lá số thuộc hành ${W(c, l)}, mà theo ngũ hành thì ${W(c, l)} khắc ${W(m, l)}. Điều này được hiểu là áp lực bên ngoài hay đè lên cách làm tự nhiên của bạn.`,
    },
  };
  const bridged = f.relation === "menh-khac-cuc" || f.relation === "cuc-khac-menh";
  const bridge = !bridged ? "" : l === "en"
    ? ` Star Notes therefore looks to ${W(t, l)}, the element that links the two in the nourishing cycle and stands for ${QUAL[t].en}.`
    : ` Vì vậy Star Notes hướng tới hành ${W(t, l)} — cầu nối giữa hai bên trong vòng tương sinh, tượng trưng cho ${QUAL[t].vi}.`;
  return `${open} ${rel[f.relation][l]}${bridge}`;
}

export function reasoningText(f: ChartFacts, l: Lang, kind: "perfume" | "lip"): string[] {
  const t = W(f.target, l), g = W(generatorOf(f.target), l), x = W(controllerOf(f.target), l);
  return l === "en" ? [
    `Your year of birth gives your chart its core element (its Na Yin, or "sound" element): ${f.napAm.en}. The chart's structure, called the Bureau, belongs to ${W(f.bureau.element, l)}. How these two relate in the traditional nourishing and restraining cycles is the starting point of this reading.`,
    `For your chart, Star Notes favours ${t}. A product can connect in two ways: directly, when it reflects ${t} itself, or supportively, when it reflects ${g}, which traditionally nourishes ${t}. Qualities linked to ${x}, which restrains ${t}, make a product a weaker fit.`,
    kind === "perfume"
      ? "Which scent notes belong to which element is Star Notes' own guide, not classical doctrine."
      : "Shades follow the traditional five colours (green Wood, red Fire, yellow and brown Earth, white Metal, dark Water). The finish follows Star Notes' own convention, not classical doctrine.",
    "This is a symbolic way to choose what you wear. It does not change fate or guarantee outcomes.",
  ] : [
    `Năm sinh cho lá số hành gốc (nạp âm) là ${f.napAm.vi}. Cục của lá số thuộc hành ${W(f.bureau.element, l)}. Quan hệ sinh khắc giữa hai bên theo ngũ hành là điểm khởi đầu của bài luận này.`,
    `Với lá số của bạn, Star Notes ưu tiên hành ${t}. Một món có thể hợp theo hai cách: trực tiếp, khi nó mang chính hành ${t}; hoặc nâng đỡ, khi nó mang hành ${g} — hành sinh ra ${t}. Những gì thuộc hành ${x}, hành khắc ${t}, sẽ khiến món đó kém hợp hơn.`,
    kind === "perfume"
      ? "Việc xếp nốt hương vào hành nào là quy ước riêng của Star Notes, không phải sách cổ."
      : "Màu son theo năm màu truyền thống (xanh Mộc, đỏ Hỏa, vàng nâu Thổ, trắng Kim, sẫm Thủy). Chất son theo quy ước riêng của Star Notes, không phải sách cổ.",
    "Đây là cách chọn đồ mang tính biểu tượng, không thay đổi vận mệnh hay bảo đảm kết quả.",
  ];
}

/** Explains a product's link by role: direct, supportive, clashing. */
export function linkText(name: string, direct: string[], support: string[], clash: string[], f: ChartFacts, l: Lang, noun: { en: string; vi: string }, mid = name, by: "starnotes" | "plain" = "starnotes"): string {
  const t = W(f.target, l), g = W(generatorOf(f.target), l);
  const out: string[] = [];
  if (direct.length) out.push(l === "en"
    ? `${name}'s ${list(direct, l)} ${direct.length > 1 || /notes$/.test(direct[0]) ? "reflect" : "reflects"} the ${t} qualities in your reading — a direct match.`
    : `${cap(list(direct, l))} của ${mid} phản ánh trực tiếp hành ${t} trong bài luận của bạn.`);
  if (support.length) out.push(l === "en"
    ? direct.length
      ? `Its ${list(support, l)} ${support.length > 1 || /notes$/.test(support[0]) ? "add" : "adds"} ${g}, which nourishes ${t} — a supportive touch.`
      : `${name} doesn't directly represent ${t}. ${by === "starnotes" ? `Star Notes links its ${list(support, l)} with ${g}` : `Its ${list(support, l)} ${support.length > 1 || /notes$/.test(support[0]) ? "are" : "is"} associated with ${g}`}, which nourishes ${t}, so the connection is supportive rather than direct.`
    : direct.length
      ? `${cap(list(support, l))} thêm chút hành ${g} — hành sinh ${t}, như một lớp nâng đỡ.`
      : `${name} không mang trực tiếp hành ${t}. ${by === "starnotes" ? `Star Notes xếp ${list(support, l)} vào hành ${g}` : `${cap(list(support, l))} được xếp vào hành ${g}`}, hành sinh ra ${t}, nên đây là mối liên hệ nâng đỡ, không phải trực tiếp.`);
  if (!direct.length && !support.length) out.push(l === "en"
    ? `No ${noun.en} in the current collection reflects ${t} or the element that nourishes it, so ${name} is simply the least conflicting choice, not a true match.`
    : `Hiện chưa có ${noun.vi} nào mang hành ${t} hay hành sinh ra nó, nên ${mid} chỉ là lựa chọn ít xung nhất, chưa phải món thật sự hợp.`);
  if (clash.length) out.push(l === "en" ? `Its ${list(clash, l)} ${clash.length > 1 || /notes$/.test(clash[0]) ? "pull" : "pulls"} slightly the other way, which is why it is not a perfect fit.` : `Riêng ${list(clash, l)} hơi ngược hướng, nên đây chưa phải lựa chọn hoàn hảo.`);
  return out.join(" ");
}

export const FINISH_FEEL: Record<string, { en: string; vi: string; label: { en: string; vi: string }; feel: { en: string; vi: string } }> = {
  matte: { en: "Its matte finish gives your look a defined, composed quality.", vi: "Chất lì cho đôi môi nét gọn, điềm tĩnh.", label: { en: "matte finish", vi: "chất lì" }, feel: { en: "defined", vi: "nét gọn" } },
  velvet: { en: "Its velvet finish feels soft yet composed.", vi: "Chất lì mịn cho cảm giác mềm mà vẫn chỉn chu.", label: { en: "velvet finish", vi: "chất lì mịn" }, feel: { en: "soft", vi: "mềm mại" } },
  satin: { en: "Its satin finish looks smooth and polished without trying too hard.", vi: "Chất satin cho vẻ mượt, chỉn chu mà không cầu kỳ.", label: { en: "satin finish", vi: "chất satin" }, feel: { en: "polished", vi: "chỉn chu" } },
  shine: { en: "Its glossy finish keeps the look bright and easy.", vi: "Chất bóng giữ vẻ tươi tắn, dễ dùng.", label: { en: "glossy finish", vi: "chất bóng" }, feel: { en: "bright", vi: "tươi tắn" } },
  glow: { en: "Its sheer, glowing finish looks fresh and natural.", vi: "Chất dưỡng ánh cho vẻ tươi, tự nhiên.", label: { en: "sheer glow", vi: "dưỡng ánh trong" }, feel: { en: "fresh", vi: "tự nhiên" } },
};

export const INTENT: Record<Wx, { en: string; vi: string }> = {
  moc: { en: "patience and steady focus", vi: "sự kiên nhẫn và tập trung bền bỉ" },
  hoa: { en: "warmth and openness", vi: "sự ấm áp và cởi mở" },
  tho: { en: "calm and steadiness", vi: "sự bình tĩnh và vững vàng" },
  kim: { en: "clarity and clean decisions", vi: "sự rõ ràng và dứt khoát" },
  thuy: { en: "composure and quiet insight", vi: "sự điềm tĩnh và thấu suốt" },
};
