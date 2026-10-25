/**
 * Plain-language meaning of every star the consultation names.
 * Vietnamese: standard Hán-Việt name + the everyday concept locals know (e.g. Thiên Khôi = sao Quý Nhân),
 * and a natural sentence about real-life impact instead of a mechanical template.
 * English: Pinyin name + functional archetype. Pure data; no AI at render time.
 */
export interface StarMeaning {
  /** short archetype shown next to the name */
  en: string;
  vi: string;
  /** natural one-sentence impact when the star sits in the palace being read */
  lineEn: string;
  lineVi: string;
}

export const MAJOR_ARCHETYPE: Record<string, [string, string]> = {
  紫微: ["the emperor star", "sao Đế Vương"],
  天机: ["the strategist star", "sao mưu trí"],
  太阳: ["the sun, star of giving and reputation", "sao của danh tiếng và sự cho đi"],
  武曲: ["the finance star", "sao tài chính"],
  天同: ["the star of ease and enjoyment", "sao hưởng thụ, an nhàn"],
  廉贞: ["the star of passion and discipline", "sao đam mê và kỷ luật"],
  天府: ["the treasury star", "sao kho tàng"],
  太阴: ["the moon, star of quiet wealth and feeling", "sao của tình cảm và của để dành"],
  贪狼: ["the star of desire and charm", "sao ham muốn, đào hoa"],
  巨门: ["the star of words and doubt", "sao ăn nói, thị phi"],
  天相: ["the minister star", "sao phò tá, giữ cân bằng"],
  天梁: ["the guardian star", "sao che chở"],
  七杀: ["the general star", "sao tướng quân"],
  破军: ["the vanguard star of breaking and rebuilding", "sao phá cũ dựng mới"],
};

export const MINOR_MEANING: Record<string, StarMeaning> = {
  天魁: {
    en: "the benefactor star", vi: "sao Quý Nhân",
    lineEn: "Tian Kui, the benefactor star, means elders or superiors notice and trust you, and open a door right when you are stuck.",
    lineVi: "Được Thiên Khôi (sao Quý Nhân) tương trợ, bạn dễ được người lớn tuổi hoặc cấp trên chú ý, tin tưởng và mở đường giúp đỡ đúng những lúc bế tắc.",
  },
  天钺: {
    en: "the hidden benefactor star", vi: "sao Quý Nhân ngầm",
    lineEn: "Tian Yue, the hidden benefactor, brings help quietly, often from a woman or someone behind the scenes, through introductions rather than open sponsorship.",
    lineVi: "Có Thiên Việt (sao Quý Nhân ngầm), người giúp bạn thường âm thầm, hay là phụ nữ hoặc người đứng sau, giới thiệu mối này mối kia chứ không ra mặt đỡ đầu.",
  },
  左辅: {
    en: "the right-hand helper star", vi: "sao trợ thủ",
    lineEn: "Zuo Fu, the right-hand helper, gives you dependable people who carry part of the load, so you rarely have to do this alone.",
    lineVi: "Có Tả Phù (sao trợ thủ), chuyện này bạn hiếm khi phải gánh một mình, luôn có người đáng tin chia bớt việc.",
  },
  右弼: {
    en: "the supporting helper star", vi: "sao trợ thủ",
    lineEn: "You Bi, the supporting helper, brings flexible allies who smooth things over and fill the gaps you leave.",
    lineVi: "Có Hữu Bật (sao trợ thủ), bạn có người khéo léo đỡ lời, lấp chỗ hổng giùm khi mình sơ suất.",
  },
  文昌: {
    en: "the scholar star", vi: "sao học hành, giấy tờ",
    lineEn: "Wen Chang, the scholar star, makes you good with study, exams and paperwork, and written words work in your favour here.",
    lineVi: "Có Văn Xương (sao học hành, giấy tờ), bạn học nhanh, thi cử và giấy tờ thường suôn, chữ nghĩa viết ra có lợi cho bạn.",
  },
  文曲: {
    en: "the eloquence star", vi: "sao ăn nói, nghệ thuật",
    lineEn: "Wen Qu, the eloquence star, gives you a persuasive tongue and an artistic touch that people remember.",
    lineVi: "Có Văn Khúc (sao ăn nói, nghệ thuật), bạn nói chuyện có duyên, có khiếu nghệ thuật, người ta dễ nhớ tới bạn.",
  },
  禄存: {
    en: "the savings star", vi: "sao tích lộc",
    lineEn: "Lu Cun, the savings star, means money and resources build up slowly and steadily, though you can be cautious to the point of stingy.",
    lineVi: "Có Lộc Tồn (sao tích lộc), tiền bạc và của cải tích từ từ mà chắc, chỉ là bạn dễ dè dặt quá hóa ra hơi chặt tay.",
  },
  天马: {
    en: "the travel star", vi: "sao di chuyển",
    lineEn: "Tian Ma, the travel star, keeps you moving: changes of place, trips and relocations push this area forward.",
    lineVi: "Có Thiên Mã (sao di chuyển), bạn ít khi ngồi yên, đi lại, đổi chỗ, chuyển nơi lại chính là thứ đẩy chuyện này tiến lên.",
  },
  擎羊: {
    en: "the blade star", vi: "sao hung, sắc bén",
    lineEn: "Qing Yang, the blade star, makes you blunt and combative here; you win fights head-on but leave cuts, and small injuries or surgery are worth watching.",
    lineVi: "Gặp Kình Dương (sao hung, sắc như dao), ở chuyện này bạn dễ nói thẳng, cứng đầu, thích đối đầu; thắng thì thắng nhưng hay để lại vết, cũng nên cẩn thận va quẹt, dao kéo.",
  },
  陀罗: {
    en: "the delay star", vi: "sao trì trệ",
    lineEn: "Tuo Luo, the delay star, drags things out: plans stall, you overthink, and problems resolve slowly rather than cleanly.",
    lineVi: "Gặp Đà La (sao trì trệ), việc hay bị kéo dài, dây dưa, bạn nghĩ tới nghĩ lui mãi, chuyện gì cũng giải quyết chậm chứ không dứt khoát.",
  },
  火星: {
    en: "the fire star of impatience", vi: "sao nóng nảy",
    lineEn: "Huo Xing, the fire star, gives you a quick temper and no patience; you want results now, so you pile pressure on yourself or act rashly before things can ripen.",
    lineVi: "Gặp sao Hỏa Tinh, tính khí dễ bốc hỏa, nóng vội và mất kiên nhẫn. Làm gì cũng muốn có kết quả ngay nên dễ tự tạo áp lực hoặc bốc đồng trước khi việc kịp thành.",
  },
  铃星: {
    en: "the bell star of hidden anxiety", vi: "sao bồn chồn ngầm",
    lineEn: "Ling Xing, the bell star, works quietly: you look calm but stew inside, and resentment builds until it rings out all at once.",
    lineVi: "Gặp Linh Tinh, bề ngoài bạn có vẻ bình thản nhưng trong lòng bồn chồn, ấm ức dồn lâu rồi mới bùng ra một lần.",
  },
  地空: {
    en: "the void star", vi: "sao hao hụt, ý tưởng viển vông",
    lineEn: "Di Kong, the void star, brings unusual ideas but also plans that evaporate; what looks certain can turn out empty.",
    lineVi: "Gặp Địa Không, bạn có nhiều ý tưởng lạ nhưng cũng dễ trông vào chuyện viển vông; cái tưởng chắc ăn lại hóa ra rỗng.",
  },
  地劫: {
    en: "the robbery star", vi: "sao hao tán",
    lineEn: "Di Jie, the robbery star, means sudden losses: money, effort or opportunity slip away when you least expect it.",
    lineVi: "Gặp Địa Kiếp, dễ có hao hụt bất ngờ: tiền, công sức hay cơ hội cứ trôi mất đúng lúc không ngờ nhất.",
  },
};

export const MUTAGEN_MEANING: Record<string, [string, string]> = {
  禄: ["Hua Lu (the abundance transformation)", "hóa Lộc (thêm lộc, thêm cơ hội)"],
  权: ["Hua Quan (the authority transformation)", "hóa Quyền (thêm quyền, thêm tiếng nói)"],
  科: ["Hua Ke (the reputation transformation)", "hóa Khoa (thêm danh tiếng)"],
  忌: ["Hua Ji (the obstacle transformation)", "hóa Kỵ (vướng mắc, lo nghĩ)"],
};
