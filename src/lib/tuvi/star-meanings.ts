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
    lineVi: "Thiên Khôi (sao Quý Nhân) ở đây cho bạn cái duyên được người đi trước để mắt tới: người lớn tuổi hay cấp trên dễ tin bạn và thường chìa tay đúng lúc bạn đang bí.",
  },
  天钺: {
    en: "the hidden benefactor star", vi: "sao Quý Nhân ngầm",
    lineEn: "Tian Yue, the hidden benefactor, brings help quietly, often from a woman or someone behind the scenes, through introductions rather than open sponsorship.",
    lineVi: "Thiên Việt (sao Quý Nhân ngầm) thì giúp theo kiểu âm thầm: người nâng đỡ bạn hay là phụ nữ hoặc người đứng sau, giới thiệu mối này mối kia chứ ít khi ra mặt.",
  },
  左辅: {
    en: "the right-hand helper star", vi: "sao trợ thủ",
    lineEn: "Zuo Fu, the right-hand helper, gives you dependable people who carry part of the load, so you rarely have to do this alone.",
    lineVi: "Tả Phù (sao trợ thủ) khiến chuyện này bạn hiếm khi phải gánh một mình, thường có người đáng tin chia bớt việc.",
  },
  右弼: {
    en: "the supporting helper star", vi: "sao trợ thủ",
    lineEn: "You Bi, the supporting helper, brings flexible allies who smooth things over and fill the gaps you leave.",
    lineVi: "Hữu Bật (sao trợ thủ) đem tới những người khéo léo, biết đỡ lời và lấp giùm chỗ hở khi bạn sơ suất.",
  },
  文昌: {
    en: "the scholar star", vi: "sao học hành, giấy tờ",
    lineEn: "Wen Chang, the scholar star, makes you good with study, exams and paperwork, and written words work in your favour here.",
    lineVi: "Văn Xương (sao học hành, giấy tờ) giúp bạn học nhanh, chuyện thi cử, giấy tờ thường suôn sẻ, chữ nghĩa viết ra hay có lợi cho mình.",
  },
  文曲: {
    en: "the eloquence star", vi: "sao ăn nói, nghệ thuật",
    lineEn: "Wen Qu, the eloquence star, gives you a persuasive tongue and an artistic touch that people remember.",
    lineVi: "Văn Khúc (sao ăn nói, nghệ thuật) cho bạn cái duyên ăn nói và chút khiếu nghệ thuật, nên người ta dễ nhớ tới bạn.",
  },
  禄存: {
    en: "the savings star", vi: "sao tích lộc",
    lineEn: "Lu Cun, the savings star, means money and resources build up slowly and steadily, though you can be cautious to the point of stingy.",
    lineVi: "Lộc Tồn (sao tích lộc) cho tiền bạc, của cải tích từ từ mà chắc; mặt trái là bạn dễ dè dặt quá, thành ra hơi chặt tay.",
  },
  天马: {
    en: "the travel star", vi: "sao di chuyển",
    lineEn: "Tian Ma, the travel star, keeps you moving: changes of place, trips and relocations push this area forward.",
    lineVi: "Thiên Mã (sao di chuyển) làm bạn ít khi ngồi yên; đi lại, đổi chỗ, chuyển nơi lại hay là thứ đẩy chuyện này tiến lên.",
  },
  擎羊: {
    en: "the blade star", vi: "sao hung, sắc bén",
    lineEn: "Qing Yang, the blade star, makes you blunt and combative here; you win fights head-on but leave cuts, and small injuries or surgery are worth watching.",
    lineVi: "Kình Dương (sao sắc như dao) làm bạn ở chuyện này dễ nói thẳng, cứng đầu, thích đối đầu; thắng được nhưng hay để lại vết, và cũng nên cẩn thận va quẹt, dao kéo.",
  },
  陀罗: {
    en: "the delay star", vi: "sao trì trệ",
    lineEn: "Tuo Luo, the delay star, drags things out: plans stall, you overthink, and problems resolve slowly rather than cleanly.",
    lineVi: "Đà La (sao trì trệ) hay kéo việc dây dưa: bạn nghĩ tới nghĩ lui, chuyện gì cũng dễ giải quyết chậm chứ khó dứt khoát.",
  },
  火星: {
    en: "the fire star of impatience", vi: "sao nóng nảy",
    lineEn: "Huo Xing, the fire star, gives you a quick temper and no patience; you want results now, so you pile pressure on yourself or act rashly before things can ripen.",
    lineVi: "Hỏa Tinh (sao nóng nảy) làm tính bạn dễ bốc đồng, làm gì cũng muốn thấy kết quả ngay, nên hay tự dồn áp lực hoặc ra tay trước khi việc kịp chín.",
  },
  铃星: {
    en: "the bell star of hidden anxiety", vi: "sao bồn chồn ngầm",
    lineEn: "Ling Xing, the bell star, works quietly: you look calm but stew inside, and resentment builds until it rings out all at once.",
    lineVi: "Linh Tinh (sao bồn chồn ngầm) thì kín hơn: ngoài mặt bạn bình thản, trong bụng lại ấm ức, dồn lâu rồi mới bùng ra một lần.",
  },
  地空: {
    en: "the void star", vi: "sao hao hụt, ý tưởng viển vông",
    lineEn: "Di Kong, the void star, brings unusual ideas but also plans that evaporate; what looks certain can turn out empty.",
    lineVi: "Địa Không (sao hao hụt, viển vông) cho bạn nhiều ý tưởng lạ, nhưng cũng dễ khiến bạn trông vào chuyện viển vông; cái tưởng chắc ăn có khi lại hóa rỗng.",
  },
  地劫: {
    en: "the robbery star", vi: "sao hao tán",
    lineEn: "Di Jie, the robbery star, means sudden losses: money, effort or opportunity slip away when you least expect it.",
    lineVi: "Địa Kiếp (sao hao tán) nhắc bạn đề phòng hao hụt bất ngờ: tiền, công sức hay cơ hội có thể trôi mất đúng lúc không ngờ nhất.",
  },
};

export const MUTAGEN_MEANING: Record<string, [string, string]> = {
  禄: ["Hua Lu (the abundance transformation)", "hóa Lộc (thêm lộc, thêm cơ hội)"],
  权: ["Hua Quan (the authority transformation)", "hóa Quyền (thêm quyền, thêm tiếng nói)"],
  科: ["Hua Ke (the reputation transformation)", "hóa Khoa (thêm danh tiếng)"],
  忌: ["Hua Ji (the obstacle transformation)", "hóa Kỵ (chỗ dễ vướng, hay khiến bạn lo nghĩ)"],
};
