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
  can: ["Partner faithfulness, a third person, separation or divorce timing", "Illness and accident risk periods — which years to protect your health", "Bad-luck years: when not to invest, sign or change jobs", "Career, money and marriage turning points in your 10-year cycle"],
  cannotTitle: "What you will not get",
  cannot: ["No amulets, rituals or paid fixes", "No polite comfort — you hear what the chart shows"],
  examplesTitle: "Examples of what you can ask",
  examplesHint: "Tap a question to add it to your booking.",
  examples: [
    { label: "Marriage", topic: "love", q: "Is my partner faithful, and is there a third person?" },
    { label: "Health", topic: "cycles", q: "Which years carry illness or accident risk for me?" },
    { label: "Career", topic: "career", q: "Should I stay in my job or start a business this year?" },
    { label: "Bad luck", topic: "wealth", q: "Which years are bad luck for money — when should I not invest?" },
    { label: "Moving", topic: "direction", q: "Should I move to another city or country, and when?" },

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
  can: ["Người kia có chung thủy không, có người thứ ba, thời điểm chia tay hay ly hôn", "Giai đoạn dễ bệnh, tai nạn — năm nào cần giữ sức khỏe", "Năm vận xấu: lúc nào không nên đầu tư, ký kết, đổi việc", "Bước ngoặt công việc, tiền bạc, hôn nhân trong đại vận 10 năm"],
  cannotTitle: "Bạn sẽ không nhận",
  cannot: ["Không bán bùa, lễ cúng hay dịch vụ giải hạn", "Không nói cho vừa lòng — lá số thế nào nói thế ấy"],
  examplesTitle: "Ví dụ câu bạn có thể hỏi",
  examplesHint: "Chạm vào câu hỏi để thêm vào lịch hẹn.",
  examples: [
    { label: "Hôn nhân", topic: "love", q: "Người ấy có chung thủy không, có người thứ ba không?" },
    { label: "Sức khỏe", topic: "cycles", q: "Năm nào tôi dễ gặp bệnh tật hoặc tai nạn?" },
    { label: "Công việc", topic: "career", q: "Năm nay nên giữ việc hay ra kinh doanh riêng?" },
    { label: "Vận xấu", topic: "wealth", q: "Năm nào vận tiền xấu — lúc nào không nên đầu tư?" },
    { label: "Chuyển nơi ở", topic: "direction", q: "Có nên chuyển sang thành phố hoặc nước khác không, khi nào?" },

  ],
  added: "✓ Đã thêm",
  pickedCount: (n: number) => `Đã chọn ${n}/5`,
};

export const masterIntroText = (lang: "en" | "vi") => (lang === "vi" ? vi : en);
