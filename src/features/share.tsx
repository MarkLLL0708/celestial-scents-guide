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
    igNote: "Link copied — paste it into your Instagram story or bio!", tkNote: "Link copied — paste it into your TikTok bio or video!",
  },
  vi: {
    kicker: "✦ Chia sẻ bản đồ vận mệnh",
    title: "Gửi bản tóm tắt lá số cho bạn bè",
    body: "Chúng tôi tạo một trang tóm tắt các phần luận giải — không kèm tên hay ngày sinh — cùng lời mời bạn bè tự lập lá số miễn phí.",
    create: "Tạo liên kết tóm tắt", creating: "Đang chuẩn bị bản tóm tắt…",
    ready: "Trang tóm tắt đã sẵn sàng", native: "Chia sẻ", copy: "Sao chép", copied: "Đã sao chép liên kết!", view: "Xem trang",
    invite: "Xem lá số Tử Vi của mình trên Star Notes — rồi tự lập lá số miễn phí của bạn:", failed: "Chưa tạo được liên kết, vui lòng thử lại.",
    igNote: "Đã sao chép liên kết — dán vào story hoặc bio Instagram nhé!", tkNote: "Đã sao chép liên kết — dán vào bio hoặc video TikTok nhé!",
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
  /** Instagram & TikTok have no web share-intent URL: copy the link, open the app/site, show a hint. */
  const copyAndOpen = (appUrl: string, hint: string) => void navigator.clipboard?.writeText(`${text}\n${url}`).then(() => {
    setNote(hint); setTimeout(() => setNote(""), 4000);
    window.open(appUrl, "_blank", "noopener,noreferrer");
  });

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
            <a className="share-pill zalo" href={`https://zalo.me/share?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" onClick={copy}><MessageCircle size={16} aria-hidden /> Zalo</a>
            <a className="share-pill" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer"><Facebook size={16} aria-hidden /> Facebook</a>
            <button type="button" className="share-pill" onClick={() => copyAndOpen("https://www.instagram.com", t.igNote)}><Instagram size={16} aria-hidden /> Instagram</button>
            <button type="button" className="share-pill" onClick={() => copyAndOpen("https://www.tiktok.com", t.tkNote)}><Music2 size={16} aria-hidden /> TikTok</button>
            {canNative && <button type="button" className="share-pill" onClick={() => void navigator.share({ title: "Star Notes", text, url }).catch(() => {})}><Share2 size={16} aria-hidden /> {t.native}</button>}
            <button type="button" className="share-pill gold" onClick={copy}>{copied ? <Check size={16} aria-hidden /> : <Link2 size={16} aria-hidden />} {copied ? t.copied : t.copy}</button>
          </div>
          {note && <p className="share-note" role="status">{note}</p>}
        </>
      )}
      {err && <p role="alert" className="small">{err}</p>}
    </aside>
  );
}
