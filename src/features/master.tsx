import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";
import { useAccount } from "@/data/auth";
import { membershipText, vnd } from "@/i18n/membership";
import { adminPayments as adminPaymentsFn, bookMaster, decideClaim as decideClaimFn, masterAvailability, myMembership, submitClaim } from "@/data/membership.functions";
import { PaymentDialog, type Checkout } from "@/features/payment";

type Membership = Awaited<ReturnType<typeof myMembership>>;

const slotLabel = (iso: string, lang: "en" | "vi") =>
  new Intl.DateTimeFormat(lang === "vi" ? "vi-VN" : "en-GB", { timeZone: "Asia/Ho_Chi_Minh", weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
/** Vietnam calendar day (YYYY-MM-DD) of a slot. */
const vnDay = (iso: string) => new Date(new Date(iso).getTime() + 7 * 3600_000).toISOString().slice(0, 10);
const dayLabel = (d: string, lang: "en" | "vi") =>
  new Intl.DateTimeFormat(lang === "vi" ? "vi-VN" : "en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "numeric" }).format(new Date(`${d}T00:00:00Z`));
const timeLabel = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

export function MasterPage() {
  const { lang } = useLanguage();
  const m = membershipText(lang);
  const { user, ready } = useAccount();
  const load = useServerFn(myMembership);
  const avail = useServerFn(masterAvailability);
  const book = useServerFn(bookMaster);
  const claim = useServerFn(submitClaim);
  const [me, setMe] = useState<Membership | null>(null);
  const [slots, setSlots] = useState<string[]>([]);
  const [price, setPrice] = useState(0);
  const [slot, setSlot] = useState("");
  const [name, setName] = useState("");
  const [zalo, setZalo] = useState("");
  const [questions, setQuestions] = useState<string[]>(["", "", "", "", ""]);
  const [day, setDay] = useState("");
  const days = [...new Set(slots.map(vnDay))];
  const daySlots = slots.filter((s) => vnDay(s) === day);
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [claimMsg, setClaimMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [checkout, setCheckout] = useState<Checkout | null>(null);

  const refresh = useCallback(async () => {
    const [a, b] = await Promise.all([load(), avail()]);
    setMe(a); setSlots(b.slots); setPrice(b.price);
  }, [load, avail]);
  useEffect(() => { if (user) void refresh().catch(() => undefined); }, [user, refresh]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!slot) return;
    setBusy(true); setMsg(null);
    try {
      const r = await book({ data: { slot, name, zalo, questions: questions.map((q, i) => `${i + 1}. ${q.trim()}`).join("\n") } });
      if (r.error === "taken") setMsg(m.masterTaken);
      else if (r.paid) setMsg(m.masterConfirmed);
      else if ("orderId" in r && r.orderId) setCheckout({ orderId: r.orderId, code: r.code, amount: r.amount, qrUrl: r.qrUrl, bank: r.bank, account: r.account });
      await refresh();
    } catch { setMsg(m.masterTaken); } finally { setBusy(false); }
  }
  async function sendClaim(e: FormEvent) {
    e.preventDefault();
    const r = await claim({ data: { reason } }).catch(() => ({ error: "closed" as const }));
    setClaimMsg(r.error === null ? m.claimSent : r.error === "not_premium" ? m.claimNeedPremium : r.error === "closed" ? m.claimClosed : m.claimSent);
  }
  const onPaid = useCallback(() => { setMsg(m.masterConfirmed); void refresh(); }, [m.masterConfirmed, refresh]);

  return (
    <div className="page stack master-page">
      <header className="stack">
        <h1>{m.masterTitle}</h1>
        <p className="muted">{m.masterIntro}</p>
        {price > 0 && <p><strong>{vnd(price)}</strong> · 60′</p>}
      </header>
      {ready && !user && <Button asChild><Link to="/login">{m.signInBook}</Link></Button>}
      {user && (
        <>
          {me && me.credit > 0 && <p className="paywall">{m.credit(vnd(me.credit))}</p>}
          <form onSubmit={submit} className="stack">
            <p className="label">{m.masterSlot}</p>
            <fieldset>
              <legend className="small muted">{m.masterDay}</legend>
              <div className="master-cal">
                {days.map((d) => (
                  <Button key={d} type="button" variant="outline" className="day" aria-pressed={d === day} onClick={() => { setDay(d); setSlot(""); }}>
                    {dayLabel(d, lang)}
                  </Button>
                ))}
              </div>
            </fieldset>
            {day && (
              <fieldset>
                <legend className="small muted">{m.masterTime}</legend>
                <div className="master-cal">
                  {daySlots.length === 0 && <p className="small muted">{m.masterNoSlots}</p>}
                  {daySlots.map((s) => <Button key={s} type="button" variant="outline" aria-pressed={s === slot} onClick={() => setSlot(s)}>{timeLabel(s)}</Button>)}
                </div>
              </fieldset>
            )}
            <label>{m.masterName}<input className="input" required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></label>
            <label>{m.masterZalo}<input className="input" required inputMode="tel" pattern="[0-9+ ]{8,15}" value={zalo} onChange={(e) => setZalo(e.target.value)} /></label>
            <fieldset>
              <legend className="label">{m.masterQuestions}</legend>
              {questions.map((q, i) => (
                <label key={i}>{m.masterQuestionN(i + 1)}
                  <input className="input" required maxLength={300} value={q} onChange={(e) => setQuestions((all) => all.map((x, j) => (j === i ? e.target.value : x)))} />
                </label>
              ))}
            </fieldset>
            <Button type="submit" disabled={busy}>{m.masterBook}</Button>
          </form>
          {msg && <p role="status">{msg}</p>}
          {me && me.bookings.length > 0 && (
            <section className="stack"><h2>{m.myBookings}</h2>
              <ul>{me.bookings.map((b) => <li key={b.id}>{slotLabel(b.slot_at, lang)} · {b.status}{b.credit_applied_vnd > 0 ? ` · ${m.creditApplied(vnd(b.credit_applied_vnd))}` : ""}</li>)}</ul>
            </section>
          )}
          <section className="paywall stack" aria-labelledby="claim-h">
            <h2 id="claim-h">{m.claimTitle}</h2>
            <p className="muted">{m.claimIntro}</p>
            {!me?.premium ? <p className="small muted">{m.claimNeedPremium}</p> : !me.claimOpen ? <p className="small muted">{m.claimClosed}</p> : (
              <form onSubmit={sendClaim} className="stack">
                <label>{m.claimReason}<textarea className="input" rows={4} minLength={20} maxLength={1500} required value={reason} onChange={(e) => setReason(e.target.value)} /></label>
                <Button type="submit" variant="outline">{m.claimSend}</Button>
              </form>
            )}
            {claimMsg && <p role="status">{claimMsg}</p>}
          </section>
        </>
      )}
      <PaymentDialog checkout={checkout} onClose={() => setCheckout(null)} onPaid={onPaid} />
    </div>
  );
}

export function AdminPayments() {
  const { adminPayments, decideClaim } = useAdminFns();
  const [data, setData] = useState<Awaited<ReturnType<typeof adminPayments>> | null>(null);
  const [err, setErr] = useState("");
  const load = useCallback(() => adminPayments().then(setData).catch(() => setErr("Admins only.")), [adminPayments]);
  useEffect(() => { void load(); }, [load]);
  if (err) return <div className="page"><p role="alert">{err}</p></div>;
  if (!data) return <div className="page"><p className="muted">…</p></div>;
  return (
    <div className="page stack">
      <h1>Payments, bookings & claims</h1>
      <h2>Claims (30% credit)</h2>
      <ul className="stack">{data.claims.map((c) => <li key={c.id}><p>{c.created_at.slice(0, 10)} · {c.status} · {c.reason}</p>
        {c.status === "submitted" && <div><Button size="sm" onClick={() => decideClaim({ data: { id: c.id, approve: true } }).then(load)}>Approve</Button> <Button size="sm" variant="outline" onClick={() => decideClaim({ data: { id: c.id, approve: false } }).then(load)}>Reject</Button></div>}</li>)}</ul>
      <h2>Bookings</h2>
      <ul>{data.bookings.map((b) => <li key={b.id}>{slotLabel(b.slot_at, "vi")} · {b.full_name} · Zalo {b.zalo} · {b.status} · {b.questions}</li>)}</ul>
      <h2>Orders</h2>
      <ul>{data.orders.map((o) => <li key={o.id}>{o.created_at.slice(0, 10)} · {o.kind} · {vnd(o.amount_vnd)} · {o.transfer_code} · {o.status}</li>)}</ul>
    </div>
  );
}
function useAdminFns() {
  return { adminPayments: useServerFn(adminPaymentsFn), decideClaim: useServerFn(decideClaimFn) };
}
