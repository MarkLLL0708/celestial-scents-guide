/** Short bilingual intro, boundaries and the five example questions for the Master Wang Lu page. */
import type { TopicId } from "@/i18n/master-profile";

interface Example { label: string; q: string; topic: TopicId }

const en = {
  tag: "✦ 80th-generation Maoshan Shangqing lineage · Mang Pai BaZi",
  bio: "Master Wang Lu (王禄) is an 80th-generation disciple of the Zhengyi Maoshan Shangqing lineage and inheritor of the Traditional Mang Pai BaZi school. He gives direct, practical counsel on turning points, career moves, wealth timing and marriage — read from your real chart, with no vague horoscope filler.",
  badges: [
    "80th-gen disciple, Zhengyi Maoshan Shangqing",
    "Inheritor, Traditional Mang Pai BaZi",
    "Vice President, Beijing Huaxia Metaphysics Centre",
    "Exec. Vice Chairman, Global Zhouyi Experts Summit",
  ],
  session: "✦ Private 60-minute session · Vietnamese interpreter included",
  canTitle: "What this session answers",
  can: ["Exact timing windows for key decisions", "Career and business crossroads", "Marriage dynamics and partner compatibility", "Your 10-year cycle changes"],
  cannotTitle: "What it does not do",
  cannot: ["It is not a crystal ball", "It cannot prove a partner is unfaithful", "It does not replace medical or legal advice"],
  examplesTitle: "Examples of what you can ask",
  examplesHint: "Tap one to add it to your booking, or write your own below.",
  examples: [
    { label: "Career", topic: "career", q: "Should I stay in my current job or start a business this year?" },
    { label: "Wealth", topic: "wealth", q: "When is my best money window, and what should I avoid in 2027–2028?" },
    { label: "Marriage", topic: "love", q: "Is my current partner right for a long-term marriage?" },
    { label: "10-year cycle", topic: "cycles", q: "What major turning points should I prepare for in my next 10 years?" },
    { label: "Property & moving", topic: "direction", q: "Is this a good time to buy property or move to another city or country?" },
  ] as Example[],
  added: "✓ Added",
  pickedCount: (n: number) => `${n} of 5 selected`,
};
export type MasterIntroText = typeof en;

const vi: MasterIntroText = {
  tag: "✦ Truyền thừa Mao Sơn Thượng Thanh đời 80 · Bát Tự Mang Phái",
  bio: "Đại sư Vương Lộc (王禄) là đệ tử đời thứ 80 dòng Chính Nhất – Mao Sơn – Thượng Thanh, người kế thừa Bát Tự Mang Phái cổ truyền. Ông tư vấn thẳng và thực tế về bước ngoặt, công việc, thời điểm tài chính và hôn nhân — dựa trên lá số thật của bạn, không nói chung chung.",
  badges: [
    "Đệ tử đời 80, Chính Nhất Mao Sơn Thượng Thanh",
    "Người kế thừa Bát Tự Mang Phái",
    "Phó Viện trưởng Trung tâm Quốc học Hoa Hạ, Bắc Kinh",
    "Phó Chủ tịch Thường trực Diễn đàn Kinh Dịch Toàn cầu",
  ],
  session: "✦ Buổi riêng 60 phút · Có phiên dịch tiếng Việt",
  canTitle: "Buổi tư vấn trả lời được",
  can: ["Thời điểm cụ thể cho quyết định lớn", "Ngã rẽ công việc và kinh doanh", "Hôn nhân và mức độ hợp nhau", "Thay đổi trong đại vận 10 năm"],
  cannotTitle: "Không làm được",
  cannot: ["Không phải quả cầu tiên tri", "Không chứng minh được người kia ngoại tình", "Không thay thế tư vấn y tế hay pháp lý"],
  examplesTitle: "Ví dụ câu bạn có thể hỏi",
  examplesHint: "Chạm để thêm vào lịch hẹn, hoặc tự viết câu hỏi bên dưới.",
  examples: [
    { label: "Công việc", topic: "career", q: "Năm nay nên giữ công việc hiện tại hay ra kinh doanh riêng?" },
    { label: "Tài chính", topic: "wealth", q: "Khi nào là thời điểm tiền bạc tốt nhất, và cần tránh gì trong 2027–2028?" },
    { label: "Hôn nhân", topic: "love", q: "Người hiện tại có hợp để kết hôn lâu dài không?" },
    { label: "Đại vận 10 năm", topic: "cycles", q: "10 năm tới có bước ngoặt lớn nào tôi cần chuẩn bị?" },
    { label: "Nhà đất & chuyển nơi ở", topic: "direction", q: "Bây giờ có nên mua nhà hoặc chuyển sang thành phố, nước khác không?" },
  ],
  added: "✓ Đã thêm",
  pickedCount: (n: number) => `Đã chọn ${n}/5`,
};

export const masterIntroText = (lang: "en" | "vi") => (lang === "vi" ? vi : en);
