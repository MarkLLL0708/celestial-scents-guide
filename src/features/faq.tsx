import { Link } from "@tanstack/react-router";
import { useLanguage } from "@/i18n/provider";

type QA = { q: string; a: string };

const FAQ: Record<"en" | "vi", { title: string; kicker: string; items: QA[] }> = {
  en: {
    kicker: "✦ Questions & answers",
    title: "What people ask before they trust a chart",
    items: [
      { q: "Is Star Notes just another AI bot writing horoscopes?", a: "No. The core is a classical Zi Wei rulebook turned into software. Our engineers worked with lineage masters to code every structure — major and minor stars, the four transformations, star brightness, the three-sides-four-directions — plus Master Ni Haixia's interpretation rules. AI only writes the result in everyday language and is not allowed to claim anything the chart does not show." },
      { q: "What makes the calculation more accurate than other sites?", a: "True birth time. Most sites use the clock time you type, which shifts your chart if you were born near the edge of a two-hour period. Star Notes corrects for your birthplace's longitude (true solar time) and looks up historical time-zone and daylight-saving changes, in Vietnam and abroad, so your chart is set on the real moment you were born." },
      { q: "Who is behind the interpretation rules?", a: "Masters from different classical schools and a team of senior software engineers. Zi Wei follows Master Ni Haixia's practical school; BaZi cross-checks draw on Mang Pai and Maoshan Shangqing traditions. The engineers packed these texts into one consistent system, so the reading does not depend on one reader's mood." },
      { q: "Why does lighting incense need an offering (19k / 49k / 99k)?", a: "Traditional divination holds that destiny should never be read empty-handed. Seeing life's turning points without an offering was believed to wear down your merit. The small symbolic offering is a thank-you to heaven and earth that closes the loop, so the reading's warnings become protection rather than a burden." },
      { q: "What happens after I make an offering and write my wish?", a: "Your altar lights the number of sticks and candles for your chosen offering and burns for 3 full hours. You can come back any time to see the remaining time and reread your wish." },
      { q: "Will you push amulets or expensive feng shui cures?", a: "Never. We sell no charms or talismans and never use 'bad-luck years' to scare you into buying. Our advice is practical: which year to push, which year to hold, who to work with and how to protect your money." },
      { q: "Who is Master Wang Lu?", a: "Master Wang Lu is an 80th-generation disciple of the Maoshan Shangqing lineage and an inheritor of traditional Mang Pai BaZi, a school known for pinpointing real-life turning points. He focuses on big crossroads: major investments, choosing partners, marriage decisions and family cycles." },
      { q: "How does the 1-on-1 session work if I don't speak Chinese?", a: "It is a private 60-minute video call with a Vietnamese interpreter throughout. Bring your 5 most important questions; the Master checks both your BaZi and Zi Wei charts and answers each one." },
      { q: "How does the 30% reading credit work?", a: "If you paid for the full reading and still have doubts, press the credit button. 30% of your reading fee is saved to your account and taken off your session with Master Wang Lu — you only pay the rest." },
      { q: "Will knowing my destiny bring bad luck?", a: "The old saying is 'know your fate to move with it'. In the Heaven–Earth–Man view, the chart is one third; your surroundings and choices are the other two. Knowing a risky money year is like checking the weather and taking an umbrella — it protects your luck." },
      { q: "Can I get a reading without my exact birth minute?", a: "Yes, if you remember a rough time window. Choose it for a provisional midpoint reading, or use the birth-hour finder to compare dated life events. Estimates remain labelled. If you have no time window at all, check birth records or ask family; palm reading and Master booking do not require a birth time." },
      { q: "Do two people born at the same time and place live the same life?", a: "They share a chart, but lives differ by birth order, parents' zodiac years and spouse's zodiac year. You can add these optional details so the reading tells the two of you apart." },
      { q: "Why do readings stop at December 2028?", a: "Forecasts 20 years out turn vague and cannot be checked. We focus on your current 10-year cycle and the key years 2026, 2027 and 2028 with your exact age, so you know when to act now." },
      { q: "Are my birth details private?", a: "Yes. The chart is calculated in your browser and your birth details are never sold or shared. Shared summary links never include your name or birth date." },
      { q: "Is VietQR payment safe and automatic?", a: "Yes. Every order has its own transfer code. Scan the VietQR in any Vietnamese banking app and your reading or altar unlocks automatically within moments, with no manual approval." },
    ],
  },
  vi: {
    kicker: "✦ Hỏi & đáp",
    title: "Những điều bạn hay thắc mắc trước khi xem lá số",
    items: [
      { q: "Star Notes có phải là AI viết đại như ChatGPT không?", a: "Hoàn toàn không. Trọng tâm là hệ thống quy tắc Tử Vi cổ truyền được chuyển thành phần mềm. Đội ngũ kỹ sư phối hợp cùng các Đại Sư lập trình từng cấu trúc — chính tinh, phụ tinh, tứ hóa, miếu hãm, tam phương tứ chính — cùng quy tắc luận đoán của danh gia Nghê Hải Hà. AI chỉ viết lại kết quả bằng lời đời thường, không được phán điều mà lá số không có tín hiệu." },
      { q: "Điều gì giúp Star Notes tính chính xác hơn các trang khác?", a: "Giờ sinh thật. Đa số trang lấy đúng giờ đồng hồ bạn nhập, dễ lệch cung nếu sinh vào giờ giao thời. Star Notes hiệu chỉnh theo kinh độ nơi sinh (giờ Mặt Trời thực) và tra cứu các lần đổi múi giờ, giờ mùa hè trong lịch sử ở Việt Nam lẫn nước ngoài, để lá số an đúng khoảnh khắc bạn chào đời." },
      { q: "Ai đứng sau những quy tắc luận giải?", a: "Các Đại Sư thuộc nhiều môn phái thuật số và đội ngũ kỹ sư phần mềm giàu kinh nghiệm. Tử Vi theo trường phái thực chiến của Nghê Hải Hà; Bát Tự đối chiếu theo Manh Phái và Mao Sơn Thượng Thanh. Kỹ sư gói các cổ thư vào một hệ thống thống nhất, nên bài luận không phụ thuộc cảm tính của một người." },
      { q: "Tại sao thắp hương cần đặt lễ (19k / 49k / 99k)?", a: "Cổ nhân dạy: “Xem mệnh không xem không.” Thấu tỏ bước ngoặt cuộc đời mà không đặt lễ, người xưa tin dễ hao tổn phúc phần. Lễ tượng trưng là lời tạ ơn trời đất, khép lại vòng nhân quả để lời nhắc từ lá số thành trợ lực, không thành gánh nặng." },
      { q: "Sau khi đặt lễ và viết lời nguyện thì sao?", a: "Bàn hương thắp đúng số nén hương và nến theo phẩm lễ, cháy liên tục 3 giờ. Bạn có thể quay lại bất cứ lúc nào để xem thời gian còn lại và đọc lại lời nguyện." },
      { q: "Star Notes có bắt mua bùa, đồ phong thủy giải hạn không?", a: "Tuyệt đối không. Chúng tôi không bán bùa ngải, không hù dọa hạn tam tai để ép mua. Lời khuyên tập trung vào hành động thực tế: năm nào tiến, năm nào thủ, hợp tác với ai và giữ tiền ra sao." },
      { q: "Đại Sư Vương Lộc là ai?", a: "Đại Sư Vương Lộc là đệ tử đời thứ 80 dòng Mao Sơn Thượng Thanh, truyền nhân Manh Phái Bát Tự — môn phái nổi tiếng chỉ ra bước ngoặt thực tế. Thầy chuyên tháo gỡ đại sự: đầu tư lớn, chọn đối tác, ngã rẽ hôn nhân và vận hạn gia đình." },
      { q: "Buổi gặp 1:1 diễn ra thế nào? Tôi không biết tiếng Trung?", a: "Gọi video riêng 60 phút, có phiên dịch tiếng Việt suốt buổi. Bạn chuẩn bị 5 câu hỏi quan trọng nhất; Đại Sư đối chiếu cả Bát Tự lẫn Tử Vi và giải đáp từng câu." },
      { q: "Ưu đãi chuyển 30% phí sang gặp Đại Sư hoạt động ra sao?", a: "Nếu đã trả phí bài luận mà vẫn còn băn khoăn, bạn bấm nút nhận ưu đãi. 30% phí được lưu vào tài khoản và trừ thẳng vào buổi gặp Đại Sư Vương Lộc — bạn chỉ thanh toán phần còn lại." },
      { q: "Xem trước vận mệnh có làm xui hay “mất thiêng” không?", a: "Cổ nhân nói: “Biết mệnh để thuận mệnh.” Theo Thiên – Địa – Nhân, lá số chỉ là một phần ba; hoàn cảnh và lựa chọn của bạn là hai phần còn lại. Biết trước năm dễ kẹt tiền giống xem dự báo thấy mưa thì mang ô — giữ vận chứ không mất phúc." },
      { q: "Không nhớ chính xác giờ sinh có xem được không?", a: "Được, nếu còn nhớ một khoảng giờ. Chọn khoảng đó để xem tạm theo mốc giữa, hoặc dùng công cụ tìm giờ để đối chiếu biến cố có năm cụ thể. Giờ ước lượng luôn được ghi rõ. Nếu hoàn toàn không biết, hãy kiểm tra giấy tờ hoặc hỏi người thân; xem chỉ tay và đặt buổi tư vấn không cần giờ sinh." },
      { q: "Hai người sinh cùng giờ, cùng nơi có số phận giống hệt nhau không?", a: "Lá số giống nhau nhưng đời khác nhau theo thứ tự sinh, tuổi cha mẹ và tuổi vợ/chồng. Bạn có thể bổ sung các chi tiết này (không bắt buộc) để bài luận tách hai người." },
      { q: "Tại sao chỉ dự báo đến hết tháng 12/2028?", a: "Dự báo 20 năm thường chung chung, không kiểm chứng được. Chúng tôi tập trung vào đại vận hiện tại và ba năm then chốt 2026, 2027, 2028 với tuổi chính xác, để bạn biết lúc nào hành động ngay bây giờ." },
      { q: "Thông tin ngày giờ sinh của tôi có bị lộ không?", a: "Không. Lá số được tính ngay trên trình duyệt của bạn, thông tin sinh không bao giờ bị bán hay chia sẻ. Liên kết tóm tắt khi chia sẻ không kèm tên hay ngày sinh." },
      { q: "Thanh toán VietQR có an toàn và tự động không?", a: "Có. Mỗi đơn có mã chuyển khoản riêng. Quét VietQR bằng bất kỳ ứng dụng ngân hàng Việt Nam nào, bài luận hoặc bàn hương sẽ tự mở khóa chỉ sau giây lát, không cần duyệt tay." },
    ],
  },
};

/** Bilingual FAQ; `limit` shows a preview with a link to the full /qa page. */
export function ReadingFaq({ limit, asPage }: { limit?: number; asPage?: boolean } = {}) {
  const { lang } = useLanguage();
  const vi = lang === "vi";
  const f = FAQ[vi ? "vi" : "en"];
  const items = limit ? f.items.slice(0, limit) : f.items;
  const H = asPage ? "h1" : "h2";
  return (
    <section className="reading-faq" aria-labelledby="faq-h">
      <p className="label">{f.kicker}</p>
      <H id="faq-h">{f.title}</H>
      <div className="faq-list">
        {items.map((x) => (
          <details key={x.q} className="faq-item">
            <summary>{x.q}</summary>
            <p>{x.a}</p>
          </details>
        ))}
      </div>
      {limit && (
        <p className="mt-4">
          <Link to="/qa" className="cta-box">{vi ? `Xem tất cả ${f.items.length} câu hỏi →` : `See all ${f.items.length} questions →`}</Link>
        </p>
      )}
      {asPage && (
        <p className="mt-6">
          <Link to="/tu-vi" className="cta-box">{vi ? "Lập lá số của bạn →" : "Calculate your own chart →"}</Link>
        </p>
      )}
    </section>
  );
}

export const FAQ_COUNT = { en: FAQ.en.items.length, vi: FAQ.vi.items.length };
