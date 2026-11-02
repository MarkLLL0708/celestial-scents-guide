import { useCallback, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/data/auth";
import { useLanguage } from "@/i18n/provider";
import { vnd } from "@/i18n/membership";
import { INCENSE_INTENTIONS, INCENSE_TIERS, type IncenseTierId } from "@/lib/membership";
import { startIncenseOffering } from "@/data/membership.functions";
import censerAsset from "@/assets/incense-censer.jpg.asset.json";
import { PaymentDialog, type Checkout } from "@/features/payment";

const T = {
  en: {
    title: "Light a heartfelt incense", help: "Tap the incense to light one stick for free. If the reading touched you, you may offer more — every gift is voluntary.",
    tap: "Tap to light", lit: "Your incense is lit. May your wish be heard.", choose: "Your wish", offer: "Offer", signIn: "Sign in to make an offering",
    thanks: "Thank you for your offering. Three sticks now burn for you.",
    intentions: { peace: "Peace", wealth: "Prosperity", love: "Love", clarity: "Clarity" },
    tiers: { "binh-an": "Peace incense", "khai-van": "Opening-luck incense", "dai-cat": "Great-blessing incense" },
  },
  vi: {
    title: "Thắp nén tâm hương", help: "Chạm vào nén hương để thắp miễn phí một nén. Nếu bài luận chạm đến bạn, có thể tùy tâm cúng dường thêm.",
    tap: "Chạm để thắp", lit: "Hương đã thắp. Nguyện điều lành đến với bạn.", choose: "Lời nguyện", offer: "Cúng dường", signIn: "Đăng nhập để cúng dường",
    thanks: "Cảm tạ tấm lòng của bạn. Ba nén hương đang cháy cho bạn.",
    intentions: { peace: "Cầu bình an", wealth: "Cầu tài lộc", love: "Cầu tình duyên", clarity: "Cầu khai vận" },
    tiers: { "binh-an": "Hương Bình An", "khai-van": "Hương Khai Vận", "dai-cat": "Hương Đại Cát" },
  },
};

const TIPS = [39.7, 49.6, 58.9];

function Censer({ lit, onTap, label }: { lit: number; onTap: () => void; label: string }) {
  return (
    <button type="button" className="censer" onClick={onTap} aria-label={label} data-lit={lit > 0}>
      <img src={censerAsset.url} alt="" width={807} height={1300} />
      {TIPS.map((x, i) => {
        const on = i === 1 ? lit >= 1 : lit >= 3;
        return on ? <span key={x} className="ember" style={{ left: `${x}%` }}><i className="smoke" /></span> : null;
      })}
    </button>
  );
}

/** Digital joss-stick offering: one free stick by tapping, optional 19k/49k/99k donation via VietQR. */
export function IncenseOffering() {
  const { lang } = useLanguage();
  const t = T[lang === "vi" ? "vi" : "en"];
  const { user } = useAccount();
  const start = useServerFn(startIncenseOffering);
  const [lit, setLit] = useState(0);
  const [wish, setWish] = useState<(typeof INCENSE_INTENTIONS)[number]>("peace");
  const [checkout, setCheckout] = useState<Checkout | null>(null);
  const [thanked, setThanked] = useState(false);
  const [err, setErr] = useState("");
  const onPaid = useCallback(() => { setLit(3); setThanked(true); setCheckout(null); }, []);

  async function offer(tier: IncenseTierId) {
    setErr("");
    try { setCheckout(await start({ data: { tier } })); } catch { setErr(lang === "vi" ? "Chưa tạo được mã, vui lòng thử lại." : "Could not start the offering. Please try again."); }
  }

  return (
    <section className="incense" aria-labelledby="incense-h">
      <Censer lit={lit} onTap={() => setLit((n) => Math.max(n, 1))} label={t.tap} />
      <div className="incense-side">
        <h3 id="incense-h">{t.title}</h3>
        <p className="muted small">{t.help}</p>
        <p role="status" className="incense-status">{thanked ? t.thanks : lit ? t.lit : `↑ ${t.tap}`}</p>
        {lit > 0 && (
          <>
            <div className="incense-row" role="group" aria-label={t.choose}>
              {INCENSE_INTENTIONS.map((w) => (
                <button key={w} type="button" className="chip" aria-pressed={wish === w} onClick={() => setWish(w)}>{t.intentions[w]}</button>
              ))}
            </div>
            {user ? (
              <div className="incense-tiers">
                {INCENSE_TIERS.map((tier) => (
                  <button key={tier.id} type="button" className="tier" data-featured={tier.id === "khai-van"} onClick={() => void offer(tier.id)}>
                    <span>{t.tiers[tier.id]}</span><strong>{vnd(tier.amount)}</strong>
                  </button>
                ))}
              </div>
            ) : (
              <Button asChild variant="outline"><Link to="/login" onClick={() => { try { sessionStorage.setItem("star-notes:after-login", window.location.pathname); } catch { /* ignore */ } }}>{t.signIn}</Link></Button>
            )}
            {err && <p role="alert">{err}</p>}
          </>
        )}
      </div>
      <PaymentDialog checkout={checkout} onClose={() => setCheckout(null)} onPaid={onPaid} />
    </section>
  );
}
