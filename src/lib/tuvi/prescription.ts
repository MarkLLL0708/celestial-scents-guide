/**
 * Elemental prescription template: 40 Star Notes scents (8 per element: 4 nourish, 4 amplify)
 * and 20 lip products (4 per element). Names and ingredients are TEMPLATE placeholders until the
 * owner supplies the real list. Selection is pure and deterministic from calculated chart facts.
 */
import type { TuviChart } from "./types";
import { napAm, type Wx } from "./recommendations";

export const WX_ORDER: Wx[] = ["kim", "moc", "thuy", "hoa", "tho"];
type Bi = { en: string; vi: string };

const STEM_WX: Record<string, Wx> = { 甲: "moc", 乙: "moc", 丙: "hoa", 丁: "hoa", 戊: "tho", 己: "tho", 庚: "kim", 辛: "kim", 壬: "thuy", 癸: "thuy" };
const BUREAU_WX: Record<string, Wx> = { 金: "kim", 木: "moc", 水: "thuy", 火: "hoa", 土: "tho" };
/** Traditional five-element attribution of the 14 major stars. */
const STAR_WX: Record<string, Wx> = {
  紫微: "tho", 天机: "moc", 太阳: "hoa", 武曲: "kim", 天同: "thuy", 廉贞: "hoa", 天府: "tho",
  太阴: "thuy", 贪狼: "moc", 巨门: "thuy", 天相: "thuy", 天梁: "tho", 七杀: "kim", 破军: "thuy",
};

export type Balance = Record<Wx, number>;
/** Nạp Âm ×2, Cục ×2, year stem ×1, each major star in Mệnh / Tài Bạch / Quan Lộc ×1. */
export function elementBalance(c: TuviChart): Balance {
  const n: Balance = { kim: 0, moc: 0, thuy: 0, hoa: 0, tho: 0 };
  const na = napAm(c.pillars.split(" ")[0] ?? "");
  if (na) n[na.element] += 2;
  const b = BUREAU_WX[c.bureau.charAt(0)];
  if (b) n[b] += 2;
  const s = STEM_WX[c.pillars.charAt(0)];
  if (s) n[s] += 1;
  for (const p of c.palaces) if (p.name === "命宫" || p.name === "财帛" || p.name === "官禄") for (const st of p.major) { const e = STAR_WX[st.name]; if (e) n[e] += 1; }
  return n;
}
/** Lacking = lowest count, dominant = highest; ties resolve in fixed Kim→Mộc→Thủy→Hỏa→Thổ order. */
export function lackingAndDominant(b: Balance) {
  const lacking = WX_ORDER.reduce((a, e) => (b[e] < b[a] ? e : a), WX_ORDER[0]);
  const dominant = WX_ORDER.reduce((a, e) => (b[e] > b[a] ? e : a), WX_ORDER[0]);
  return { lacking, dominant };
}

export interface Scent { id: string; no: number; element: Wx; mode: "nourish" | "amplify"; name: Bi; opening: Bi; heart: Bi; base: Bi; ritual: Bi }
export interface LipItem { id: string; element: Wx; type: Bi; name: Bi; colour: Bi; note: Bi }

const POOL: Record<Wx, { opening: Bi[]; heart: Bi[]; base: Bi[] }> = {
  kim: { opening: [{ en: "Bergamot & white pepper — clears a crowded mind", vi: "Cam bergamot & tiêu trắng — tán trược, làm sáng đầu óc" }, { en: "Aldehyde & pear — crisp, decisive opening", vi: "Aldehyde & lê — mở đầu sắc gọn, quyết đoán" }],
    heart: [{ en: "White iris & orris root — Metal's clarity and composure", vi: "Diên vĩ trắng & rễ orris — sự rõ ràng, điềm tĩnh của hành Kim" }, { en: "Lily of the valley & white tea — clean discipline", vi: "Linh lan & trà trắng — kỷ luật, thanh sạch" }],
    base: [{ en: "White musk & mineral amber — steady focus", vi: "Xạ hương trắng & hổ phách khoáng — giữ sự tập trung" }, { en: "Cashmere wood — quiet authority", vi: "Gỗ cashmere — uy nghi lặng lẽ" }] },
  moc: { opening: [{ en: "Green tea leaf & yuzu — a fresh start", vi: "Lá trà xanh & yuzu — khởi đầu tươi mới" }, { en: "Cut grass & galbanum — sap rising", vi: "Cỏ non & galbanum — nhựa sống trỗi dậy" }],
    heart: [{ en: "Fig leaf & vetiver — Wood's growth and resilience", vi: "Lá sung & cỏ hương bài — sự phát triển bền bỉ của hành Mộc" }, { en: "Bamboo & jasmine sambac — patient expansion", vi: "Trúc & nhài — vươn lên nhẫn nại" }],
    base: [{ en: "Himalayan cedar — roots that hold", vi: "Tuyết tùng Himalaya — rễ sâu giữ vững" }, { en: "Oakmoss & patchouli — long-term potential", vi: "Rêu sồi & hoắc hương — tiềm năng lâu dài" }] },
  thuy: { opening: [{ en: "Sea salt & lotus water — cools overheated thoughts", vi: "Muối biển & nước sen — làm dịu suy nghĩ nóng vội" }, { en: "Cucumber & rain accord — soft reset", vi: "Dưa leo & hương mưa — làm mới nhẹ nhàng" }],
    heart: [{ en: "White lotus & water lily — Water's depth and insight", vi: "Sen trắng & súng nước — chiều sâu, trực giác của hành Thủy" }, { en: "Violet leaf & blue iris — adaptable calm", vi: "Lá violet & diên vĩ xanh — bình thản, linh hoạt" }],
    base: [{ en: "Ambergris accord — quiet intuition", vi: "Long diên hương — trực giác lặng lẽ" }, { en: "Driftwood & musk — flowing steadiness", vi: "Gỗ trôi & xạ hương — vững mà mềm" }] },
  hoa: { opening: [{ en: "Pink pepper & blood orange — sparks drive", vi: "Tiêu hồng & cam đỏ — khơi nhiệt huyết" }, { en: "Ginger & saffron — warm visibility", vi: "Gừng & nghệ tây — ấm áp, nổi bật" }],
    heart: [{ en: "Damask rose & cinnamon — Fire's warmth and presence", vi: "Hồng Damask & quế — sự ấm áp, hiện diện của hành Hỏa" }, { en: "Tuberose & clove — confident radiance", vi: "Huệ & đinh hương — tỏa sáng tự tin" }],
    base: [{ en: "Labdanum & smoked resin — lasting courage", vi: "Labdanum & nhựa hun khói — can đảm bền lâu" }, { en: "Tonka & amber — glowing embers", vi: "Tonka & hổ phách — than hồng âm ỉ" }] },
  tho: { opening: [{ en: "Cardamom & mandarin — gently grounding", vi: "Bạch đậu khấu & quýt — nhẹ nhàng an định" }, { en: "Osmanthus & honey — warm welcome", vi: "Hoa mộc & mật ong — ấm áp đón nhận" }],
    heart: [{ en: "Sandalwood & oolong — Earth's stability and patience", vi: "Đàn hương & trà ô long — sự vững vàng, kiên nhẫn của hành Thổ" }, { en: "Rice accord & orris butter — reliability", vi: "Hương gạo & bơ orris — đáng tin cậy" }],
    base: [{ en: "Aged agarwood — calms the spirit, anchors fortune", vi: "Trầm hương già — định thần, cố bản bồi nguyên" }, { en: "Vetiver root & benzoin — firm ground", vi: "Rễ bài & an tức hương — đất vững chân" }] },
};
const RITUAL: Record<"nourish" | "amplify", Bi> = {
  nourish: { en: "Each morning, one touch on the inner wrist; breathe it in three times before the day's first decision.", vi: "Mỗi sáng chấm một lần lên cổ tay trong, hít sâu ba hơi trước quyết định đầu tiên trong ngày." },
  amplify: { en: "Wear it before important meetings or moments you need to lead; one touch behind the ears and on the collarbone.", vi: "Dùng trước buổi gặp quan trọng hay lúc cần dẫn dắt; chấm sau tai và xương quai xanh." },
};
const ELEMENT_NAME: Record<Wx, Bi> = { kim: { en: "Metal", vi: "Kim" }, moc: { en: "Wood", vi: "Mộc" }, thuy: { en: "Water", vi: "Thủy" }, hoa: { en: "Fire", vi: "Hỏa" }, tho: { en: "Earth", vi: "Thổ" } };

/** 40 template scents: per element, slots 1–4 nourish, 5–8 amplify. */
export const SCENTS: Scent[] = WX_ORDER.flatMap((e, ei) => Array.from({ length: 8 }, (_, i) => {
  const no = ei * 8 + i + 1, p = POOL[e], mode = i < 4 ? "nourish" as const : "amplify" as const;
  return {
    id: `scent-${String(no).padStart(2, "0")}`, no, element: e, mode,
    name: { en: `Star Notes No. ${String(no).padStart(2, "0")} · ${ELEMENT_NAME[e].en} ${mode === "nourish" ? "Nourish" : "Amplify"} ${(i % 4) + 1}`, vi: `Star Notes Số ${String(no).padStart(2, "0")} · ${mode === "nourish" ? "Bổ" : "Cường"} ${ELEMENT_NAME[e].vi} ${(i % 4) + 1}` },
    opening: p.opening[i % 2], heart: p.heart[(i >> 1) % 2], base: p.base[(i + (i >> 2)) % 2], ritual: RITUAL[mode],
  };
}));

const LIP_TYPE: Bi[] = [{ en: "Lipstick", vi: "Son thỏi" }, { en: "Lip gloss", vi: "Son bóng" }, { en: "Lip tint", vi: "Son tint" }, { en: "Lip balm", vi: "Son dưỡng" }];
const LIP_COLOUR: Record<Wx, Bi> = { kim: { en: "Soft nude-white, satin", vi: "Nude trắng, satin" }, moc: { en: "Rosewood with a green undertone", vi: "Hồng gỗ ánh xanh" }, thuy: { en: "Deep plum-berry", vi: "Mận chín sẫm" }, hoa: { en: "True red to coral", vi: "Đỏ tươi đến san hô" }, tho: { en: "Terracotta and warm brown", vi: "Đất nung, nâu ấm" } };
/** 20 template lip products: 4 per element. */
export const LIPS: LipItem[] = WX_ORDER.flatMap((e, ei) => LIP_TYPE.map((type, i) => {
  const no = ei * 4 + i + 1;
  return { id: `lip-${String(no).padStart(2, "0")}`, element: e, type, name: { en: `Star Notes Lip ${String(no).padStart(2, "0")}`, vi: `Son Star Notes ${String(no).padStart(2, "0")}` }, colour: LIP_COLOUR[e],
    note: { en: `A ${ELEMENT_NAME[e].en} colour that brings this element to the face.`, vi: `Sắc hành ${ELEMENT_NAME[e].vi}, đưa khí của hành này lên diện mạo.` } };
}));

/** One unified remedy per lacking element: chart diagnosis, 3 functional ingredients, lip shade, ritual. */
export interface Remedy {
  diagnosis: Bi; // effect on Tài Bạch / Quan Lộc
  ingredients: { name: Bi; why: Bi }[];
  lip: { shade: Bi; why: Bi };
  ritual: { scent: Bi; lip: Bi };
}
export const REMEDY: Record<Wx, Remedy> = {
  kim: {
    diagnosis: { en: "Without Metal to prune, ideas and projects keep sprouting but are rarely cut or closed. In your Wealth and Career palaces this reads as money leaking through unfinished ventures, delayed contracts and losses you hold too long.", vi: "Thiếu Kim để cắt tỉa, ý tưởng và dự án cứ mọc thêm mà ít khi được chốt. Ở cung Tài Bạch và Quan Lộc, điều này hiện ra thành tán tài vì ôm đồm, hợp đồng chậm ký và chậm cắt lỗ." },
    ingredients: [
      { name: { en: "White orris root", vi: "Rễ diên vĩ trắng" }, why: { en: "A root aged in earth for years into a cool mineral scent — Earth generates Metal; it gathers scattered thoughts into one point.", vi: "Rễ ủ trong đất nhiều năm, cho mùi khoáng mát — Thổ sinh Kim, gom tư duy phân tán về một điểm." } },
      { name: { en: "Dry Atlas cedar", vi: "Gỗ tuyết tùng khô" }, why: { en: "Dry and astringent — drains excess Water and holds back Wood that spreads without order.", vi: "Khô và se — hút bớt Thủy dư, ghìm Mộc phát tán vô tổ chức." } },
      { name: { en: "Frankincense resin", vi: "Nhũ hương" }, why: { en: "Clean dry smoke with Metal's cutting clarity — steadies hesitation before a firm decision.", vi: "Khói khô thanh sát mang tính Kim — trấn tâm lý ngập ngừng trước quyết định dứt khoát." } },
    ],
    lip: { shade: { en: "Cold rosewood · matte", vi: "Hồng gỗ lạnh · lì" }, why: { en: "Missing Metal shows at the mouth in negotiation — discounting too fast, softening terms. A crisp, cool matte outline is your cue to hold the line.", vi: "Khuyết Kim lộ ở khẩu khí đàm phán — dễ hạ giá, dễ nhượng. Viền môi lì sắc lạnh là lời nhắc giữ vững lập trường." } },
    ritual: { scent: { en: "One touch on the wrists before opening work messages; three breaths to set the day's boundary.", vi: "Chấm cổ tay trước khi mở tin nhắn công việc; hít ba nhịp để đặt ranh giới trong ngày." }, lip: { en: "Apply along a sharp outline before money talks or any meeting where you must say no.", vi: "Thoa theo viền sắc trước khi bàn tiền hay khi cần nói lời từ chối." } },
  },
  moc: {
    diagnosis: { en: "Without Wood there is little new growth: plans stay safe, learning stalls and expansion waits for permission. Career rises slowly and income stays tied to a single source.", vi: "Thiếu Mộc thì ít mầm mới: kế hoạch an toàn quá, học hỏi chững lại, mở rộng luôn chờ người khác cho phép. Quan Lộc lên chậm, Tài Bạch phụ thuộc một nguồn." },
    ingredients: [
      { name: { en: "Fig leaf", vi: "Lá sung" }, why: { en: "Green sap scent of living leaves — directly carries Wood's growth qi.", vi: "Mùi nhựa lá xanh đang sống — mang trực tiếp khí sinh trưởng của Mộc." } },
      { name: { en: "Vetiver", vi: "Cỏ hương bài" }, why: { en: "A deep, damp root — Water nourishes Wood, giving growth roots to hold.", vi: "Rễ sâu, ẩm — Thủy sinh Mộc, cho sự phát triển có gốc bám." } },
      { name: { en: "Bamboo leaf", vi: "Lá trúc" }, why: { en: "Upright and flexible — Wood that bends without breaking, for steady expansion.", vi: "Thẳng mà dẻo — Mộc uốn không gãy, cho sự vươn lên đều đặn." } },
    ],
    lip: { shade: { en: "Rose-wood with a green undertone · sheer", vi: "Hồng gỗ ánh xanh · mỏng nhẹ" }, why: { en: "A soft, living colour that reminds you to propose, ask and open new doors instead of waiting.", vi: "Sắc mềm, có sức sống — nhắc bạn chủ động đề xuất, hỏi và mở cửa mới thay vì chờ." } },
    ritual: { scent: { en: "Wear it while planning or studying; breathe it in before writing tomorrow's first goal.", vi: "Dùng khi lập kế hoạch hay học; hít vào trước khi viết mục tiêu đầu tiên cho ngày mai." }, lip: { en: "Apply before pitching an idea or asking for a new role.", vi: "Thoa trước khi trình bày ý tưởng hay đề nghị vai trò mới." } },
  },
  thuy: {
    diagnosis: { en: "Without Water there is little flow: thinking turns rigid, cash moves slowly and relationships feel transactional. Wealth gets stuck in bottlenecks rather than circulating.", vi: "Thiếu Thủy thì thiếu lưu thông: suy nghĩ cứng, dòng tiền chậm, quan hệ dễ thành sòng phẳng khô khan. Tài Bạch bị nghẽn thay vì luân chuyển." },
    ingredients: [
      { name: { en: "White lotus", vi: "Sen trắng" }, why: { en: "A flower that grows from water — brings Water's calm and depth.", vi: "Hoa mọc từ nước — mang sự tĩnh và sâu của Thủy." } },
      { name: { en: "Sea salt accord", vi: "Hương muối biển" }, why: { en: "Mineral and cool — Metal generates Water, so it feeds the flow at its source.", vi: "Khoáng và mát — Kim sinh Thủy, bồi dòng chảy từ gốc." } },
      { name: { en: "Ambergris accord", vi: "Long diên hương" }, why: { en: "Born of the ocean — soft persistence and intuition for timing.", vi: "Sinh từ đại dương — bền bỉ mềm mại và trực giác về thời điểm." } },
    ],
    lip: { shade: { en: "Deep plum-berry · glossy", vi: "Mận chín sẫm · bóng" }, why: { en: "A dark, liquid colour — a cue to listen first and let conversations flow before you decide.", vi: "Sắc sẫm, mọng nước — lời nhắc lắng nghe trước, để câu chuyện trôi rồi mới quyết." } },
    ritual: { scent: { en: "Wear it in the evening; three slow breaths to let the day's tension drain.", vi: "Dùng buổi tối; ba hơi thở chậm để xả căng thẳng trong ngày." }, lip: { en: "Apply before networking or difficult relationship talks.", vi: "Thoa trước buổi gặp gỡ mở rộng quan hệ hay cuộc nói chuyện khó." } },
  },
  hoa: {
    diagnosis: { en: "Without Fire there is little visibility: good work goes unseen, opportunities pass and others take credit. Career palace shows talent without recognition.", vi: "Thiếu Hỏa thì thiếu độ hiển lộ: làm tốt mà ít người thấy, cơ hội trôi qua, công lao dễ bị người khác nhận. Quan Lộc có tài mà chưa có danh." },
    ingredients: [
      { name: { en: "Ginger", vi: "Gừng" }, why: { en: "A warming spice that lifts energy — kindles Fire directly.", vi: "Vị cay ấm, nâng năng lượng — nhóm Hỏa trực tiếp." } },
      { name: { en: "Cinnamon bark", vi: "Vỏ quế" }, why: { en: "Wood that burns warm — Wood generates Fire, keeping the flame fed.", vi: "Gỗ cháy ấm — Mộc sinh Hỏa, giữ ngọn lửa có củi." } },
      { name: { en: "Damask rose", vi: "Hồng Damask" }, why: { en: "Red bloom of presence — warmth that draws people toward you.", vi: "Đóa đỏ của sự hiện diện — hơi ấm kéo người khác lại gần." } },
    ],
    lip: { shade: { en: "True red · satin", vi: "Đỏ tươi · satin" }, why: { en: "Fire's own colour — a cue to speak up first and claim your work in the room.", vi: "Chính sắc của Hỏa — nhắc bạn lên tiếng trước và nhận phần việc của mình." } },
    ritual: { scent: { en: "One touch at the collarbone before presentations or launches.", vi: "Chấm ở xương quai xanh trước buổi thuyết trình hay ra mắt." }, lip: { en: "Apply before meetings where you need to be seen and remembered.", vi: "Thoa trước buổi gặp cần được nhìn thấy và ghi nhớ." } },
  },
  tho: {
    diagnosis: { en: "Without Earth there is little holding: money comes but does not stay, plans change often and trust is hard to build. Wealth palace earns but struggles to keep and accumulate.", vi: "Thiếu Thổ thì thiếu chỗ giữ: tiền đến mà không ở, kế hoạch hay đổi, khó tạo lòng tin. Tài Bạch kiếm được nhưng khó giữ và tích lũy." },
    ingredients: [
      { name: { en: "Sandalwood", vi: "Đàn hương" }, why: { en: "Warm, creamy and slow — Earth's steadiness in scent.", vi: "Ấm, êm và chậm — sự vững vàng của Thổ." } },
      { name: { en: "Aged agarwood", vi: "Trầm hương" }, why: { en: "Traditionally used to settle the spirit and anchor fortune — holds what you earn.", vi: "Theo truyền thống dùng để định thần, cố bản — giữ lại những gì bạn làm ra." } },
      { name: { en: "Smoked benzoin", vi: "An tức hương" }, why: { en: "A resin warmed by fire — Fire generates Earth, giving it substance.", vi: "Nhựa được hơ lửa — Hỏa sinh Thổ, cho Thổ có độ dày." } },
    ],
    lip: { shade: { en: "Terracotta · cream", vi: "Đất nung · kem" }, why: { en: "A grounded earth colour — a cue to commit, keep promises and not change plans mid-way.", vi: "Sắc đất vững — nhắc bạn cam kết, giữ lời, không đổi ý giữa chừng." } },
    ritual: { scent: { en: "Wear it on payday or when reviewing savings; breathe it before any spending decision.", vi: "Dùng vào ngày nhận lương hay khi xem lại tiết kiệm; hít trước mỗi quyết định chi tiêu." }, lip: { en: "Apply before signing commitments or meeting long-term partners.", vi: "Thoa trước khi ký cam kết hay gặp đối tác lâu dài." } },
  },
};

const slot = (seed: string) => [...seed].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % 4;
export function prescribe(c: TuviChart) {
  const balance = elementBalance(c);
  const { lacking, dominant } = lackingAndDominant(balance);
  const k = slot(c.pillars + c.bureau);
  return {
    balance, lacking, dominant,
    nourish: SCENTS.filter((s) => s.element === lacking && s.mode === "nourish")[k]!,
    amplify: SCENTS.filter((s) => s.element === dominant && s.mode === "amplify")[k]!,
    lip: LIPS.filter((l) => l.element === lacking)[k]!,
    remedy: REMEDY[lacking],
  };
}
export { ELEMENT_NAME };
