import { useEffect, useRef, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { MessageCircle, Send, X } from "lucide-react";
import { useLanguage } from "@/i18n/provider";
import { chatAsk } from "@/data/contact.functions";

import { SUPPORT_ZALO_URL } from "@/features/refunds";

type Msg = { role: "user" | "assistant"; content: string; zalo?: boolean };

export function ChatBubble() {
  const { lang } = useLanguage();
  const vi = lang === "vi";
  const ask = useServerFn(chatAsk);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => { list.current?.scrollTo?.({ top: list.current.scrollHeight }); }, [msgs, busy]);
  useEffect(() => {
    try { setHidden(localStorage.getItem("sn:chat-fab") === "off"); } catch { /* ignore */ }
    const on = () => setOpen(true);
    window.addEventListener("sn:open-chat", on);
    return () => window.removeEventListener("sn:open-chat", on);
  }, []);
  const dismiss = () => { try { localStorage.setItem("sn:chat-fab", "off"); } catch { /* ignore */ } setHidden(true); };

  async function submit(e: FormEvent) {
    e.preventDefault();
    const q = text.trim();
    if (!q || busy) return;
    const next = [...msgs, { role: "user" as const, content: q.slice(0, 1000) }].slice(-12);
    setMsgs(next); setText(""); setBusy(true);
    try {
      const r = await ask({ data: { lang: vi ? "vi" : "en", messages: next.map(({ role, content }) => ({ role, content })) } });
      setMsgs([...next, { role: "assistant", content: r.answer, zalo: r.escalated }]);
    } catch {
      setMsgs([...next, { role: "assistant", content: vi ? "Đã có lỗi. Bạn có thể nhắn đội ngũ qua Zalo." : "Something went wrong. You can message our team on Zalo.", zalo: true }]);
    } finally { setBusy(false); }
  }

  return (
    <div className="chat-bubble-root">
      {open && (
        <section className="chat-panel" role="dialog" aria-label={vi ? "Trợ lý Star Notes" : "Star Notes assistant"}>
          <header className="chat-head">
            <span className="label">{vi ? "Trợ lý Star Notes" : "Star Notes assistant"}</span>
            <button type="button" className="chat-close" aria-label={vi ? "Đóng" : "Close"} onClick={() => setOpen(false)}><X size={18} /></button>
          </header>
          <div className="chat-list" ref={list} aria-live="polite">
            <p className="chat-msg chat-ai">{vi ? "Xin chào! Bạn muốn hỏi gì về lá số, thanh toán hay buổi tư vấn với Đại Sư?" : "Hi! Ask me anything about your chart, payment or a Master session."}</p>
            {msgs.map((m, i) => (
              <div key={i} className="stack" style={{ gap: 6 }}>
                <p className={`chat-msg ${m.role === "user" ? "chat-user" : "chat-ai"}`}>{m.content}</p>
                {m.zalo && (
                  <a className="chat-zalo" href={SUPPORT_ZALO_URL} target="_blank" rel="noopener noreferrer">
                    {vi ? "Nhắn qua Zalo để được hỗ trợ ngay →" : "Chat with us on Zalo →"}
                  </a>
                )}
              </div>
            ))}
            {busy && <p className="chat-msg chat-ai muted">{vi ? "Đang trả lời…" : "Typing…"}</p>}
          </div>
          <form className="chat-form" onSubmit={submit}>
            <input className="chat-input" value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} placeholder={vi ? "Nhập câu hỏi…" : "Type your question…"} aria-label={vi ? "Câu hỏi" : "Question"} />
            <button type="submit" className="chat-send" disabled={busy || !text.trim()} aria-label={vi ? "Gửi" : "Send"}><Send size={16} /></button>
          </form>
        </section>
      )}
      {!hidden && !open && (
        <div className="chat-fab-wrap">
          <button type="button" className="chat-fab" aria-label={vi ? "Mở trò chuyện" : "Open chat"} aria-expanded={false} onClick={() => setOpen(true)}>
            <MessageCircle size={22} />
          </button>
          <button type="button" className="chat-fab-dismiss" aria-label={vi ? "Ẩn nút trò chuyện" : "Hide chat button"} onClick={dismiss}><X size={12} /></button>
        </div>
      )}
    </div>
  );
}
