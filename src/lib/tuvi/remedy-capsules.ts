/**
 * The four Star Notes master remedies (5ml scent + paired Dior lip). The chart's weakest element
 * picks the capsule by ingredient affinity; Metal maps to UNLOCK because Metal generates Water
 * (sea salt) and a Metal gap shows as money leaking through unclosed deals.
 */
import type { Wx } from "./recommendations";

type Bi = { en: string; vi: string };
export type CapsuleId = "FATE" | "SOUL" | "UNLOCK" | "MIND";

/** Locked kit price: 5ml remedy scent + paired Dior lip. */
export const REMEDY_KIT_PRICE_VND = 399_000;

export interface Capsule {
  id: CapsuleId;
  title: Bi;
  ingredients: Bi;
  lip: Bi;
  diagnosis: Bi;
  scent: Bi;
  lipWhy: Bi;
  ritual: Bi;
}

export const CAPSULE_FOR_LACKING: Record<Wx, CapsuleId> = { hoa: "FATE", tho: "SOUL", thuy: "UNLOCK", kim: "UNLOCK", moc: "MIND" };

export const CAPSULES: Record<CapsuleId, Capsule> = {
  FATE: {
    id: "FATE",
    title: { en: "Pure Yang Fire", vi: "Thuần Dương Hỏa" },
    ingredients: { en: "Black pepper · Smoked vanilla · Dry cedar smoke", vi: "Tiêu đen · Vani hun khói · Khói tuyết tùng khô" },
    lip: { en: "Dior Rouge Dior #999 Velvet", vi: "Dior Rouge Dior #999 Velvet" },
    diagnosis: { en: "Cold Water and stagnant Metal overwhelm your Life Palace. Vital warmth has collapsed; momentum stalls, decisions feel heavy and ambition is choked by silent exhaustion.", vi: "Cung Mệnh bị Thủy hàn và Kim trệ lấn át. Hỏa khí suy kiệt khiến vận thế trì trệ, làm nhiều mà khó chốt, ý tưởng lớn nhưng thiếu nhiệt lực để bứt phá và nắm quyền quyết định." },
    scent: { en: "FATE is not a fragrance — it is an energetic spark. Black pepper unleashes concentrated Yang Fire to pierce cold stagnation, while smoked cedar and resinous vanilla seal the base, commanding destiny back into your hands.", vi: "FATE không phải nước hoa thông thường — đây là mồi lửa trợ Mệnh. Tiêu đen kích phát Thuần Dương Hỏa tán sạch âm hàn bế tắc; khói tuyết tùng và vani lắng sâu neo giữ khí lực, đoạt lại thế chủ động trong đời." },
    lipWhy: { en: "Fire manifests through speech. A decisive Dior #999 crimson brings radiant Yang authority to your mouth in high-stakes meetings and contract negotiations.", vi: "Hỏa lộ ở khẩu khí. Sắc đỏ nhung Dior #999 truyền trực tiếp uy lực Dương Hỏa lên lời nói, xác lập uy quyền trong đàm phán hay trước đối tác lớn." },
    ritual: { en: "Morning, 7–9 AM (Thìn hour): one dab of FATE on the inner wrists and collarbone. Apply Dior #999. Inhale the cedar smoke once, deeply, to anchor your resolve.", vi: "Giờ Thìn (7–9 giờ sáng): chấm FATE lên cổ tay trong và hõm cổ. Thoa Dior #999. Hít sâu một hơi khói tuyết tùng để định tâm trước khi mở việc." },
  },
  SOUL: {
    id: "SOUL",
    title: { en: "Dense Earth Aegis", vi: "Trấn Thổ Hộ Thân" },
    ingredients: { en: "Aged sandalwood · Benzoin · White lily · Wild ginger", vi: "Đàn hương già · An tức hương · Bạch bách hợp · Gừng hoang" },
    lip: { en: "Dior Addict Lip Glow #001 Pink", vi: "Dior Addict Lip Glow #001 Pink" },
    diagnosis: { en: "Porous Water and clash stars in your Migration and Fortune axis leave your personal field open. You absorb the anxiety, envy and friction of people around you, and money slips out as fast as it comes in.", vi: "Trục Thiên Di – Phúc Đức ngộ sát tinh hoặc Thủy đa hư phù. Khí trường hộ thân suy yếu, bạn dễ bị hút năng lượng xấu, gánh thay áp lực của người khác, tiền vào tay này trôi tay kia." },
    scent: { en: "SOUL builds an unbroken boundary. Benzoin resin and old sandalwood raise a dense shield of Earth; wild ginger purges foreign heaviness so you stay still inside crowded rooms.", vi: "SOUL lập kết giới hộ thân. An tức hương và đàn hương cổ thụ dựng tấm khiên Thổ kiên cố; gừng hoang tẩy trược khí, giúp bạn tĩnh tại giữa môi trường phức tạp." },
    lipWhy: { en: "Once your field is guarded, speech must stay clear. Dior #001's dewy pink keeps your words transparent and disarms tension without a fight.", vi: "Thân đã vững thì khẩu khí cần trong và nhu. Sắc hồng sương Dior #001 giữ thần thái tự nhiên, hóa giải ác ý ngầm mà không gây đối đầu." },
    ritual: { en: "Before crowds or tense meetings: dab SOUL behind both ears and at the back of the neck. Touch the lips with Dior #001 and walk in shielded.", vi: "Trước khi vào chốn đông người hay đàm phán căng thẳng: chấm SOUL sau hai mang tai và sau gáy. Thoa Dior #001 để giữ khí trường thanh tịnh." },
  },
  UNLOCK: {
    id: "UNLOCK",
    title: { en: "Cleansing Water Purge", vi: "Thông Thủy Phá Hạn" },
    ingredients: { en: "Sea salt · Salted green plum · Sun-dried plum wood", vi: "Muối biển · Mận xanh muối · Gỗ mận hong khô" },
    lip: { en: "Dior Rouge Dior #720 Icone Satin", vi: "Dior Rouge Dior #720 Icone Satin" },
    diagnosis: { en: "Leakage and blockage along your Wealth and Property axis. Contracts stall, cash flow bottlenecks and petty gossip blocks money that is almost yours.", vi: "Trục Tài Bạch – Điền Trạch bế tắc hoặc dính Hóa Kỵ, Cự Môn. Dòng tiền nghẽn, giao dịch sắp thành lại hoãn, tiểu nhân dèm pha làm thất thoát tài lộc." },
    scent: { en: "UNLOCK performs a full salt purge. Mineral sea salt and tart green plum cut through stagnation like a blade — Metal feeding Water — so stuck money starts moving again.", vi: "UNLOCK dùng khoáng muối biển và vị chát thanh của mận xanh phá vỡ uế khí bế tắc — Kim sinh Thủy lưu thông — đả thông các nút thắt dòng tiền." },
    lipWhy: { en: "Dior #720's grounded rosewood satin draws a firm edge — a visible boundary when you discuss contracts and settle money.", vi: "Sắc mận gỗ Dior #720 định hình viền môi dứt khoát, nhắc bạn giữ vững ranh giới lợi nhuận khi thương lượng." },
    ritual: { en: "Midday (11 AM–1 PM) or before signing: spray UNLOCK into the air and step through the mist. Trace Dior #720 along the lip line to seal the gate.", vi: "Giờ Ngọ (11–13 giờ) hoặc trước khi ký hợp đồng: xịt UNLOCK vào không trung rồi bước qua màn sương. Thoa Dior #720 để khóa chặt vận tài." },
  },
  MIND: {
    id: "MIND",
    title: { en: "Awakened Wood Clarity", vi: "Khai Khiếu Dưỡng Mộc" },
    ingredients: { en: "High-mountain oolong · Bergamot · Night jasmine", vi: "Ô long núi cao · Cam bergamot · Hoa nhài đêm" },
    lip: { en: "Dior Forever Liquid #100 Nude", vi: "Dior Forever Liquid #100 Nude" },
    diagnosis: { en: "Racing thoughts and scattered focus cloud your Career and Fortune palaces. Overthinking chokes execution; you start many ventures and finish few.", vi: "Cung Quan Lộc và Phúc Đức bị tâm loạn, nghĩ nhiều mà khó hành động. Bắt đầu nhiều việc nhưng hay dở dang, đầu óc quá tải." },
    scent: { en: "MIND clears fog like morning frost. Bergamot cuts mental clutter while high-mountain oolong cools an overheated mind into one sharp point of focus.", vi: "MIND khai mở thần trí. Vị đắng thanh của bergamot và vị chát sâu của ô long núi cao làm dịu tâm hỏa, gom vạn dòng suy nghĩ về một điểm sắc bén." },
    lipWhy: { en: "Dior #100's transfer-proof nude projects calm detachment — you speak with measured authority and show no hesitation.", vi: "Tông nude lì Dior #100 thể hiện sự điềm tĩnh tuyệt đối; lời nói có sức nặng của lý trí, không dao động trước áp lực." },
    ritual: { en: "Before deep work or a major decision: dab MIND on the temples and wrists. Touch the lips with Dior #100 and speak only with clarity.", vi: "Trước buổi làm việc sâu hay quyết định trọng đại: chấm MIND vào thái dương và cổ tay. Thoa Dior #100 để khẩu khí dứt khoát, chuẩn xác." },
  },
};

export const capsuleFor = (lacking: Wx): Capsule => CAPSULES[CAPSULE_FOR_LACKING[lacking]];
