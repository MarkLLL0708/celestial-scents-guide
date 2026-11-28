import { useEffect, useState } from "react";
import { Share2, Link2, MessageCircle, Facebook, Instagram, Music2, Sparkles, Check, Loader2 } from "lucide-react";
import { useLanguage } from "@/i18n/provider";
import { useServerFn } from "@tanstack/react-start";
import { createSharedReading } from "@/data/share.functions";
import type { ShareChapter } from "@/lib/shareSummary";
import { copyText } from "@/lib/copyText";

const T = {
  en: {
    kicker: "✦ Share your celestial blueprint",
    title: "Share on Zalo, Facebook or TikTok",
    body: "Your friends see your highlights — never your name or birth details — and can make their own chart free.",
    create: "Create my summary link", creating: "Preparing your summary…",
    ready: "Your summary page is ready", native: "Share", copy: "Copy link", copied: "Link copied!", view: "Preview page",
    invite: "Check out my reading! Some of these hit surprisingly close — take a look, then see what your own chart says:", failed: "Could not create the link. Please try again.",
    igNote: "Link copied — open Instagram and paste it into a message or story.", tkNote: "Message and link copied — open TikTok, then paste into a chat, caption or bio.",
    zaloNote: "Link copied — open Zalo and paste it into a chat.", fbNote: "Link copied — open Facebook or Messenger and paste it.",
  },
  vi: {
    kicker: "✦ Chia sẻ bản đồ vận mệnh",
    title: "Chia sẻ lên Zalo, Facebook, TikTok",
    body: "Bạn bè xem điểm nổi bật của bạn — không kèm tên hay ngày sinh — và tự lập lá số miễn phí.",
    create: "Tạo liên kết tóm tắt", creating: "Đang chuẩn bị bản tóm tắt…",
    ready: "Trang tóm tắt đã sẵn sàng", native: "Chia sẻ", copy: "Sao chép", copied: "Đã sao chép liên kết!", view: "Xem trang",
    invite: "Vào xem bài luận giải của mình này! Nhiều điểm trúng phết — bạn xem rồi thử lá số của bạn nhé:", failed: "Chưa tạo được liên kết, vui lòng thử lại.",
    igNote: "Đã sao chép liên kết — mở Instagram và dán vào tin nhắn hoặc story.", tkNote: "Đã sao chép lời nhắn và liên kết — mở TikTok rồi dán vào tin nhắn, mô tả hoặc bio.",
    zaloNote: "Đã sao chép liên kết — mở Zalo và dán vào khung chat.", fbNote: "Đã sao chép liên kết — mở Facebook hoặc Messenger và dán vào.",
  },
};

const GUIDE = {
  en: {
    how: "How to share:",
    ig: { title: "📷 Message & link copied for Instagram", steps: ["Direct Message (DM): hold down the chat bar → tap Paste to send to friends.", "Story: create a story → tap the Sticker icon → choose Link → paste here.", "Profile: paste the link into your Bio so followers can tap it."] },
    tk: { title: "♪ Message & link copied for TikTok", steps: ["Direct Message: open a chat with a friend → tap Paste.", "Profile: go to Edit profile → paste into Website / Bio.", "Video: paste the link into your caption or the top pinned comment."] },
  },
  vi: {
    how: "Cách chia sẻ:",
    ig: { title: "📷 Đã sao chép lời nhắn & liên kết cho Instagram", steps: ["Tin nhắn riêng (DM): giữ khung chat → chọn Dán (Paste) để gửi cho bạn bè.", "Story: tạo tin mới → biểu tượng Sticker → chọn Liên kết (Link) → dán vào.", "Trang cá nhân: dán vào mục Tiểu sử (Bio) trên trang cá nhân của bạn."] },
    tk: { title: "♪ Đã sao chép lời nhắn & liên kết cho TikTok", steps: ["Tin nhắn: mở hộp thư bạn bè → giữ và chọn Dán (Paste).", "Trang cá nhân: vào Sửa hồ sơ → dán vào mục Trang web / Tiểu sử (Bio).", "Video: dán đường dẫn vào phần mô tả (caption) hoặc bình luận đầu tiên."] },
  },
};

export type ShareSnapshot = { tier: "free" | "premium" | "palm" | "number" | "compatibility"; chapters: ShareChapter[] };

const PALM_T = {
  en: { kicker: "✦ Share your palm reading", title: "Share on Zalo, Facebook or TikTok", body: "Friends see your hand type and scores — never your photo — and can scan their own palm free.", invite: "Check out my palm reading! See what my hand says — then scan yours and compare:" },
  vi: { kicker: "✦ Chia sẻ kết quả xem chỉ tay", title: "Chia sẻ lên Zalo, Facebook, TikTok", body: "Bạn bè xem cốt tướng và điểm số — không bao giờ thấy ảnh bàn tay — và tự xem chỉ tay miễn phí.", invite: "Vào xem kết quả chỉ tay của mình này! Thấy chuẩn ghê — bạn quét thử xem tay bạn nói gì nhé:" },
};

const NUMBER_T = {
  en: { kicker: "✦ Share your lucky number reading", title: "Share on Zalo, Facebook or TikTok", body: "Friends see your number's verdict — never your name or birth date — and can check their own free.", invite: "Check out my number reading! See if my 4 digits bring me luck — then try yours:" },
  vi: { kicker: "✦ Chia sẻ kết quả luận số", title: "Chia sẻ lên Zalo, Facebook, TikTok", body: "Bạn bè xem lời luận số của bạn — không kèm tên hay ngày sinh — và tự xem số của mình miễn phí.", invite: "Vào xem luận 4 số của mình này! Xem số mình hợp hay khắc — bạn nhập thử số của bạn xem sao:" },
};

/** Premium share card: builds a public summary page of the reading, then offers share actions. */
export function ShareReading({ prepare, kind = "tuvi" }: { prepare: () => Promise<ShareSnapshot>; kind?: "tuvi" | "palm" | "number" | "compatibility" }) {
  const { lang } = useLanguage();
  const l = lang === "vi" ? "vi" : "en";
  const t = kind === "compatibility" ? { ...T[l], kicker: l === "vi" ? "Chia sẻ kết quả hợp đôi" : "Share your couple reading", body: l === "vi" ? "Chỉ chia sẻ điểm nổi bật miễn phí, không kèm tên, ngày giờ hay nơi sinh của cả hai." : "Share only free highlights — neither person's name, birth date, time or place is included.", invite: l === "vi" ? "Vào xem kết quả hợp đôi của tụi mình này! Đúng mấy điểm giao tiếp với bất đồng luôn — bạn và người ấy thử xem sao nhé:" : "Check out our couple reading! It nailed how we talk and where we clash — try it with your partner:" } : kind === "palm" ? { ...T[l], ...PALM_T[l] } : kind === "number" ? { ...T[l], ...NUMBER_T[l] } : T[l];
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
  // Prepare the link as soon as the card shows, so every platform button works in one tap.
  useEffect(() => { void create(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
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
    // TikTok/Instagram ignore links passed on launch, so opening the app dead-ends on the feed.
    // Phones: the share sheet hands message + link to the real app's chat picker. Otherwise copy and explain.
    if (isPhone && canNative) {
      try { await navigator.share({ title: "Tuvi12", text, url }); return; }
      catch (e) { if ((e as Error)?.name === "AbortError") return; }
    }
    await copyText(`${text}\n${url}`);
    setGuide(which);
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
      {busy && !url && <p className="share-ready"><Loader2 size={14} className="spin" aria-hidden /> {t.creating}</p>}
      {err && !url && <button type="button" className="share-cta" onClick={create}><Sparkles size={16} aria-hidden /> {l === "vi" ? "Thử lại" : "Try again"}</button>}
      {url && (
        <>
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
