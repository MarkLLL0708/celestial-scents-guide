import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";

/** Gold Grand Master booking card, shared by the home page and the reading page. */
export function MasterCta() {
  const { lang } = useLanguage();
  const vi = lang === "vi";
  return (
    <div className="master-cta">
      <p className="label master-cta-badge">{vi ? "Thỉnh ý trực tiếp 1:1" : "Private 1-on-1 consultation"}</p>
      <h2>{vi ? "Luận giải trực tiếp 1:1 cùng Đại Sư Vương Lộc" : "Direct consultation with Master Wang Lu"}</h2>
      <p className="small muted">{vi ? "Đệ tử đời thứ 80 dòng Mao Sơn Thượng Thanh · Truyền nhân Manh Phái Bát Tự" : "80th-generation Maoshan Shangqing lineage · Inheritor of Traditional Mang Pai BaZi"}</p>
      <p>{vi ? "Đứng trước ngã rẽ lớn về sự nghiệp, hôn nhân, tiền bạc hay gia đình? Mang 5 câu hỏi quan trọng nhất đến gặp Đại Sư và nhận câu trả lời rõ ràng cho chính lá số của bạn." : "Facing a big decision in career, marriage, money or family? Bring your 5 most important questions to the Master and get clear answers for your own chart."}</p>
      <ul className="master-cta-points">
        <li>{vi ? "Gọi video riêng 60 phút" : "60-minute private video call"}</li>
        <li>{vi ? "Có phiên dịch tiếng Việt suốt buổi" : "Vietnamese interpreter included — no Chinese needed"}</li>
        <li>{vi ? "Lời khuyên cụ thể cho đúng hoàn cảnh của bạn" : "Concrete advice for your real situation"}</li>
      </ul>
      <Button asChild className="master-cta-btn"><Link to="/master">{vi ? "Đặt lịch luận giải 1:1 cùng Đại Sư →" : "Book my private 1-on-1 session →"}</Link></Button>
    </div>
  );
}
