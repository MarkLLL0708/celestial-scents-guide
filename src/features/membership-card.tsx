import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { myMembership } from "@/data/membership.functions";
import { useLanguage } from "@/i18n/provider";
import { membershipText } from "@/i18n/membership";

type Membership = Awaited<ReturnType<typeof myMembership>>;
const vnd = (n: number) => `${n.toLocaleString("vi-VN")} ₫`;

/** Account summary: full-reading status, Grand Master credit, accuracy-promise claims and sessions. */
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
    <section className="you-membership" aria-labelledby="mem-h">
      <h2 id="mem-h" className="label">{m.claimTitle}</h2>
      <p>{me.premium ? (vi ? "Bạn đã mở khóa bản luận đầy đủ 2027–2028." : "You have unlocked the full 2027–2028 reading.") : m.claimNeedPremium}</p>
      <p>{m.credit(vnd(me.credit))}</p>
      {me.claims.length > 0 ? (
        <ul>{me.claims.map((c) => <li key={c.id}>{c.created_at.slice(0, 10)} · {status(c.status)}{c.credit_vnd > 0 ? ` · ${vnd(c.credit_vnd)}` : ""}</li>)}</ul>
      ) : (
        <p className="small muted">{me.claimOpen ? m.claimIntro : m.claimClosed}</p>
      )}
      {me.bookings.length > 0 && <p className="small muted">{m.myBookings}: {me.bookings.length}</p>}
      <Button asChild variant="outline"><Link to="/master">{me.premium && me.claimOpen ? m.claimSend : m.masterCta}</Link></Button>
    </section>
  );
}
