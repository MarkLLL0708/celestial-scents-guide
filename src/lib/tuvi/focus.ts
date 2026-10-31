/** Life-goal wording for the post-reading scent and lip pair: names the concrete benefit, not a vague objective. */
export type Focus = "love" | "work" | "money";
const EL_EN: Record<string, string> = { Wood: "growth", Fire: "warmth and presence", Earth: "steadiness", Metal: "clear boundaries", Water: "calm and flow" };
const EL_VI: Record<string, string> = { Wood: "sự phát triển", Fire: "sự ấm áp và sức hút", Earth: "sự vững vàng", Metal: "ranh giới rõ ràng", Water: "sự bình tĩnh, mềm mại" };

export function focusLine(focus: Focus, lang: "en" | "vi", scent: string, lip: string, element: string): string {
  const q = lang === "vi" ? EL_VI[element] ?? "sự cân bằng" : EL_EN[element] ?? "balance";
  if (lang === "vi") {
    if (focus === "love") return `Lá số cho thấy khi có khúc mắc, bạn dễ thu mình và im lặng. ${scent} cùng son ${lip} mang thêm ${q}, giúp bạn mở lời trước, gần gũi hơn với người thương thay vì để khoảng cách kéo dài.`;
    if (focus === "work") return `Giai đoạn 2027–2028 bạn cần bước ra phía trước để nắm cơ hội. ${scent} cùng son ${lip} bổ sung ${q}, giúp bạn tự tin, có sức thuyết phục khi gặp cấp trên, khách hàng hay đối tác mới.`;
    return `Lá số cho thấy tiền dễ hao vì cả nể, cho mượn hoặc hùn vốn chưa rõ ràng. ${scent} cùng son ${lip} mang lại ${q}, nhắc bạn tỉnh táo và dứt khoát nói "không" trước lời đề nghị tài chính rủi ro.`;
  }
  if (focus === "love") return `Your chart shows you tend to go quiet and pull back when things get tense. ${scent} with ${lip} adds ${q}, making it easier to speak first and feel close to your partner instead of letting distance grow.`;
  if (focus === "work") return `2027–2028 asks you to step forward and take opportunities. ${scent} with ${lip} adds ${q}, so you come across confident and persuasive with bosses, clients and new partners.`;
  return `Your chart shows money leaking through soft-hearted loans and vague deals. ${scent} with ${lip} brings ${q}, helping you stay clear-headed and say a firm "no" to risky money offers.`;
}
