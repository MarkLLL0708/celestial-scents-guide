import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";
import { applyReadingCredit } from "@/data/membership.functions";

/** After paid chapters: not satisfied or unsure? Move 30% of the reading fee to a Master Wang Lu session. */
export function ReadingGuarantee() {
  const { lang } = useLanguage();
  const vi = lang === "vi";
  const apply = useServerFn(applyReadingCredit);
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function go() {
    setBusy(true); setErr("");
    try {
      const r = await apply();
      if (r.error === "refund_requested") setErr(vi ? "Đơn này đang có yêu cầu hoàn tiền nên không thể chuyển thành tín dụng." : "This order has a refund request, so it can't be turned into credit.");
      else if (r.error) setErr(vi ? "Ưu đãi này dành cho bài luận đã thanh toán." : "This credit is for paid readings.");
      else await navigate({ to: "/master", hash: "master-form" });
    } catch { setErr(vi ? "Chưa chuyển được, vui lòng thử lại." : "Could not apply the credit. Please try again."); }
    finally { setBusy(false); }
  }
  return (
    <div className="master-cta">
      <p className="label master-cta-badge">{vi ? "Cam kết độ chuẩn xác & giải đáp mọi nghi vấn" : "Accuracy assurance & resolving every doubt"}</p>
      <h2>{vi ? "Còn băn khoăn? Mang lá số đến gặp Đại Sư Vương Lộc" : "Still have doubts? Bring your chart to Master Wang Lu"}</h2>
      <p>{vi
        ? "Bài luận giúp bạn nhìn rõ đại cục và chu kỳ vận hạn. Nếu bạn còn nghi vấn về độ chuẩn xác, hoặc bài đọc chưa chạm đúng hoàn cảnh thực tế của bạn, hãy mang lá số cùng những câu hỏi còn dang dở đến gặp trực tiếp Đại Sư Vương Lộc (Đệ tử đời thứ 80 dòng Mao Sơn Thượng Thanh · Truyền nhân Manh Phái Bát Tự). Đại Sư đối chiếu Bát Tự và Tử Vi, chỉ rõ căn nguyên và đưa ra lời khuyên hành động dứt khoát cho đúng tình huống của bạn."
        : "This reading outlines your blueprint and cycles. If you doubt its accuracy, or it has not reached the reality of your situation, bring your chart and unresolved questions to Master Wang Lu (80th-generation Maoshan Shangqing lineage · Inheritor of Traditional Mang Pai BaZi). He cross-examines your BaZi and Tử Vi, pinpoints the root cause and gives concrete counsel for your exact situation."}</p>
      <p><strong>{vi ? "Chuyển ngay 30% phí xem lá số đã thanh toán sang buổi gặp 1:1 — số tiền được trừ thẳng vào tài khoản, bạn chỉ thanh toán phần còn lại." : "Instantly move 30% of your reading fee to this 1-on-1 session — it is credited to your account and you pay only the balance."}</strong></p>
      <ul className="master-cta-points">
        <li>{vi ? "60 phút gọi video riêng tư 1:1 cùng Đại Sư" : "60-minute confidential 1-on-1 video call"}</li>
        <li>{vi ? "Phiên dịch tiếng Việt xuyên suốt buổi" : "Vietnamese interpreter throughout"}</li>
        <li>{vi ? "Giải đáp 5 câu hỏi trọng yếu và mọi nghi vấn từ bài luận" : "Your 5 key questions and every doubt from this reading"}</li>
      </ul>
      <Button type="button" className="master-cta-btn" disabled={busy} onClick={() => void go()}>{vi ? "Chuyển 30% phí sang gặp Đại Sư 1:1 →" : "Apply 30% credit to consult Master Wang Lu →"}</Button>
      {err && <p role="alert">{err}</p>}
    </div>
  );
}
