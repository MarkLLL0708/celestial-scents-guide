import { useEffect, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/data/auth";
import { useLanguage } from "@/i18n/provider";
import { sendContact } from "@/data/contact.functions";
import { SUPPORT_ZALO_URL } from "@/features/refunds";

type Topic = "method" | "payment" | "master" | "other";

const T = {
  en: {
    title: "Contact us", intro: "Ask anything about your chart, payment or Master sessions. You get an answer on this page right away, and our team follows up by email when a person is needed.",
    name: "Your name", email: "Email", topic: "Topic", message: "Your message", send: "Send message", sending: "Sending…",
    topics: { method: "Tử Vi & method", payment: "Payment & unlocking", master: "Master Wang Lu session", other: "Something else" } as Record<Topic, string>,
    answer: "Our answer", ticket: (t: string) => `Ticket #${t}`, escalated: "Our team will also check this and reply by email.", another: "Ask another question",
    limited: "You've sent several messages this hour. Please try again later.", error: "Something went wrong. Please try again.",
  },
  vi: {
    title: "Liên hệ", intro: "Hỏi bất cứ điều gì về lá số, thanh toán hoặc buổi tư vấn với Đại Sư. Bạn nhận câu trả lời ngay trên trang này, và đội ngũ sẽ phản hồi qua email khi cần người hỗ trợ.",
    name: "Tên của bạn", email: "Email", topic: "Chủ đề", message: "Nội dung", send: "Gửi tin nhắn", sending: "Đang gửi…",
    topics: { method: "Tử Vi & phương pháp", payment: "Thanh toán & mở khoá", master: "Buổi tư vấn Đại Sư Vương Lộ", other: "Vấn đề khác" } as Record<Topic, string>,
    answer: "Câu trả lời", ticket: (t: string) => `Mã phiếu #${t}`, escalated: "Đội ngũ cũng sẽ kiểm tra và phản hồi qua email.", another: "Gửi câu hỏi khác",
    limited: "Bạn đã gửi nhiều tin nhắn trong giờ này. Vui lòng thử lại sau.", error: "Đã có lỗi. Vui lòng thử lại.",
  },
};

export function ContactPage() {
  const { lang } = useLanguage();
  const t = T[lang === "vi" ? "vi" : "en"];
  const { user } = useAccount();
  const send = useServerFn(sendContact);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<Topic>("method");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [result, setResult] = useState<{ ticket: string; answer: string; escalated: boolean } | null>(null);
  useEffect(() => { if (user?.email) setEmail((e) => e || user.email!); }, [user]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const r = await send({ data: { name, email, topic, message, lang: lang === "vi" ? "vi" : "en" } });
      if (r.ok) setResult({ ticket: r.ticket, answer: r.answer, escalated: r.escalated });
      else setErr(r.reason === "limited" ? t.limited : t.error);
    } catch { setErr(t.error); } finally { setBusy(false); }
  }

  return (
    <div className="narrow stack contact-page">
      <h1>{t.title}</h1>
      <p className="muted">{t.intro}</p>
      {result ? (
        <section className="member-card stack" aria-live="polite">
          <p className="label">{t.answer} · {t.ticket(result.ticket)}</p>
          <p style={{ whiteSpace: "pre-line" }}>{result.answer}</p>
          {result.escalated && <p className="small muted">{t.escalated}</p>}
          {result.escalated && (
            <a className="chat-zalo" href={SUPPORT_ZALO_URL} target="_blank" rel="noopener noreferrer">
              {lang === "vi" ? "Nhắn qua Zalo để được hỗ trợ ngay →" : "Chat with us on Zalo now →"}
            </a>
          )}
          <Button variant="outline" onClick={() => { setResult(null); setMessage(""); }}>{t.another}</Button>
        </section>
      ) : (
        <form onSubmit={submit} className="stack">
          <label>{t.name}<input className="input" required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label>{t.email}<input className="input" type="email" required maxLength={255} value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label>{t.topic}
            <select className="input" value={topic} onChange={(e) => setTopic(e.target.value as Topic)}>
              {(Object.keys(t.topics) as Topic[]).map((k) => <option key={k} value={k}>{t.topics[k]}</option>)}
            </select>
          </label>
          <label>{t.message}<textarea className="input" rows={6} required minLength={5} maxLength={1500} value={message} onChange={(e) => setMessage(e.target.value)} /></label>
          {err && <p role="alert">{err}</p>}
          <Button type="submit" disabled={busy}>{busy ? t.sending : t.send}</Button>
        </form>
      )}
    </div>
  );
}
