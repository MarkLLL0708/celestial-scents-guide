import { useState } from "react";
import { Share2, Link2, MessageCircle, Facebook, Instagram, Music2, Sparkles, Check, Loader2 } from "lucide-react";
import { useLanguage } from "@/i18n/provider";
import { useServerFn } from "@tanstack/react-start";
import { createSharedReading } from "@/data/share.functions";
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

const GUIDE = {
  en: {
    how: "How to share:",
    ig: { title: "📷 Link copied & opening Instagram!", steps: ["Direct Message (DM): hold down the chat bar → tap Paste to send to friends.", "Story: create a story → tap the Sticker icon → choose Link → paste here.", "Profile: paste the link into your Bio so followers can tap it."] },
    tk: { title: "♪ Link copied & opening TikTok!", steps: ["Direct Message: open a chat with a friend → tap Paste.", "Profile: go to Edit profile → paste into Website / Bio.", "Video: paste the link into your caption or the top pinned comment."] },
  },
  vi: {
    how: "Cách chia sẻ:",
    ig: { title: "📷 Đã sao chép liên kết & đang mở Instagram!", steps: ["Tin nhắn riêng (DM): giữ khung chat → chọn Dán (Paste) để gửi cho bạn bè.", "Story: tạo tin mới → biểu tượng Sticker → chọn Liên kết (Link) → dán vào.", "Trang cá nhân: dán vào mục Tiểu sử (Bio) trên trang cá nhân của bạn."] },
    tk: { title: "♪ Đã sao chép liên kết & đang mở TikTok!", steps: ["Tin nhắn: mở hộp thư bạn bè → giữ và chọn Dán (Paste).", "Trang cá nhân: vào Sửa hồ sơ → dán vào mục Trang web / Tiểu sử (Bio).", "Video: dán đường dẫn vào phần mô tả (caption) hoặc bình luận đầu tiên."] },
  },
};

/** Copies text, falling back to a hidden textarea where in-app browsers (Zalo, Facebook, TikTok) lack the clipboard API. */
async function copyText(text: string): Promise<boolean> {
  try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return true; } } catch { /* fall through */ }
  try {
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy"); ta.remove(); return ok;
  } catch { return false; }
}

export type ShareSnapshot = { tier: "free" | "premium" | "palm"; chapters: ShareChapter[] };

const PALM_T = {
  en: { kicker: "✦ Share your palm reading", title: "Send your palm highlights to a friend", body: "We create a summary page of your hand type and scores — never your photo — with an invitation for your friend to scan their own palm free.", invite: "See what my palm says on Tuvi12 — then scan your own palm free:" },
  vi: { kicker: "✦ Chia sẻ kết quả xem chỉ tay", title: "Gửi tóm tắt chỉ tay cho bạn bè", body: "Chúng tôi tạo trang tóm tắt cốt tướng và điểm số — không bao giờ kèm ảnh bàn tay — cùng lời mời bạn bè tự xem chỉ tay miễn phí.", invite: "Xem bàn tay mình nói gì trên Tuvi12 — rồi tự xem chỉ tay miễn phí:" },
};

/** Premium share card: builds a public summary page of the reading, then offers share actions. */
export function ShareReading({ prepare, kind = "tuvi" }: { prepare: () => Promise<ShareSnapshot>; kind?: "tuvi" | "palm" }) {
  const { lang } = useLanguage();
  const l = lang === "vi" ? "vi" : "en";
  const t = kind === "palm" ? { ...T[l], ...PALM_T[l] } : T[l];
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState("");
  const createShared = useServerFn(createSharedReading);

  async function create() {
    setBusy(true); setErr("");
    try {
      const snap = await prepare();
      const res = await createShared({ data: { lang: l, tier: snap.tier, chapters: snap.chapters } });
      if (!res.id) throw new Error(res.error ?? "failed");
      // Always hand out the public domain: preview addresses need a Lovable login and would dead-end for friends.
      const origin = window.location.hostname === "localhost" ? window.location.origin : "https://tuvi12.com";
      setUrl(`${origin}/share/${res.id}`);
    } catch { setErr(t.failed); } finally { setBusy(false); }
  }
  const text = t.invite;
  const copy = () => void copyText(`${text}\n${url}`).then((ok) => { if (ok) { setCopied(true); setTimeout(() => setCopied(false), 1800); } });
  const canNative = typeof navigator !== "undefined" && "share" in navigator;
  const isPhone = typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const flash = (hint: string) => { setNote(hint); setTimeout(() => setNote(""), 5000); };
  /** Phones: hand the link to the phone's share sheet so the real Zalo/TikTok/Instagram/Facebook app opens on the chat list.
   *  Without a share sheet: copy the link and tell the user to paste it in the app (no web pages that dead-end or loop). */
  const [guide, setGuide] = useState<"" | "ig" | "tk">("");
  /** Instagram/TikTok have no web composer: copy the link, open the app, and show how to paste it. */
  const openApp = async (which: "ig" | "tk") => {
    await copyText(url);
    setGuide(which);
    if (isPhone) window.location.href = which === "ig" ? "instagram://app" : "snssdk1233://";
    else window.open(which === "ig" ? "https://www.instagram.com/" : "https://www.tiktok.com/", "_blank", "noopener");
  };
  const shareTo = async (hint: string) => {
    if (canNative) {
      try { await navigator.share({ title: "Tuvi12", text, url }); return; }
      catch (e) { if ((e as Error)?.name === "AbortError") return; }
    }
    await copyText(`${text}\n${url}`);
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
            <a className="share-pill" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer"><Facebook size={16} aria-hidden /> Facebook</a>
            <button type="button" className="share-pill" onClick={() => void openApp("ig")}><Instagram size={16} aria-hidden /> Instagram</button>
            <button type="button" className="share-pill" onClick={() => void openApp("tk")}><Music2 size={16} aria-hidden /> TikTok</button>
            {canNative && <button type="button" className="share-pill" onClick={() => void shareTo(t.zaloNote)}><Share2 size={16} aria-hidden /> {t.native}</button>}
            <button type="button" className="share-pill gold" onClick={copy}>{copied ? <Check size={16} aria-hidden /> : <Link2 size={16} aria-hidden />} {copied ? t.copied : t.copy}</button>
          </div>
          {note && <p className="share-note" role="status">{note}</p>}
          {guide && (
            <div className="share-note" role="status">
              <p><strong>{GUIDE[l][guide].title}</strong></p>
              <p>{GUIDE[l].how}</p>
              <ul>{GUIDE[l][guide].steps.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          )}
        </>
      )}
      {err && <p role="alert" className="small">{err}</p>}
    </aside>
  );
}
