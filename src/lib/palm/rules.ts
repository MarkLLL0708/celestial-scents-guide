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
  r("H01", "heart", ["long", "ends-index-middle"], "love", { love: 10, romance: 2 }, "Chung tình đến cố chấp", "Loyal to the point of stubborn",
    "Tâm Đạo dài, dừng giữa ngón trỏ và ngón giữa: bạn không yêu kiểu thử. Đã chọn là đặt người đó vào cả kế hoạch đời mình. Lời ngọt không mua được bạn — chỉ sự đáng tin mới giữ được bạn. Quy tắc: chọn chậm, nhưng chọn rồi thì đừng để ai thử lòng bạn.",
    "A long heart line ending between index and middle finger: you do not love on trial. Once chosen, that person is written into your whole life plan. Sweet talk buys nothing — only reliability holds you. Rule: choose slowly, and once chosen, let no one test you."),
  r("H02", "heart", ["fine-crossings"], "love", { love: -3 }, "Để bụng, im lặng là vũ khí", "Holds it in — silence is the weapon",
    "Vạch nhỏ cắt ngang Tâm Đạo: miệng không nói, trong lòng ghi sổ từng câu. Một lời vô ý của người kia bạn nghĩ cả nửa ngày. Tình cảm của bạn không đổ vì cãi nhau — mà đổ vì những điều không chịu nói ra. Quy tắc: nói trong ngày, đừng để qua đêm.",
    "Fine lines crossing the heart line: you say nothing and record every word. One careless remark occupies you for half a day. Your relationships never break from fights — they break from what stays unsaid. Rule: say it the same day; never let it sleep.", { key: "love-worry", weight: 2 }),
  r("H03", "heart", ["rises-to-index"], "romance", { romance: 3 }, "Lạnh trước, nóng sau", "Cold first, fire later",
    "Tâm Đạo vươn lên ngón trỏ: người mới gặp thấy bạn khó gần, người ở lâu mới biết bạn nồng hậu. Bạn không cho ai đi tắt vào lòng mình. Ai chịu được giai đoạn lạnh ban đầu, người đó giữ được bạn cả đời.",
    "A heart line rising to the index: strangers find you distant; those who stay discover the warmth. Nobody takes a shortcut into your heart. Whoever survives your cold opening keeps you for life."),
  r("H04", "heart", ["many-branches"], "love", { romance: 4, love: -2 }, "Đào hoa nhiều nhánh, khó định một", "Many admirers, hard to settle",
    "Tâm Đạo nhiều nhánh: duyên đến không thiếu, người quanh bạn đến rồi đi. Đó không phải phúc — đó là phép thử. Cái hại của bạn không phải thiếu người yêu, mà là chọn hoa mắt rồi để lỡ người thật lòng. Quy tắc: thấy người đáng tin thì dừng chọn.",
    "A branching heart line: admirers never run short. That is not a blessing — it is a test. Your danger is not loneliness but dazzled choosing that loses the one who meant it. Rule: when you find the reliable one, stop shopping.", { key: "love-worry", weight: 1 }),
  r("M01", "head", ["joined-life"], "career", { career: 3, wealth: 3 }, "Tính rồi mới đánh", "Calculates, then strikes",
    "Trí Đạo khởi chung với Sinh Đạo: bạn không bao giờ đánh trận không chuẩn bị. Phong trào đến, người khác lao vào — bạn đứng nhìn, và thường bạn đúng. Khó lừa bạn, nhưng bạn dễ chậm mất thời cơ. Quy tắc: khi đã tính xong, ra tay ngay.",
    "Head line starting joined to the life line: you never fight unprepared. When a craze hits, others rush in — you watch, and you are usually right. You are hard to fool but easy to be late. Rule: once the sums are done, move at once."),
  r("M02", "head", ["medium", "gentle-slope"], "career", { career: 7 }, "Đầu óc để làm chuyên gia", "A mind built to be the expert",
    "Trí Đạo vừa, dốc nhẹ: thực tế mà có tưởng tượng — ý tưởng của bạn chạm đất được. Bạn không sinh ra để làm đủ thứ; bạn sinh ra để đào sâu một nghề tới mức không ai thay được. Càng về sau, giá của bạn càng cao.",
    "A medium head line with a gentle slope: practical yet imaginative — your ideas land. You were not made to do everything; you were made to go so deep into one craft that nobody can replace you. Your price rises with every year."),
  r("M03", "head", ["fades-at-end"], "health", { health: -4 }, "Đầu không tắt, giấc không yên", "A mind that won't switch off",
    "Trí Đạo mờ dần ở cuối: việc dồn là bạn tự rút cạn mình. Đêm nằm xuống, đầu vẫn chạy tiếp. Giấc ngủ là tử huyệt của bạn — mất ngủ một tuần là quyết định sai một tháng. Quy tắc: không quyết việc lớn sau 10 giờ đêm.",
    "A head line fading at the end: when work piles up you drain yourself; lying down, your mind keeps running. Sleep is your weak point — a week without it means a month of bad calls. Rule: no big decisions after 10 pm.", { key: "sleep", weight: 2 }),
  r("M04", "head", ["long"], "career", { career: 8 }, "Nhìn xa, có khí phách cầm quân", "Long vision, born to lead",
    "Trí Đạo dài: bạn nhìn ba bước khi người khác nhìn một. Dám bày cục dài hạn, có khí phách dẫn người. Điểm phải giữ: đừng khinh người chậm — quân của bạn cần thời gian để theo kịp bạn.",
    "A long head line: you see three moves while others see one. You dare to play long and have the nerve to lead. Guard this: do not despise the slow — your people need time to catch up."),
  r("L01", "life", ["wide-arc"], "health", { health: 8, love: 2, romance: 3 }, "Sinh lực dày, gánh được việc nặng", "Deep reserves, built to carry weight",
    "Sinh Đạo vòng rộng ôm lấy gò ngón cái: thể chất gánh việc, mệt ngủ một giấc là hồi. Bạn trọng ăn uống, thương nhà, quanh mình luôn đông người. Chính vì khỏe, bạn hay ôm việc của người khác. Quy tắc: sức dày không có nghĩa là phải gánh hộ cả thiên hạ.",
    "A wide life line arcing round the thumb mount: a body built to carry load — one night's sleep and you are back. You love food, family and full rooms. Because you are strong, you take on everyone's work. Rule: deep reserves do not mean carrying the world."),
  r("L02", "life", ["mid-crossings"], "health", { health: -4 }, "Trung niên gánh thay người khác", "Midlife carrying other people's load",
    "Vạch rối cắt giữa Sinh Đạo: trung niên nhiều việc phải lo, phần lớn là việc của người khác. Cơ thể bị vắt, bạn qua được nhờ sức bền. Quy tắc: tuổi này, khám sức khỏe định kỳ là việc làm ăn, không phải chuyện phụ.",
    "Messy crossings mid life line: midlife brings worries, most of them other people's. Your body is overdrawn and you pass through on stamina. Rule: at this age, regular check-ups are business, not an extra.", { key: "overwork", weight: 2 }),
  r("L03", "life", ["ends-mid-base"], "health", { health: 2 }, "Vãn niên về gốc, vững", "Later life returns to the roots — secure",
    "Sinh Đạo dừng giữa gốc bàn tay: nửa sau đời trọng tâm quay về nhà và nền móng. Tuổi già của bạn không bấp bênh — với điều kiện nửa đầu đã chịu đặt móng.",
    "A life line ending mid palm base: the second half of life turns back to home and foundations. Your old age is not shaky — provided the first half laid the base."),
  r("F01", "fate", ["starts-center"], "career", { career: 4 }, "Tự lập, nửa đường mới khởi", "Self-made, rises midway",
    "Định Mệnh khởi giữa lòng bàn tay: không ai trải đường cho bạn. Thời trẻ đổi hướng, thử nhiều thứ — quanh tuổi 30 mới thật sự định hình. Thứ bạn có là tự tay giành lấy, nên không ai lấy lại được.",
    "A fate line starting mid palm: nobody paved your road. You switched and tried much when young; around thirty you truly take shape. What you hold, you took yourself — so nobody can take it back."),
  r("F02", "fate", ["broken"], "career", { career: -2 }, "Một lần đổi đường đua, không tránh được", "One unavoidable change of course",
    "Định Mệnh đứt đoạn: giữa đường bạn sẽ đổi ngành hoặc nền tảng một lần. Lúc đổi thì hoảng, đổi xong thì thuận hơn. Đây không phải vận xấu — đây là bước bắt buộc. Quy tắc: khi thời điểm đến, đổi dứt khoát, đừng chân trong chân ngoài.",
    "A broken fate line: midway you will change field or platform once. It frightens at the time and runs smoother after. It is not bad luck — it is a required step. Rule: when the moment comes, switch cleanly, never half in.", { key: "switch", weight: 1 }),
  r("F03", "fate", ["stops-short"], "career", { career: -1 }, "Đoạn cuối phải tự xây", "The last stretch is yours to build",
    "Nhân Tướng Biên: vạch dọc lên tận gốc ngón mới là mưu sự thuận toại. Đường của bạn dừng sớm — số không đẩy bạn một mạch. Bạn thành nhờ đầu tư dài hạn, không nhờ một cú may. Ai trông chờ vận may, người đó thua bạn ở đoạn cuối.",
    "Classical text: only a fate line reaching the finger means plans flow freely. Yours stops short — fate will not push you all the way. You win through long investment, never one lucky break. Those who wait for luck lose to you in the last stretch."),
  r("F04", "fate", ["reaches-finger"], "career", { career: 8 }, "Mưu sự thuận toại", "What you push, moves",
    "Nhân Tướng Biên: vạch dọc thẳng lên ngón là mưu sự thuận toại. Việc bạn quyết đẩy thì đi, ít phải đi đường vòng. Điểm phải giữ: thuận quá dễ sinh chủ quan — sai một lần lớn là do khinh địch.",
    "Classical text: a fate line straight to the finger means plans flow. What you decide to push, moves, with few detours. Guard this: ease breeds complacency — your one big loss will come from underestimating.", undefined, true),
  r("S01", "health", [], "health", { health: -5 }, "Dạ dày báo động trước", "The stomach sounds the alarm first",
    "Có Kiện Khang tuyến: cơ thể bạn cảnh báo qua tỳ vị và nhịp sinh hoạt. Ăn thất thường, thức khuya là dạ dày và tinh thần cùng sập. Sách cận đại nói đường này không có tốt hơn có. Quy tắc: giờ ăn cố định quan trọng hơn món ăn.",
    "A visible health line: your body warns through the stomach and daily rhythm. Irregular meals or late nights and gut and mood fall together. Modern texts say this line is better absent. Rule: a fixed mealtime matters more than the menu.", { key: "stomach", weight: 2 }),
  r("S02", "health", ["touches-heart"], "wealth", { wealth: 3 }, "Tiền đi theo người", "Money follows people",
    "Đường chạy tới dưới ngón út chạm Tâm Đạo: có phái gọi là tài tuyến. Tiền của bạn đến từ nhân mạch và cái miệng — giới thiệu mối, nghề tay trái đều ra tiền. Quy tắc: mỗi mối quan hệ tốt là một mạch tiền, đừng để nguội.",
    "A line under the little finger touching the heart line: some schools call it the money line. Your money comes through people and your tongue — referrals and side work pay. Rule: every good relationship is a money channel; never let it go cold."),
  r("P01", "shape", ["oblong", "thick"], "career", { career: 5, wealth: 4 }, "Nền dày, càng về sau càng lớn", "Thick base, bigger with time",
    "Thần Tướng Toàn Biên: bàn tay dài mà dày là quý. Bạn không phải hoa quỳnh nở một đêm. Chịu mài, chịu ép, làm lớn dần — người khác phất nhanh rồi tắt, bạn vẫn đứng.",
    "Classical text: a long, thick palm is noble. You are not a one-night bloom. You take grinding and pressure and grow steadily — others flare and fade; you remain."),
  r("P02", "shape", ["fine-lines"], "wealth", { wealth: 8, health: -1 }, "Tay tụ tài, giữ được tiền", "A hand that keeps money",
    "Thần Tướng Toàn Biên: vân chỉ dày mịn thì tài tụ. Tiền của bạn tích từng chút, không nhờ phất một đêm — và giữ được chính là tài vận. Mặt trái: người nhiều chỉ nhỏ hay lo. Quy tắc: lo thì ghi ra giấy, đừng để nó chạy trong đầu.",
    "Classical text: dense fine lines gather wealth. Your money builds bit by bit, not overnight — and keeping it is your luck. The flip side: such hands worry. Rule: write worries down; do not let them loop.", { key: "overthinking", weight: 1 }),
  r("P03", "shape", ["short-fingers"], "career", { career: 3 }, "Nghĩ là làm", "Thinks it, does it",
    "Ngón ngắn hơn lòng bàn tay: phái hành động. Bạn làm trong khi người khác còn bàn. Cái hại: nóng, dễ chê người chậm, dễ làm mất lòng đồng đội. Quy tắc: nhanh tay, nhưng chậm miệng.",
    "Fingers shorter than the palm: a doer. You act while others are still talking. The cost: impatience that offends your team. Rule: fast hands, slow mouth."),
  r("C01", "center", ["hollow-center"], "wealth", { wealth: 5 }, "Lòng tay như chén, tiền vào nhiều hơn ra", "A cupped palm — more in than out",
    "Luận Thủ: bốn bề đầy mà giữa trũng thì giàu. Lòng bàn tay bạn như chén nhỏ — tướng tụ tài. Tiền không tự đến, nhưng đến rồi thì ở lại.",
    "Classical text: raised edges with a hollow centre means wealth. Your palm is a small bowl — the shape that holds money. It does not arrive by itself, but once in, it stays."),
  r("K01", "color", ["ruddy"], "overall", { career: 3, wealth: 3, health: 2 }, "Khí huyết vượng, sắc vinh quý", "Strong blood, a noble colour",
    "Luận Thủ: tay đỏ như son là vinh, tay nhuận là phú. Khí huyết bạn vượng — càng bận càng sáng. Bạn không hợp ngồi yên; ngồi yên mới là lúc bạn xuống.",
    "Classical text: a palm red as cinnabar is honoured, a moist palm is rich. Your vitality is strong — the busier, the brighter. Stillness does not suit you; idleness is when you fall."),
  r("K02", "color", ["red-edges"], "health", { health: -6 }, "Hỏa vượng, nóng trong", "Running hot inside",
    "Gốc ngón cái, cạnh ngón út, gốc bàn tay đỏ hơn lòng tay: hỏa vượng. Nửa năm tới phòng nhiệt miệng, đau họng, ngủ nông, huyết áp; rượu là thứ hại bạn nhất. Quy tắc: bớt rượu, bớt cãi — cả hai đều là lửa.",
    "Thumb base, little-finger edge and palm base redder than the centre: excess Fire. For the next half-year watch mouth ulcers, sore throat, light sleep and blood pressure; alcohol harms you most. Rule: less drink, less arguing — both are fire.", { key: "heat", weight: 3 }),
  r("V01", "venus", ["full"], "romance", { romance: 6, love: 2 }, "Ấm áp, người khác tin bạn", "Warm, and people trust you",
    "Gò Kim Tinh đầy: người nồng hậu, có hơi ấm đời thường, duyên khác giới tốt. Người ta tìm đến bạn khi cần chỗ dựa. Quy tắc: tử tế với tất cả, nhưng chỉ cho một người quyền dựa hẳn vào bạn.",
    "A full Venus mount: warm and grounded, well liked by others. People come to you when they need a pillar. Rule: be kind to all, but give only one person the right to lean on you fully."),
  r("N01", "moon", ["full"], "career", { career: 2 }, "Trực giác chuẩn, vận đi xa", "Sharp instinct, luck abroad",
    "Gò Nguyệt đầy: trực giác bạn thường đúng trước khi lý trí kịp hiểu. Hợp việc sáng tạo, và có vận đi xa, đổi thành phố. Quy tắc: linh cảm đầu tiên của bạn đáng tin hơn lời khuyên thứ mười.",
    "A full Moon mount: your instinct is right before logic catches up. Suited to creative work, with luck for travel or relocation. Rule: your first hunch beats the tenth piece of advice."),
  r("Q01", "kan", ["reddish"], "health", { health: -2 }, "Gốc vượng, lưng chân dễ mỏi", "Strong roots, tired back and legs",
    "Gốc bàn tay ửng đỏ — Cung Khảm vượng: nền móng của bạn chắc. Nhưng Khảm nối với eo và chân: ngồi lâu là mỏi lưng, nặng chân. Quy tắc: ngồi một tiếng, đứng dậy năm phút.",
    "A reddish palm base — a strong Kan palace: your foundations are solid. But Kan rules the waist and legs: long sitting brings a sore back and heavy legs. Rule: every hour seated, stand for five minutes.", { key: "back", weight: 1 }),
  r("T01", "thumb", ["thick-long", "wide-angle"], "wealth", { career: 3, wealth: -3 }, "Chủ kiến mạnh, móc ví trước", "Strong will, first to pay",
    "Ngón cái dày dài, mở rộng: bạn quyết là quyết, và bạn bè gặp nạn là bạn móc ví trước. Đó là cái uy của bạn — và cũng là lỗ thủng tiền lớn nhất. Quy tắc: không bảo lãnh, không cho vay số tiền bạn không chịu mất được.",
    "A thick, long thumb opening wide: your decision is final, and when friends are in trouble you pay first. That is your authority — and your biggest money leak. Rule: never guarantee, never lend what you cannot afford to lose.", { key: "leak", weight: 2 }),
  r("X01", "pinky", ["splayed"], "career", { career: 2, love: -1 }, "Nói thẳng, không chịu bị quản", "Blunt, will not be managed",
    "Ngón út tách xa: bạn nói thẳng và ghét bị kè kè. Làm chủ thì bạn ra việc nhất; bị giám sát thì bạn tụt. Quy tắc: chọn nơi trao quyền cho bạn, hoặc tự làm chủ.",
    "A splayed little finger: blunt, allergic to supervision. As your own boss you excel; watched, you sink. Rule: choose a place that gives you authority — or own the place."),
  r("G01", "fingers", ["smooth-knuckles"], "career", { career: 2 }, "Phản ứng nhanh, quyết bằng trực giác", "Fast reactions, instinct-led",
    "Đốt ngón trơn: bạn học nhanh, phản ứng nhanh, quyết bằng trực giác. Luận Thủ chê đốt ngón thô như đốt tre — bạn không thuộc loại đó. Quy tắc: nhanh là lợi thế, nhưng hợp đồng vẫn phải đọc hết.",
    "Smooth knuckles: fast to learn, fast to react, decides by instinct. Classical texts frown on bamboo-knot knuckles — yours are not. Rule: speed is your edge, but read every contract to the end."),
  r("D01", "print", ["whorl"], "wealth", { wealth: 2 }, "Vân xoáy, có định lực", "A whorl — steady and holding",
    "Ngón giữa có vân xoáy: tướng thư xem là cát tướng, chủ có định lực, gom giữ được. Khi người khác dao động, bạn là người đứng yên.",
    "A whorl on the middle fingertip: classical texts call it auspicious — steadiness that holds things together. When others waver, you are the one who stays."),
  r("W01", "wrist", ["two-clear"], "health", { health: 3 }, "Nền sức khỏe vững", "A solid constitution",
    "Hai vòng cổ tay rõ và liền: nền sức khỏe không tệ. Cơ thể cho bạn vốn tốt — đừng tiêu nó bằng thức khuya.",
    "Two clear, unbroken wrist lines: a solid constitution. Your body gave you good capital — do not spend it on late nights."),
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

/** Wording for the second month of a season (same element as the month before), so consecutive cards never repeat. */
export const MONTH_LATE: Record<MonthKind, { textVi: string; textEn: string; doVi: string; doEn: string; avoidVi: string; avoidEn: string }> = {
  wealth: { textVi: "Tài khí đã vào guồng — tiền về chậm nhưng đều, thời điểm giữ và tích lũy.", textEn: "Money is now flowing steadily — the month to keep and build, not chase.", doVi: "Gửi tiết kiệm, trả nợ, mua tài sản nhỏ", doEn: "Save, pay down debt, buy small assets", avoidVi: "Tiêu tiền vừa kiếm được", avoidEn: "Spending what just came in" },
  mentor: { textVi: "Quý nhân đã mở cửa — giờ là lúc chứng minh, đừng chỉ chờ được kéo.", textEn: "The door a mentor opened is now yours to walk through — deliver, don't wait.", doVi: "Báo cáo kết quả, cảm ơn người giúp, nhận việc lớn", doEn: "Show results, thank helpers, take the bigger task", avoidVi: "Hứa nhiều làm ít", avoidEn: "Over-promising" },
  pressure: { textVi: "Áp lực kéo dài sang tháng thứ hai — sức bền quyết định, không phải tốc độ.", textEn: "The pressure carries into a second month — stamina wins, not speed.", doVi: "Cắt bớt việc phụ, nghỉ giữa tuần, giữ lịch ngủ", doEn: "Drop side tasks, rest mid-week, keep sleep hours", avoidVi: "Ra quyết định lớn khi mệt", avoidEn: "Big decisions when tired" },
  leak: { textVi: "Hao tài chuyển sang chuyện người thân và bạn bè — tình cảm dễ kéo theo tiền.", textEn: "The leak shifts to family and friends — feelings pull money out with them.", doVi: "Đặt giới hạn rõ, đối chiếu chi tiêu tuần", doEn: "Set clear limits, review spending weekly", avoidVi: "Hùn vốn vì nể nang", avoidEn: "Investing out of politeness" },
  expression: { textVi: "Ý tưởng tháng trước giờ cần thành sản phẩm — nói ít, làm ra thứ cầm được.", textEn: "Last month's ideas now need to become something real — talk less, ship more.", doVi: "Hoàn thiện dự án, ra mắt, ký thỏa thuận", doEn: "Finish projects, launch, sign agreements", avoidVi: "Mở thêm việc mới khi việc cũ chưa xong", avoidEn: "Starting new things before finishing old ones" },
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
