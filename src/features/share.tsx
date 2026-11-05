import { useState } from "react";
import { Share2, Link2, MessageCircle, Facebook, Instagram, Music2, Sparkles, Check, Loader2 } from "lucide-react";
import { useLanguage } from "@/i18n/provider";
import { supabase } from "@/integrations/supabase/client";
import type { ShareChapter } from "@/lib/shareSummary";

const T = {
  en: {
    kicker: "✦ Share your celestial blueprint",
    title: "Send your reading summary to a friend",
    body: "We create a private summary page of your chapters — no name or birth details — with an invitation for your friend to calculate their own chart for free.",
    create: "Create my summary link", creating: "Preparing your summary…",
    ready: "Your summary page is ready", native: "Share", copy: "Copy link", copied: "Link copied!", view: "Preview page",
    invite: "See my Tử Vi reading on Star Notes — then calculate your own chart for free:", failed: "Could not create the link. Please try again.",
    igNote: "Link copied — open Instagram and paste it into a message or story.", tkNote: "Link copied — open TikTok and paste it into a message or bio.",
    zaloNote: "Link copied — open Zalo and paste it into a chat.", fbNote: "Link copied — open Facebook or Messenger and paste it.",
  },
  vi: {
    kicker: "✦ Chia sẻ bản đồ vận mệnh",
    title: "Gửi bản tóm tắt lá số cho bạn bè",
    body: "Chúng tôi tạo một trang tóm tắt các phần luận giải — không kèm tên hay ngày sinh — cùng lời mời bạn bè tự lập lá số miễn phí.",
    create: "Tạo liên kết tóm tắt", creating: "Đang chuẩn bị bản tóm tắt…",
    ready: "Trang tóm tắt đã sẵn sàng", native: "Chia sẻ", copy: "Sao chép", copied: "Đã sao chép liên kết!", view: "Xem trang",
    invite: "Xem lá số Tử Vi của mình trên Star Notes — rồi tự lập lá số miễn phí của bạn:", failed: "Chưa tạo được liên kết, vui lòng thử lại.",
    igNote: "Đã sao chép liên kết — mở Instagram và dán vào tin nhắn hoặc story.", tkNote: "Đã sao chép liên kết — mở TikTok và dán vào tin nhắn hoặc bio.",
    zaloNote: "Đã sao chép liên kết — mở Zalo và dán vào khung chat.", fbNote: "Đã sao chép liên kết — mở Facebook hoặc Messenger và dán vào.",
  },
};

export type ShareSnapshot = { tier: "free" | "premium"; chapters: ShareChapter[] };

/** Premium share card: builds a public summary page of the reading, then offers share actions. */
export function ShareReading({ prepare }: { prepare: () => Promise<ShareSnapshot> }) {
  const { lang } = useLanguage();
  const l = lang === "vi" ? "vi" : "en";
  const t = T[l];
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState("");

  async function create() {
    setBusy(true); setErr("");
    try {
      const snap = await prepare();
      const { data, error } = await supabase.from("shared_readings").insert({ lang: l, tier: snap.tier, chapters: snap.chapters }).select("id").single();
      if (error || !data) throw error;
      setUrl(`${window.location.origin}/share/${data.id}`);
    } catch { setErr(t.failed); } finally { setBusy(false); }
  }
  const text = t.invite;
  const copy = () => void navigator.clipboard?.writeText(`${text}\n${url}`).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); });
  const canNative = typeof navigator !== "undefined" && "share" in navigator;
  const isPhone = typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const flash = (hint: string) => { setNote(hint); setTimeout(() => setNote(""), 5000); };
  /** Phones: hand the link to the phone's share sheet so the real Zalo/TikTok/Instagram/Facebook app opens on the chat list.
   *  Without a share sheet: copy the link and tell the user to paste it in the app (no web pages that dead-end or loop). */
  const shareTo = async (hint: string) => {
    if (canNative) {
      try { await navigator.share({ title: "Tuvi12", text, url }); return; }
      catch (e) { if ((e as Error)?.name === "AbortError") return; }
    }
    try { await navigator.clipboard?.writeText(`${text}\n${url}`); } catch { /* ignore */ }
    flash(hint);
  };

  return (
    <aside className="share-premium" aria-label={t.title}>
      <p className="share-kicker">{t.kicker}</p>
      <h3 className="share-title">{t.title}</h3>
      <p className="share-body">{t.body}</p>
      {!url ? (
        <button type="button" className="share-cta" onClick={create} disabled={busy}>
          {busy ? <Loader2 size={16} className="spin" aria-hidden /> : <Sparkles size={16} aria-hidden />}
          {busy ? t.creating : t.create}
        </button>
      ) : (
        <>
          <p className="share-ready"><Check size={14} aria-hidden /> {t.ready} · <a href={url} target="_blank" rel="noopener noreferrer">{t.view}</a></p>
          <div className="share-actions">
            <button type="button" className="share-pill zalo" onClick={() => void shareTo(t.zaloNote)}><MessageCircle size={16} aria-hidden /> Zalo</button>
            {isPhone
              ? <button type="button" className="share-pill" onClick={() => void shareTo(t.fbNote)}><Facebook size={16} aria-hidden /> Facebook</button>
              : <a className="share-pill" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer"><Facebook size={16} aria-hidden /> Facebook</a>}
            {isPhone && <button type="button" className="share-pill" onClick={() => void shareTo(t.igNote)}><Instagram size={16} aria-hidden /> Instagram</button>}
            {isPhone && <button type="button" className="share-pill" onClick={() => void shareTo(t.tkNote)}><Music2 size={16} aria-hidden /> TikTok</button>}
            {canNative && <button type="button" className="share-pill" onClick={() => void shareTo(t.zaloNote)}><Share2 size={16} aria-hidden /> {t.native}</button>}
            <button type="button" className="share-pill gold" onClick={copy}>{copied ? <Check size={16} aria-hidden /> : <Link2 size={16} aria-hidden />} {copied ? t.copied : t.copy}</button>
          </div>
          {note && <p className="share-note" role="status">{note}</p>}
        </>
      )}
      {err && <p role="alert" className="small">{err}</p>}
    </aside>
  );
}
