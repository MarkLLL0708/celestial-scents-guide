/**
 * Palm reading rulebook, ported from dososo/blcaptain-shouxiang (Apache-2.0, © BLCaptain / 爆裂队长NEXT).
 * 31 fixed rules: a rule fires only when the scanned feature is clear/partial and carries every listed tag.
 * Text is a faithful Vietnamese/English rendering; scores and attention weights are unchanged from the source.
 */
export type Element = "wood" | "fire" | "earth" | "metal" | "water";
export type Index = "career" | "wealth" | "love" | "romance" | "health";
export type Status = "clear" | "partial" | "unclear" | "absent";

/** Every feature the scanner must report, with the only tags that can match a rule. */
export const FEATURE_TAGS = {
  heart: ["long", "ends-index-middle", "rises-to-index", "fine-crossings", "many-branches"],
  head: ["joined-life", "medium", "long", "gentle-slope", "fades-at-end"],
  life: ["wide-arc", "mid-crossings", "ends-mid-base"],
  fate: ["starts-center", "broken", "stops-short", "reaches-finger"],
  health: ["touches-heart"],
  shape: ["oblong", "square", "thick", "thin", "fine-lines", "short-fingers", "long-fingers"],
  center: ["hollow-center"],
  color: ["ruddy", "pale", "yellowish", "red-edges"],
  venus: ["full"],
  moon: ["full"],
  kan: ["reddish"],
  xun: ["fuller", "even-full", "flat", "sunken"],
  li: ["fuller", "even-full", "flat", "sunken"],
  kun: ["fuller", "even-full", "flat", "sunken"],
  thumb: ["thick-long", "wide-angle"],
  pinky: ["splayed"],
  fingers: ["smooth-knuckles", "knotty-knuckles", "round-tips", "pointed-tips"],
  print: ["whorl"],
  wrist: ["two-clear"],
} as const;
export type FeatureId = keyof typeof FEATURE_TAGS;
export const FEATURE_IDS = Object.keys(FEATURE_TAGS) as FeatureId[];

export const FEATURE_NAMES: Record<FeatureId, { vi: string; en: string }> = {
  heart: { vi: "Đường Tâm Đạo", en: "Heart line" },
  head: { vi: "Đường Trí Đạo", en: "Head line" },
  life: { vi: "Đường Sinh Đạo", en: "Life line" },
  fate: { vi: "Đường Sự Nghiệp", en: "Fate line" },
  health: { vi: "Đường Sức Khỏe", en: "Health line" },
  shape: { vi: "Hình bàn tay", en: "Palm shape" },
  center: { vi: "Lòng bàn tay", en: "Palm centre" },
  color: { vi: "Khí sắc bàn tay", en: "Palm colour" },
  venus: { vi: "Gò Kim Tinh", en: "Mount of Venus" },
  moon: { vi: "Gò Nguyệt", en: "Mount of Moon" },
  kan: { vi: "Cung Khảm", en: "Kan palace (palm base)" },
  xun: { vi: "Cung Tốn", en: "Xun palace" },
  li: { vi: "Cung Ly", en: "Li palace" },
  kun: { vi: "Cung Khôn", en: "Kun palace" },
  thumb: { vi: "Ngón cái", en: "Thumb" },
  pinky: { vi: "Ngón út", en: "Little finger" },
  fingers: { vi: "Bốn ngón tay", en: "Four fingers" },
  print: { vi: "Vân tay ngón giữa", en: "Middle fingertip print" },
  wrist: { vi: "Vòng cổ tay", en: "Wrist lines" },
};

export interface Rule {
  id: string;
  feature: FeatureId;
  tags: string[];
  clearOnly?: boolean;
  theme: Index | "overall";
  scores: Partial<Record<Index, number>>;
  focus?: { key: FocusKey; weight: number };
  short: { vi: string; en: string };
  text: { vi: string; en: string };
}
export type FocusKey = "love-worry" | "sleep" | "overwork" | "switch" | "stomach" | "overthinking" | "heat" | "back" | "leak";
export const FOCUS_NAMES: Record<FocusKey, { vi: string; en: string; theme: Index }> = {
  "love-worry": { vi: "Nội tâm tình cảm", en: "Unspoken feelings", theme: "love" },
  sleep: { vi: "Giấc ngủ", en: "Sleep", theme: "health" },
  overwork: { vi: "Gánh vác quá sức", en: "Overextending", theme: "health" },
  switch: { vi: "Đổi hướng sự nghiệp", en: "Career switch", theme: "career" },
  stomach: { vi: "Tỳ vị, giờ giấc", en: "Stomach & routine", theme: "health" },
  overthinking: { vi: "Lo nghĩ nhiều", en: "Overthinking", theme: "health" },
  heat: { vi: "Nóng trong, nhiệt", en: "Inner heat", theme: "health" },
  back: { vi: "Lưng, chân vì ngồi lâu", en: "Back & legs from sitting", theme: "health" },
  leak: { vi: "Hao tài vì nể nang", en: "Money leaking to others", theme: "wealth" },
};

const r = (id: string, feature: FeatureId, tags: string[], theme: Rule["theme"], scores: Rule["scores"], shortVi: string, shortEn: string, vi: string, en: string, focus?: Rule["focus"], clearOnly?: boolean): Rule =>
  ({ id, feature, tags, theme, scores, short: { vi: shortVi, en: shortEn }, text: { vi, en }, focus, clearOnly });

export const RULES: Rule[] = [
  r("H01", "heart", ["long", "ends-index-middle"], "love", { love: 10, romance: 2 }, "Chung tình, đã chọn là không đổi", "Loyal — once chosen, never swapped",
    "Bạn thuộc kiểu đã định là chung tình. Không dễ rung động, nhưng một khi xác lập quan hệ thì đặt người đó vào kế hoạch dài hạn. Chọn bạn đời nhìn nhân phẩm, nhìn độ tin cậy — lời ngọt vô dụng với bạn.",
    "Once you commit, you stay. You are slow to fall, but a confirmed partner goes straight into your long-term plans. You judge character and reliability; sweet talk does nothing for you."),
  r("H02", "heart", ["fine-crossings"], "love", { love: -3 }, "Để bụng, ngoài miệng không nói", "Cares deeply, says little",
    "Ngoài miệng không nói, trong lòng rất để ý phản hồi của người kia, một câu nói có thể nghĩ cả nửa ngày. Những nút thắt trong tình cảm phần lớn đến từ điều chưa nói ra.",
    "You say little but weigh every reaction — one remark can occupy you for half a day. Most knots in your relationships come from what was left unsaid.", { key: "love-worry", weight: 2 }),
  r("H03", "heart", ["rises-to-index"], "romance", { romance: 3 }, "Trước lạnh sau ấm, càng gần càng nồng", "Cool at first, warmer with time",
    "Cách thể hiện tình cảm là trước lạnh sau nóng: mới quen không lộ, thân rồi mới mở lòng, càng ở lâu càng ấm, hậu vị bền.",
    "Your affection starts cool and warms up: guarded at first, open once close, and stronger the longer it lasts."),
  r("H04", "heart", ["many-branches"], "love", { romance: 4, love: -2 }, "Tâm tư tinh tế, đào hoa nhiều nhánh", "Sensitive, many admirers",
    "Tình cảm tinh tế, dễ cảm động, người đến người đi quanh bạn nhiều. Cái lợi là không thiếu duyên, cái khó là chọn hoa mắt, khó định.",
    "Sensitive and easily moved, with plenty of people coming and going. You never lack chances — the hard part is settling on one.", { key: "love-worry", weight: 1 }),
  r("M01", "head", ["joined-life"], "career", { career: 3, wealth: 3 }, "Mưu tính rồi mới động, không chạy theo đám đông", "Plans first, never follows the herd",
    "Làm việc nhìn rõ rồi mới ra tay, không đánh trận không chuẩn bị. Thời trẻ chắc hơn xông, khó bị lừa, không thích a dua theo phong trào.",
    "You look before you leap and never fight an unprepared battle. Steady over reckless when young, hard to fool, immune to hype."),
  r("M02", "head", ["medium", "gentle-slope"], "career", { career: 7 }, "Thực tế pha tưởng tượng, hợp đào sâu", "Practical with imagination — built to specialise",
    "Đầu óc là sự dung hòa giữa thực tế và tưởng tượng: ý tưởng chạm đất được. Hợp đào thật sâu một nghề, một lĩnh vực — càng về sau càng đáng giá.",
    "Your mind balances practicality and imagination; your ideas land. Go deep into one craft or field — it grows more valuable every year."),
  r("M03", "head", ["fades-at-end"], "health", { health: -4 }, "Nghĩ nhiều thì ngủ không yên", "Thinks too much, sleeps too little",
    "Việc nhiều là dễ tự hao tổn, đêm đầu óc không chịu dừng — giấc ngủ là điểm yếu của bạn.",
    "When work piles up you drain yourself; at night your mind will not switch off. Sleep is your weak point.", { key: "sleep", weight: 2 }),
  r("M04", "head", ["long"], "career", { career: 8 }, "Nhìn xa, có khí phách", "Thinks far ahead, bold",
    "Suy nghĩ xa, dám bố cục dài hạn, có khí phách dẫn dắt người khác.",
    "You think far ahead, dare to play the long game and have the nerve to lead."),
  r("L01", "life", ["wide-arc"], "health", { health: 8, love: 2, romance: 3 }, "Nền tảng sung, gánh được việc", "Strong reserves, carries the load",
    "Tinh lực dồi dào, hồi phục nhanh, là thể chất gánh được việc — mệt ngủ một giấc là lại sức. Tính thích náo nhiệt, trọng ăn uống, thương gia đình, quanh mình luôn có người.",
    "Deep reserves and fast recovery — one night's sleep and you are back. You love company, good food and family, and are rarely alone."),
  r("L02", "life", ["mid-crossings"], "health", { health: -4 }, "Trung niên lo toan, gánh thay người khác", "Midlife worries, carrying others",
    "Giai đoạn trung niên nhiều chuyện phải lo, thường là gánh thay người khác; thân thể dễ bị vắt kiệt, vượt qua nhờ một sức bền bỉ.",
    "Midlife brings many worries, often other people's; your body gets overdrawn and you pull through on sheer stamina.", { key: "overwork", weight: 2 }),
  r("L03", "life", ["ends-mid-base"], "health", { health: 2 }, "Về già trở về cội rễ", "Later life returns to the roots",
    "Nửa sau đời trọng tâm quay về gia đình và nền móng, tuổi già vững, giữ được.",
    "In the second half of life your focus returns to home and foundations; your later years are stable and secure."),
  r("F01", "fate", ["starts-center"], "career", { career: 4 }, "Nửa đường khởi thế, tự lực", "Rises midway, self-made",
    "Sự nghiệp là nửa đường khởi thế: thời trẻ từng đổi hướng, thử nhiều thứ, thật sự định hình quanh tuổi 30. Tự mình mò ra, không nhờ nhà trải đường.",
    "Your career rises midway: you changed direction and tried much early on, and settle around thirty. Self-made, not paved by family."),
  r("F02", "fate", ["broken"], "career", { career: -2 }, "Giữa đường đổi một lần đường đua", "One mid-course switch",
    "Giữa chừng sẽ đổi một lần ngành hoặc nền tảng. Lúc đổi lòng hoảng, đổi xong lại thuận hơn — bước này không tránh được, cũng không cần tránh.",
    "Midway you will switch field or platform once. It feels frightening, and afterwards things run smoother — you cannot avoid this step, and need not.", { key: "switch", weight: 1 }),
  r("F03", "fate", ["stops-short"], "career", { career: -1 }, "Đoạn cuối phải tự bù", "The last stretch is yours to build",
    "Nhân Tướng Biên viết: vạch dọc thẳng lên tận gốc ngón mới là mưu sự thuận toại. Đường của bạn chưa chạm gốc ngón — không phải số đẩy một mạch, đoạn cuối phải tự bù, thành nhờ đầu tư dài hạn chứ không nhờ một cú may.",
    "Classical texts say a fate line reaching the finger means plans go smoothly. Yours stops short: no free ride — success comes from long-term investment, not one lucky break."),
  r("F04", "fate", ["reaches-finger"], "career", { career: 8 }, "Mưu sự thuận toại", "Plans go smoothly",
    "Nhân Tướng Biên viết vạch dọc thẳng lên ngón là mưu sự thuận toại: việc muốn làm đẩy được, ít đi đường vòng.",
    "Classical texts: a fate line running straight to the finger means plans go smoothly — what you push, moves.", undefined, true),
  r("S01", "health", [], "health", { health: -5 }, "Dạ dày và giờ giấc báo động trước", "Stomach and routine warn first",
    "Tín hiệu cơ thể xuất hiện đầu tiên ở tỳ vị và nhịp sinh hoạt: ăn uống thất thường, thức khuya là dạ dày và tinh thần báo động ngay. Sách cận đại xem đường này luôn cho rằng không có tốt hơn có.",
    "Your body warns through the stomach and daily rhythm first: irregular meals or late nights and both gut and mood protest.", { key: "stomach", weight: 2 }),
  r("S02", "health", ["touches-heart"], "wealth", { wealth: 3 }, "Tiền đi theo nhân mạch", "Money follows your network",
    "Có trường phái gọi đường chạy tới dưới ngón út là tài tuyến: tiền theo nhân mạch và tài ăn nói mà đến, giới thiệu mối, làm nghề tay trái dễ có thu.",
    "Some schools call this the money line: income follows your network and your tongue — referrals and side work pay you."),
  r("P01", "shape", ["oblong", "thick"], "career", { career: 5, wealth: 4 }, "Nền dày, làm lớn dần", "Thick base, grows steadily",
    "Thần Tướng Toàn Biên · Luận Thủ: bàn tay dài mà dày là quý. Nền móng dày, làm việc chắc, chịu mài giũa — cách cục làm lớn dần, không phải hoa quỳnh sớm nở tối tàn.",
    "Classical text: a long, thick palm is noble. A solid base that withstands pressure — you grow steadily rather than flash and fade."),
  r("P02", "shape", ["fine-lines"], "wealth", { wealth: 8, health: -1 }, "Tiền tụ được", "Money that stays",
    "Thần Tướng Toàn Biên · Tướng Tam Chủ: vân chỉ dày mịn thì tài lộc tụ. Tiền của bạn tích từng chút, không nhờ phất một đêm; giữ được chính là tài vận của bạn. Dân gian còn nói người nhiều chỉ nhỏ thì tinh tế, hay lo.",
    "Classical text: dense fine lines gather fortune. You build wealth bit by bit, not overnight; keeping it is your luck. Folk lore adds: such people worry a lot.", { key: "overthinking", weight: 1 }),
  r("P03", "shape", ["short-fingers"], "career", { career: 3 }, "Nghĩ là làm", "Thinks it, does it",
    "Phái hành động: nghĩ là làm, sức thực thi mạnh hơn mơ mộng; nhược điểm là nóng, dễ chê người khác chậm.",
    "A doer: you act on ideas immediately; the downside is impatience with slower people."),
  r("C01", "center", ["hollow-center"], "wealth", { wealth: 5 }, "Lòng bàn tay tụ tài", "A palm that holds money",
    "Luận Thủ: bốn bề đầy mà giữa trũng thì giàu có. Lòng bàn tay như cái chén nhỏ, dân gian gọi là tay tụ tài: giữ được tiền, vào nhiều hơn ra.",
    "Classical text: raised edges with a hollow centre means wealth. A cupped palm keeps money — more comes in than goes out."),
  r("K01", "color", ["ruddy"], "overall", { career: 3, wealth: 3, health: 2 }, "Khí huyết vượng, sắc vinh quý", "Strong vitality, a noble colour",
    "Luận Thủ: bàn tay đỏ như son là vinh quý, bàn tay nhuận là phú quý. Khí huyết vượng, nội lực đủ, càng bận càng có tinh thần.",
    "Classical text: a palm red as cinnabar is honoured, a moist palm is wealthy. Strong vitality — the busier you are, the brighter."),
  r("K02", "color", ["red-edges"], "health", { health: -6 }, "Hỏa khí thiên vượng", "Running hot",
    "Gốc ngón cái, cạnh ngón út và gốc bàn tay đỏ hơn là hỏa vượng, nóng trong. Nửa năm này cần phòng nhiệt nhất: nhiệt miệng, đau họng, ngủ nông, huyết áp cao, rượu hại gan.",
    "Red at the thumb base, little-finger edge and palm base signals inner heat. Watch for mouth ulcers, sore throat, light sleep, blood pressure and alcohol this half-year.", { key: "heat", weight: 3 }),
  r("V01", "venus", ["full"], "romance", { romance: 6, love: 2 }, "Nhân duyên nồng, duyên khác giới không tệ", "Warm and well liked",
    "Gò Kim Tinh đầy đặn: người nồng hậu, có hơi ấm đời thường, duyên khác giới không tệ, dễ được xem là người đáng tin cậy.",
    "A full Mount of Venus: warm and down-to-earth, attractive to others and often seen as the dependable one."),
  r("N01", "moon", ["full"], "career", { career: 2 }, "Trực giác chuẩn, có vận đi xa", "Sharp intuition, travel luck",
    "Gò Nguyệt đầy: trực giác chuẩn, nhiều ý tưởng, hợp việc cần sáng tạo; còn có vận đi xa, đổi thành phố.",
    "A full Mount of Moon: sharp intuition and ideas, suited to creative work, with luck for travel or a move."),
  r("Q01", "kan", ["reddish"], "health", { health: -2 }, "Nền vượng, phần dưới dễ mỏi", "Strong roots, tired lower body",
    "Gốc bàn tay là Cung Khảm, quản nền móng, nối với eo và chân. Ửng đỏ là gốc vượng, nhưng ngồi lâu dễ mỏi lưng, nặng chân.",
    "The palm base is the Kan palace, tied to roots, back and legs. Reddish means strong roots, but long sitting brings a sore back and heavy legs.", { key: "back", weight: 1 }),
  r("T01", "thumb", ["thick-long", "wide-angle"], "wealth", { career: 3, wealth: -3 }, "Có chủ kiến, ra tay hào phóng", "Decisive and generous",
    "Chủ kiến mạnh, ra tay hào phóng, bạn bè gặp nạn là móc ví trước. Đây là nhân duyên tốt của bạn, cũng là lỗ hổng hao tài lớn nhất.",
    "Strong-willed and generous — first to pay when a friend is in trouble. That is your charm and your biggest money leak.", { key: "leak", weight: 2 }),
  r("X01", "pinky", ["splayed"], "career", { career: 2, love: -1 }, "Nói thẳng, ghét bị quản", "Blunt, hates being managed",
    "Nói thẳng, ghét bị quản, tự làm chủ thì ra việc nhất, bị kè kè giám sát lại kém.",
    "Blunt and allergic to supervision — you perform best as your own boss."),
  r("G01", "fingers", ["smooth-knuckles"], "career", { career: 2 }, "Phản ứng nhanh, quyết bằng trực giác", "Quick, intuitive decisions",
    "Phản ứng nhanh, quyết bằng trực giác, học cái mới nhanh; Luận Thủ nói đốt ngón thô như đốt tre là không tốt — bạn không thuộc loại đó.",
    "Quick to react, decides on instinct and learns fast; classical texts frown on bamboo-knot knuckles — yours are not."),
  r("D01", "print", ["whorl"], "wealth", { wealth: 2 }, "Ngón giữa một vân xoáy, giữ được", "A whorl that holds",
    "Tướng thư Trung Hoa xem vân xoáy trên đầu ngón là cát tướng; dân gian nói xoáy là gom giữ được, chủ có định lực.",
    "Classical texts call a fingertip whorl auspicious; folk lore says it holds things together — steadiness."),
  r("W01", "wrist", ["two-clear"], "health", { health: 3 }, "Nền tảng không tệ", "Solid constitution",
    "Hai vòng cổ tay rõ và liền, sách cận đại xem là nền tảng sức khỏe không tệ.",
    "Two clear, unbroken wrist lines — modern palmistry reads a solid constitution."),
];

/** Five-element hand weights (source: 五行手型.权重). */
export const ELEMENT_WEIGHTS: Array<{ feature: FeatureId; tag: string; el: Partial<Record<Element, number>> }> = [
  { feature: "shape", tag: "oblong", el: { wood: 1, earth: 1 } },
  { feature: "shape", tag: "square", el: { metal: 2, earth: 1 } },
  { feature: "shape", tag: "thick", el: { earth: 3, water: 1 } },
  { feature: "shape", tag: "thin", el: { wood: 2, metal: 1 } },
  { feature: "shape", tag: "fine-lines", el: { water: 2 } },
  { feature: "shape", tag: "short-fingers", el: { fire: 1, earth: 1 } },
  { feature: "shape", tag: "long-fingers", el: { wood: 2, water: 1 } },
  { feature: "color", tag: "ruddy", el: { fire: 4 } },
  { feature: "color", tag: "pale", el: { metal: 3 } },
  { feature: "color", tag: "yellowish", el: { earth: 3 } },
  { feature: "fingers", tag: "smooth-knuckles", el: { water: 1, earth: 1 } },
  { feature: "fingers", tag: "knotty-knuckles", el: { wood: 2 } },
  { feature: "fingers", tag: "round-tips", el: { water: 1, earth: 1 } },
  { feature: "fingers", tag: "pointed-tips", el: { fire: 2 } },
  { feature: "thumb", tag: "thick-long", el: { earth: 1, metal: 1 } },
];

export const ELEMENT_NAMES: Record<Element, { vi: string; en: string; nature: { vi: string; en: string } }> = {
  metal: { vi: "Kim", en: "Metal", nature: { vi: "vuông vức, trọng nguyên tắc, nói một là một", en: "principled — your word is final" } },
  wood: { vi: "Mộc", en: "Wood", nature: { vi: "dẻo dai, ham học, càng lớn càng vươn cao", en: "resilient and studious, always growing" } },
  water: { vi: "Thủy", en: "Water", nature: { vi: "linh hoạt, tinh tế, tùy cơ ứng biến", en: "flexible and perceptive, adapts on the fly" } },
  fire: { vi: "Hỏa", en: "Fire", nature: { vi: "nóng, nhanh, hành động mạnh, có xung lực", en: "hot, fast and driven" } },
  earth: { vi: "Thổ", en: "Earth", nature: { vi: "vững, dày, gánh được, đáng tin", en: "steady, solid and dependable" } },
};

/** Fortune slip per main+second element (source: 五行手型.签). */
export const SLIPS: Record<string, { vi: string; en: string }> = {
  "earth-fire": { vi: "Hỏa Thổ tương sinh · Tay dày tụ tài", en: "Fire feeds Earth · A thick palm gathers wealth" },
  "fire-earth": { vi: "Hỏa vượng Thổ dày · Càng bận càng vượng", en: "Strong Fire, deep Earth · Busier means richer" },
  "earth-water": { vi: "Thổ dày tàng Thủy · Giữ gốc mà linh hoạt", en: "Earth holds Water · Steady yet supple" },
  "earth-metal": { vi: "Thổ dày sinh Kim · Tướng giàu chậm mà chắc", en: "Earth breeds Metal · Slow, sure wealth" },
  "earth-wood": { vi: "Mộc khai Thổ dày · Bén rễ thành rừng", en: "Wood opens Earth · Roots become a forest" },
  "fire-wood": { vi: "Mộc Hỏa thông minh · Tài khí lộ ra", en: "Wood lights Fire · Talent shines" },
  "fire-metal": { vi: "Hỏa luyện chân Kim · Trải việc thành khí", en: "Fire forges Metal · Tested into greatness" },
  "fire-water": { vi: "Thủy Hỏa ký tế · Cương nhu tương tế", en: "Water and Fire balanced · Firm and gentle" },
  "metal-earth": { vi: "Kim đắc Thổ sinh · Vững mà có thành", en: "Metal fed by Earth · Steady success" },
  "metal-water": { vi: "Kim bạch Thủy thanh · Thông minh biết giữ", en: "Clear Metal, pure Water · Clever and careful" },
  "metal-wood": { vi: "Kim Mộc tương thành · Có góc có cạnh", en: "Metal shapes Wood · Sharp-edged" },
  "metal-fire": { vi: "Chân Kim gặp Hỏa · Càng mài càng sáng", en: "True Metal meets Fire · Polished by pressure" },
  "wood-water": { vi: "Thủy nhuận Mộc tú · Học mà thành", en: "Water nourishes Wood · Learning pays" },
  "wood-fire": { vi: "Mộc Hỏa thông minh · Tài khí lộ ra", en: "Wood lights Fire · Talent shines" },
  "wood-earth": { vi: "Mộc trồng Thổ dày · Rễ sâu lá tốt", en: "Wood in deep Earth · Deep roots, full leaves" },
  "wood-metal": { vi: "Gỗ tốt gặp rìu · Cắt tỉa thành tài", en: "Good timber meets the axe · Shaped into worth" },
  "water-metal": { vi: "Kim sinh lệ Thủy · Khéo léo tụ tài", en: "Metal breeds Water · Deft hands gather wealth" },
  "water-wood": { vi: "Thủy sinh Mộc vượng · Hậu vận mạnh", en: "Water feeds Wood · Strong later years" },
  "water-earth": { vi: "Thủy về trong Thổ · Nước chảy dài lâu", en: "Water in Earth · A long steady stream" },
  "water-fire": { vi: "Thủy Hỏa ký tế · Cương nhu tương tế", en: "Water and Fire balanced · Firm and gentle" },
};

/** Monthly relation from the hand element (source: 十神). */
export type MonthKind = "wealth" | "mentor" | "pressure" | "leak" | "expression";
export const MONTH_KINDS: Record<MonthKind, { grade: "good" | "even" | "caution"; vi: string; en: string; textVi: string; textEn: string; doVi: string; doEn: string; avoidVi: string; avoidEn: string }> = {
  wealth: { grade: "good", vi: "Tháng Vượng Tài", en: "Money month", textVi: "Tiền vào tay được — hợp thu nợ, đàm giá, xin tăng lương.", textEn: "Money comes in — collect, negotiate prices, ask for a raise.", doVi: "Thu tiền, đàm phán, chốt đơn", doEn: "Collect, negotiate, close deals", avoidVi: "Chê tiền ít mà bỏ", avoidEn: "Turning down small money" },
  mentor: { grade: "good", vi: "Tháng Quý Nhân", en: "Mentor month", textVi: "Có người kéo bạn một tay — bề trên, sếp, bạn cũ đều có thể trao cơ hội.", textEn: "Someone pulls you up — elders, bosses or old friends bring openings.", doVi: "Nhờ việc, học, thi chứng chỉ, gặp bề trên", doEn: "Ask for help, study, meet elders", avoidVi: "Giữ sĩ diện không mở lời", avoidEn: "Being too proud to ask" },
  pressure: { grade: "caution", vi: "Tháng Áp Lực", en: "Pressure month", textVi: "Công việc thêm gánh, bị đánh giá, cơ thể cũng căng theo.", textEn: "More load and scrutiny at work; your body tightens too.", doVi: "Làm đúng quy trình, ngủ sớm, khám sức khỏe", doEn: "Stick to process, sleep early, check-ups", avoidVi: "Cãi cấp trên, thức trắng", avoidEn: "Fighting the boss, all-nighters" },
  leak: { grade: "caution", vi: "Tháng Hao Tài", en: "Money-leak month", textVi: "Nhân tình, cho vay, chia tiền hùn hạp dễ thất thoát nhất; cạnh tranh đồng trang lứa cũng nhiều.", textEn: "Favours, loans and partnership splits leak money most; peer rivalry rises.", doVi: "Ghi sổ, viết rõ chia chác", doEn: "Keep accounts, put splits in writing", avoidVi: "Đứng ra bảo lãnh, cho vay lớn", avoidEn: "Guaranteeing or lending big" },
  expression: { grade: "even", vi: "Tháng Biểu Đạt", en: "Expression month", textVi: "Nhiều ý tưởng, muốn tiêu tiền hưởng thụ, nói năng cũng dễ gắt.", textEn: "Full of ideas and urges to spend; your words run sharp.", doVi: "Làm nội dung, bàn hợp tác, đi chơi", doEn: "Create, pitch partnerships, travel", avoidVi: "Mua sắm bốc đồng, cãi nơi đông người", avoidEn: "Impulse buys, public arguments" },
};

/** Three life periods by palm palace (source: 相三主). */
export const STAGES: Array<{ feature: "xun" | "li" | "kun"; span: string; vi: string; en: string; text: Record<string, { vi: string; en: string }> }> = [
  { feature: "xun", span: "0–25", vi: "Sơ chủ · Cung Tốn", en: "Early years · Xun palace", text: {
    fuller: { vi: "Thiếu niên đắc lực: gia đình, bề trên đỡ được, nền học thuận.", en: "Supported youth: family and elders back you, studies go well." },
    "even-full": { vi: "Thiếu niên bình ổn: nhà cho không nhiều không ít, chủ yếu tự lực.", en: "Steady youth: moderate family help, mostly self-driven." },
    flat: { vi: "Thiếu niên bình đạm: khởi đầu tự lực, hiểu chuyện sớm.", en: "Plain youth: you start on your own and mature early." },
    sunken: { vi: "Thiếu niên có thăng trầm: sớm vất vả, thành việc muộn hơn bạn bè một bước.", en: "Bumpy youth: early hardship, success a step later than peers." } } },
  { feature: "li", span: "26–50", vi: "Trung chủ · Cung Ly", en: "Middle years · Li palace", text: {
    fuller: { vi: "Trung niên hưng phát: sau tuổi 25–30 một mạch đi lên.", en: "Midlife boom: a steady climb after your late twenties." },
    "even-full": { vi: "Trung niên vững tiến: mỗi bước một bậc.", en: "Midlife progress: one step at a time." },
    flat: { vi: "Trung niên thăng trầm nằm trong tay bạn: đất bằng dựng lầu, sống bằng bản lĩnh.", en: "Midlife is in your hands: building from flat ground on skill." },
    sunken: { vi: "Trung niên có thành có bại: một hai lần lên xuống lớn, vượt qua là vững.", en: "Midlife rises and falls: one or two big swings, then stability." } } },
  { feature: "kun", span: "51–75", vi: "Mạt chủ · Cung Khôn", en: "Later years · Kun palace", text: {
    fuller: { vi: "Vãn vận vượng: càng về sau càng tốt, tuổi già có phúc.", en: "Strong late luck: better with age, a blessed old age." },
    "even-full": { vi: "Tuổi già bình thuận: giữ được, không phải lo.", en: "Smooth later years: secure and untroubled." },
    flat: { vi: "Tuổi già bình đạm: sống bằng nền tích lũy nửa đời trước.", en: "Plain later years: living on what you built earlier." },
    sunken: { vi: "Tuổi già cần để lại đường lui: sớm dành dụm tiền dưỡng lão.", en: "Plan ahead for later years: save for retirement early." } } },
];
