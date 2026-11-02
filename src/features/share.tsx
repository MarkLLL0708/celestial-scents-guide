import { useState } from "react";
import { Share2, Link2, MessageCircle, Facebook } from "lucide-react";
import { useLanguage } from "@/i18n/provider";

const T = {
  en: { title: "Share with a friend", invite: "Discover your own free Tử Vi chart on Star Notes →", native: "Share", copy: "Copy link", copied: "Copied", zalo: "Zalo" },
  vi: { title: "Chia sẻ cho bạn bè", invite: "Xem lá số Tử Vi miễn phí của bạn tại Star Notes →", native: "Chia sẻ", copy: "Chép liên kết", copied: "Đã chép", zalo: "Zalo" },
};

/** Share buttons for a reading: shares the one-line takeaway plus an invite for friends to try their own chart. Birth details are never included. */
export function ShareReading({ quote }: { quote?: string }) {
  const { lang } = useLanguage();
  const t = T[lang === "vi" ? "vi" : "en"];
  const [copied, setCopied] = useState(false);
  const url = typeof window === "undefined" ? "/tu-vi" : `${window.location.origin}/tu-vi`;
  const text = `${quote ? `“${quote.slice(0, 180)}”\n\n` : ""}${t.invite}`;
  const full = `${text}\n${url}`;
  const canNative = typeof navigator !== "undefined" && "share" in navigator;
  const copy = () => void navigator.clipboard?.writeText(full).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); });

  return (
    <div className="share-line" role="group" aria-label={t.title}>
      <span className="share-label">{t.title}</span>
      {canNative && <button type="button" className="share-icon" aria-label={t.native} title={t.native} onClick={() => void navigator.share({ title: "Star Notes", text, url }).catch(() => {})}><Share2 size={16} aria-hidden /></button>}
      <a className="share-icon" aria-label="Zalo" title="Zalo" href={`https://zalo.me/share?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" onClick={copy}><MessageCircle size={16} aria-hidden /></a>
      <a className="share-icon" aria-label="Facebook" title="Facebook" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer"><Facebook size={16} aria-hidden /></a>
      <button type="button" className="share-icon" aria-label={t.copy} title={t.copy} onClick={copy}><Link2 size={16} aria-hidden /></button>
      {copied && <span className="share-label" role="status">{t.copied}</span>}
    </div>
  );
}
