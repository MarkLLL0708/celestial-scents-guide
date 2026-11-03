import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/data/auth";
import { useLanguage } from "@/i18n/provider";
import { vnd } from "@/i18n/membership";
import { INCENSE_BURN_MS, INCENSE_TIERS, incenseFlames, type IncenseTierId } from "@/lib/membership";
import { startIncenseOffering } from "@/data/membership.functions";
import censerAsset from "@/assets/incense-censer.png.asset.json";
import { PaymentDialog, type Checkout } from "@/features/payment";

const T = {
  en: {
    title: "Light a Heartfelt Incense · The Sacred Altar Offering",
    help: "As the ancients taught: “Never inspect destiny empty-handed; opening heaven's patterns requires an offering of gratitude.” Traditional belief holds that peeking into destiny without a token offering wears down personal merit, leaving life's path unbalanced.",
    help2: "Lighting a heartfelt incense is an ancient ritual of gratitude to heaven and earth. It seals your karmic balance, dispels leaks, and holds your personal prayer in sacred light for the next 3 hours.",
    signIn: "Sign in to make an offering",
    paid: "Your offering is received. Write your wish, then light the altar.",
    wish: "Your wish or prayer", wishPh: "Write your heartfelt wish…", light: "Light the altar",
    burning: (left: string) => `Burning for your wish · ${left} left`,
    done: "Your incense has burned completely. May your wish be fulfilled.",
    again: "Make another offering",
    tiers: { "binh-an": "Peace incense", "khai-van": "Opening-luck incense", "dai-cat": "Grand-blessing incense" },
    what: { "binh-an": "1 stick", "khai-van": "3 sticks", "dai-cat": "3 sticks + 2 red candles" },
    mean: { "binh-an": "Altar token to calm the spirit and smooth minor friction.", "khai-van": "Three sticks to empower wealth and open career doors.", "dai-cat": "Complete offering to dispel obstacles and welcome major fortune." },
  },
  vi: {
    title: "Thắp Nén Tâm Hương · Đặt Lễ Định Tâm",
    help: "Cổ nhân có câu: “Xem mệnh không xem không, khai thiên cơ phải có lễ nghênh phúc.” Người xưa quan niệm thấu tỏ số mệnh mà không đặt lễ dễ hao tổn phúc phần, quẻ khó đơm hoa.",
    help2: "Một nén tâm hương dâng lên là lời tạ ơn trời đất, thay cho lễ đặt quẻ để giữ vẹn duyên lành, hóa giải điểm nghẽn và thỉnh nguyện bình an cho chính bạn trong 3 giờ tới.",
    signIn: "Đăng nhập để đặt lễ",
    paid: "Đã nhận tấm lòng của bạn. Hãy viết lời nguyện rồi thắp hương.",
    wish: "Lời nguyện ước", wishPh: "Viết lời nguyện ước của bạn…", light: "Thắp hương",
    burning: (left: string) => `Đang thắp hương nguyện ước · Còn ${left}`,
    done: "Nén tâm hương đã cháy trọn vẹn. Nguyện ước của bạn được viên mãn.",
    again: "Đặt lễ thêm",
    tiers: { "binh-an": "Hương Bình An", "khai-van": "Hương Khai Vận", "dai-cat": "Hương Đại Cát" },
    what: { "binh-an": "1 nén hương", "khai-van": "3 nén hương", "dai-cat": "3 nén hương + 2 nến đỏ" },
    mean: { "binh-an": "Tạ lễ đặt quẻ, cầu tâm an & hóa giải điểm nghẽn nhẹ.", "khai-van": "Tam muội chân hương, trợ lực tài lộc & mở đường sự nghiệp.", "dai-cat": "Đại lễ định mệnh, tiêu trừ tai ách & chiêu tài đại lợi." },
  },
};

const STORE = "star-notes:incense";
type Offering = { tier: IncenseTierId; wish: string; litAt: number | null };
const TIPS = [39.7, 49.6, 58.9];
const CANDLES = [34.4, 66.5];

function Censer({ sticks, candles }: { sticks: number; candles: boolean }) {
  return (
    <div className="censer" data-lit={sticks > 0}>
      <img src={censerAsset.url} alt="" width={807} height={1300} />
      {TIPS.map((x, i) => ((i === 1 ? sticks >= 1 : sticks >= 3) ? <span key={x} className="ember" style={{ left: `${x}%` }}><i className="smoke" /></span> : null))}
      {candles && CANDLES.map((x) => <span key={x} className="flame" style={{ left: `${x}%` }} />)}
    </div>
  );
}

const left = (ms: number, vi: boolean) => {
  const m = Math.max(0, Math.ceil(ms / 60_000));
  const h = Math.floor(m / 60), r = m % 60;
  return vi ? `${h} giờ ${r} phút` : `${h}h ${r}m`;
};

/** Paid-only joss-stick offering: pay a tier, write a wish, light the altar for 3 hours. */
export function IncenseOffering() {
  const { lang } = useLanguage();
  const vi = lang === "vi";
  const t = T[vi ? "vi" : "en"];
  const { user } = useAccount();
  const start = useServerFn(startIncenseOffering);
  const [offering, setOffering] = useState<Offering | null>(null);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState<IncenseTierId | null>(null);
  const [checkout, setCheckout] = useState<Checkout | null>(null);
  const [err, setErr] = useState("");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => { try { const s = localStorage.getItem(STORE); if (s) setOffering(JSON.parse(s) as Offering); } catch { /* ignore */ } }, []);
  const save = (o: Offering | null) => { setOffering(o); try { if (o) localStorage.setItem(STORE, JSON.stringify(o)); else localStorage.removeItem(STORE); } catch { /* ignore */ } };
  const burning = offering?.litAt != null && now < offering.litAt + INCENSE_BURN_MS;
  useEffect(() => { if (!burning) return; const id = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(id); }, [burning]);

  const onPaid = useCallback(() => { if (pending) save({ tier: pending, wish: "", litAt: null }); setCheckout(null); }, [pending]);
  async function offer(tier: IncenseTierId) {
    setErr(""); setPending(tier);
    try { setCheckout(await start({ data: { tier } })); } catch { setErr(vi ? "Chưa tạo được mã, vui lòng thử lại." : "Could not start the offering. Please try again."); }
  }

  const finished = offering?.litAt != null && !burning;
  const flames = offering?.litAt != null && burning ? incenseFlames(offering.tier) : { sticks: 0, candles: false };

  return (
    <section className="incense" aria-labelledby="incense-h">
      <Censer sticks={flames.sticks} candles={flames.candles} />
      <div className="incense-side">
        <h3 id="incense-h">{t.title}</h3>
        {offering && offering.litAt == null ? (
          <form className="incense-wish" onSubmit={(e) => { e.preventDefault(); if (draft.trim()) save({ ...offering, wish: draft.trim(), litAt: Date.now() }); setNow(Date.now()); }}>
            <p className="incense-status">{t.paid}</p>
            <label className="sr-only" htmlFor="incense-wish">{t.wish}</label>
            <textarea id="incense-wish" className="input" rows={3} maxLength={200} required placeholder={t.wishPh} value={draft} onChange={(e) => setDraft(e.target.value)} />
            <Button type="submit" className="incense-btn">{t.light} · {t.what[offering.tier]}</Button>
          </form>
        ) : burning && offering ? (
          <div className="incense-card" role="status">
            <p className="incense-status">{t.burning(left(offering.litAt! + INCENSE_BURN_MS - now, vi))}</p>
            <blockquote>“{offering.wish}”</blockquote>
            <p className="muted small">{t.tiers[offering.tier]} · {t.what[offering.tier]}</p>
          </div>
        ) : (
          <>
            {finished && offering ? <div className="incense-card" role="status"><p className="incense-status">{t.done}</p><blockquote>“{offering.wish}”</blockquote></div> : <><p className="muted small">{t.help}</p><p className="muted small">{t.help2}</p></>}
            {user ? (
              <div className="incense-tiers" role="group" aria-label={finished ? t.again : t.title}>
                {INCENSE_TIERS.map((tier) => (
                  <button key={tier.id} type="button" className="tier" data-featured={tier.id === "khai-van"} onClick={() => void offer(tier.id)} title={t.mean[tier.id]}>
                    <span>{t.tiers[tier.id]}</span><em>{t.what[tier.id]}</em><small className="tier-mean">{t.mean[tier.id]}</small><strong>{vnd(tier.amount)}</strong>
                  </button>
                ))}
              </div>
            ) : (
              <Button asChild variant="outline"><Link to="/login" onClick={() => { try { sessionStorage.setItem("star-notes:after-login", window.location.pathname); } catch { /* ignore */ } }}>{t.signIn}</Link></Button>
            )}
          </>
        )}
        {err && <p role="alert">{err}</p>}
      </div>
      <PaymentDialog checkout={checkout} onClose={() => setCheckout(null)} onPaid={onPaid} />
    </section>
  );
}

export function AltarInvite() {
  const { lang } = useLanguage();
  const vi = lang === "vi";
  return (
    <section className="altar-invite" aria-label={vi ? "Gian thờ tâm hương" : "Altar sanctuary"}>
      <img src={censerAsset.url} alt="" width={807} height={1300} />
      <div>
        <p className="label">{vi ? "Xem mệnh không xem không" : "Destiny is never read empty-handed"}</p>
        <h3>{vi ? "Thắp Nén Tâm Hương · Đặt Lễ Định Tâm" : "Light a Heartfelt Incense"}</h3>
        <p className="muted small">{vi ? "Vào gian thờ, viết lời nguyện và thắp hương giữ sáng trong 3 giờ." : "Enter the altar, write your wish and keep it glowing for 3 hours."}</p>
        <Button asChild className="incense-btn"><Link to="/altar">{vi ? "Vào Gian Thờ Tâm Hương →" : "Enter the Altar Sanctuary →"}</Link></Button>
      </div>
    </section>
  );
}
