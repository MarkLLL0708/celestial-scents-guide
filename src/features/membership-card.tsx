import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { myMembership } from "@/data/membership.functions";
import { useLanguage } from "@/i18n/provider";
import { membershipText } from "@/i18n/membership";
import { PREMIUM_PRICE_VND } from "@/lib/membership";

type Membership = Awaited<ReturnType<typeof myMembership>>;
const vnd = (n: number) => `${n.toLocaleString("vi-VN")} ₫`;

/** Account summary: free vs full-reading status, not-accurate 30% credit, Grand Master sessions. */
export function MembershipCard() {
  const { lang } = useLanguage();
  const m = membershipText(lang);
  const load = useServerFn(myMembership);
  const [me, setMe] = useState<Membership | null>(null);
  useEffect(() => { void load().then(setMe).catch(() => setMe(null)); }, [load]);
  if (!me) return null;
  const vi = lang === "vi";
  const status = (s: string) => (vi ? ({ submitted: "đang xem xét", approved: "đã duyệt", rejected: "không được duyệt" } as Record<string, string>)[s] : ({ submitted: "under review", approved: "approved", rejected: "not approved" } as Record<string, string>)[s]) ?? s;
  return (
    <div className="you-cards">
      <section className={`you-plan${me.premium ? " you-plan-paid" : ""}`} aria-labelledby="plan-h">
        <span className="label you-plan-badge">{me.premium ? (vi ? "Đã mở khóa" : "Full reading unlocked") : (vi ? "Gói miễn phí" : "Free plan")}</span>
        <h2 id="plan-h">{me.premium ? (vi ? "Bạn có toàn bộ bài luận 2027–2028" : "You have the full 2027–2028 reading") : (vi ? "Bạn đang xem 4 chương miễn phí" : "You are reading the 4 free chapters")}</h2>
        <p className="muted">{me.premium
          ? (vi ? "Mọi chương đã mở: Tổng quan, Sự nghiệp, Tiền bạc, Tình cảm, Bước ngoặt, Sức khỏe, Lịch 2028, Hợp đôi và các cung khác." : "Every chapter is open: Overview, Career, Money, Love, Turning points, Health, 2028 timeline, Partner match and the other palaces.")
          : (vi ? "Miễn phí: Tổng quan, Sự nghiệp, Tiền bạc, Tình cảm. Mở khóa để xem Bước ngoặt, Sức khỏe, Lịch 2028, Hợp đôi và các cung khác." : "Free: Overview, Career, Money, Love. Unlock to read Turning points, Health, 2028 timeline, Partner match and the other palaces.")}</p>
        <Button asChild className={me.premium ? undefined : "master-cta-btn"} variant={me.premium ? "outline" : "default"}>
          <Link to="/tu-vi/la-so">{me.premium ? (vi ? "Mở bài luận của tôi →" : "Open my reading →") : (vi ? `Mở khóa · ${vnd(PREMIUM_PRICE_VND)} →` : `Unlock · ${vnd(PREMIUM_PRICE_VND)} →`)}</Link>
        </Button>
      </section>

      <section className="you-membership" aria-labelledby="mem-h">
        <h2 id="mem-h" className="label you-plan-badge">{m.claimTitle}</h2>
        <p>{m.guaranteeLine}</p>
        {me.premium && <p>{m.credit(vnd(me.credit))}</p>}
        {me.claims.length > 0 ? (
          <ul>{me.claims.map((c) => <li key={c.id}>{c.created_at.slice(0, 10)} · {status(c.status)}{c.credit_vnd > 0 ? ` · ${vnd(c.credit_vnd)}` : ""}</li>)}</ul>
        ) : (
          <p className="small muted">{me.premium ? (me.claimOpen ? m.claimIntro : m.claimClosed) : m.claimNeedPremium}</p>
        )}
        {me.bookings.length > 0 && <p className="small muted">{m.myBookings}: {me.bookings.length}</p>}
        <Button asChild variant="outline"><Link to="/master">{me.premium && me.claimOpen ? m.claimSend : m.masterCta}</Link></Button>
      </section>
    </div>
  );
}
