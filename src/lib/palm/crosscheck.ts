/** Tướng Mệnh Hợp Nhất: pure comparison of the palm's main element with the Tử Vi chart's Cục element. */
import { ELEMENT_NAMES, type Element } from "./rules";

const CN: Record<string, Element> = { 木: "wood", 火: "fire", 土: "earth", 金: "metal", 水: "water" };
const GEN: Record<Element, Element> = { wood: "fire", fire: "earth", earth: "metal", metal: "water", water: "wood" };
const CTRL: Record<Element, Element> = { wood: "earth", earth: "water", water: "fire", fire: "metal", metal: "wood" };

/** Element of a Cục (bureau) such as "水二局"; null when unknown. */
export function bureauElement(bureau: string): Element | null {
  return CN[bureau.charAt(0)] ?? null;
}

export type Relation = "same" | "palmFeeds" | "chartFeeds" | "palmControls" | "chartControls";

export function relation(palm: Element, chart: Element): Relation {
  if (palm === chart) return "same";
  if (GEN[palm] === chart) return "palmFeeds";
  if (GEN[chart] === palm) return "chartFeeds";
  if (CTRL[palm] === chart) return "palmControls";
  return "chartControls";
}

const TEXT: Record<Relation, { vi: [string, string]; en: [string, string] }> = {
  same: {
    vi: ["Tướng Mệnh đồng khí", "Bàn tay và lá số cùng một hành. Điều bạn nghĩ và điều bạn làm đi chung một đường — lợi thế là quyết nhanh, rủi ro là cố chấp. Thứ bạn thiếu không phải sức, mà là người dám nói ngược với bạn."],
    en: ["Palm and chart share one element", "Hand and chart run on the same element. What you think and what you do move together — your edge is speed, your risk is stubbornness. What you lack is not strength but someone willing to disagree with you."],
  },
  palmFeeds: {
    vi: ["Tướng sinh Mệnh", "Cốt tướng đang nuôi bản mệnh: sức lực, thói quen và đôi tay của bạn trực tiếp đẩy vận số đi lên. Làm thật thì được thật — đừng chờ thời, thời đến từ chính việc bạn làm mỗi ngày."],
    en: ["Palm feeds the chart", "Your build feeds your destiny: habits, stamina and hands push your fortune upward. Real work brings real results — don't wait for timing; timing comes from what you do daily."],
  },
  chartFeeds: {
    vi: ["Mệnh sinh Tướng", "Lá số đang nâng đỡ cốt tướng: vận trời cho sẵn nền, quý nhân và cơ hội tự tìm đến. Điểm nguy là quen được đỡ mà lười tự đi — phúc dày đến đâu cũng mỏng dần nếu không vun."],
    en: ["Chart feeds the palm", "Your chart supports your build: the foundation, mentors and openings come to you. The danger is getting used to support and stopping your own effort — even deep luck thins if not tended."],
  },
  palmControls: {
    vi: ["Tướng khắc Mệnh", "Cốt tướng đang ghìm bản mệnh: trong đầu muốn bứt phá, nhưng đôi tay lại giữ bạn trong vòng an toàn. Sự giằng co giữa muốn đi và sợ mất chính là điểm nghẽn lớn nhất của bạn — chọn một việc, đi tới cùng."],
    en: ["Palm restrains the chart", "Your build holds your destiny back: your mind wants a breakthrough but your hands keep you in the safe zone. The pull between wanting to go and fearing loss is your biggest block — choose one path and finish it."],
  },
  chartControls: {
    vi: ["Mệnh khắc Tướng", "Vận số đang ép cốt tướng: hoàn cảnh đòi bạn nhiều hơn sức mình quen chịu, nên hay mệt và hay tự nghi ngờ. Đây là tướng tôi luyện — giữ sức khỏe, giữ nhịp, áp lực sẽ thành bản lĩnh."],
    en: ["Chart presses on the palm", "Your fortune presses on your build: circumstances ask more than your body is used to, so you tire and doubt yourself. This is a forging pattern — guard health and pace; pressure becomes mastery."],
  },
};

export function crossCheck(palm: Element, bureau: string, lang: "vi" | "en") {
  const chart = bureauElement(bureau);
  if (!chart) return null;
  const rel = relation(palm, chart);
  const [title, text] = TEXT[rel][lang];
  return { rel, title, text, palm: ELEMENT_NAMES[palm][lang], chart: ELEMENT_NAMES[chart][lang] };
}
