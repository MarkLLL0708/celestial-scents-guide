import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";
import { useAccount } from "@/data/auth";
import { membershipText, vnd } from "@/i18n/membership";
import { adminPayments as adminPaymentsFn, bookMaster, decideClaim as decideClaimFn, masterAvailability, myMembership, submitClaim } from "@/data/membership.functions";
import { PaymentDialog, type Checkout } from "@/features/payment";
import { MasterProfile } from "@/features/master-profile";
import { masterProfileText, type TopicId } from "@/i18n/master-profile";
import { placeName } from "@/lib/tuvi/provinces";
import { packIntake } from "@/lib/master-booking";
import { safeGet } from "@/data/api";
import { TUVI_KEY } from "@/features/tuvi";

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
  const p = masterProfileText(lang);
  const [topic, setTopic] = useState<TopicId>("love");
  const [dob, setDob] = useState("");
  const [btime, setBtime] = useState("");
  const [place, setPlace] = useState("");
  const [clang, setClang] = useState("vi");
  const setQ = (i: number, v: string) => setQuestions((all) => all.map((x, j) => (j === i ? v : x)));
  /** Selected example question goes into the first empty slot; tapping again removes it. */
  const pick = (q: string) => setQuestions((all) => {
    if (all.includes(q)) return all.map((x) => (x === q ? "" : x));
    const i = all.findIndex((x) => !x.trim());
    return i < 0 ? all : all.map((x, j) => (j === i ? q : x));
  });
  useEffect(() => {
    try {
      const d = sessionStorage.getItem("star-notes:master-draft");
      if (d) {
        const s = JSON.parse(d) as { topic?: TopicId; questions?: string[]; name?: string; dob?: string; btime?: string; place?: string; clang?: string; zalo?: string };
        if (s.topic) setTopic(s.topic);
        if (s.questions?.length === 5) setQuestions(s.questions);
        if (s.name) setName(s.name);
        if (s.dob) setDob(s.dob);
        if (s.btime) setBtime(s.btime);
        if (s.place) setPlace(s.place);
        if (s.clang) setClang(s.clang);
        if (s.zalo) setZalo(s.zalo);
      }
    } catch { /* ignore */ }
    const raw = safeGet(TUVI_KEY);
    if (!raw) return;
    try {
      const c = JSON.parse(raw) as { name?: string; date?: string; time?: string; province?: string };
      if (c.name) setName((n) => n || c.name!);
      if (c.date) setDob((d) => d || c.date!);
      if (c.time) setBtime((t) => t || c.time!);
      if (c.province) setPlace((pl) => pl || placeName(c.province!, lang));
    } catch { /* ignore */ }
  }, []);
  const saveDraft = () => {
    try {
      sessionStorage.setItem("star-notes:master-draft", JSON.stringify({ topic, questions, name, dob, btime, place, clang, zalo }));
      sessionStorage.setItem("star-notes:after-login", "/master");
    } catch { /* ignore */ }
  };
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
      const topicTitle = masterProfileText("en").topics.find((t) => t.id === topic)?.title ?? topic;
      const packed = packIntake({ topic: topicTitle, main: questions[0] ?? "", more: questions.slice(1), dob, time: btime, place, language: clang });
      const r = await book({ data: { slot, name, zalo, questions: packed } });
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
      <MasterProfile topic={topic} onTopic={setTopic} onPick={pick} picked={questions} />
      <header className="stack" id="master-form">
        <h2>{m.masterTitle}</h2>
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
            <label>{p.formTopic}
              <select className="input" value={topic} onChange={(e) => setTopic(e.target.value as TopicId)}>
                {p.topics.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
              </select>
            </label>
            <label>{p.formMain}<textarea id="master-main" className="input" rows={3} required maxLength={500} value={questions[0]} onChange={(e) => setQ(0, e.target.value)} /></label>
            <fieldset>
              <legend className="label">{p.formMore}</legend>
              {questions.slice(1).map((q, i) => (
                <label key={i}>{m.masterQuestionN(i + 2)}
                  <input className="input" maxLength={300} value={q} onChange={(e) => setQ(i + 1, e.target.value)} />
                </label>
              ))}
            </fieldset>
            <label>{m.masterName}<input className="input" required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></label>
            <label>{m.masterZalo}<input className="input" required inputMode="tel" pattern="[0-9+ ]{8,15}" value={zalo} onChange={(e) => setZalo(e.target.value)} /></label>
            <fieldset>
              <legend className="label">{p.formBirthTitle}</legend>
              <p className="small muted">{p.formBirthWhy}</p>
              <label>{p.formDob}<input className="input" type="date" required value={dob} onChange={(e) => setDob(e.target.value)} /></label>
              <label>{p.formTime}<input className="input" type="time" value={btime} onChange={(e) => setBtime(e.target.value)} /></label>
              <label>{p.formPlace}<input className="input" required maxLength={120} value={place} onChange={(e) => setPlace(e.target.value)} /></label>
            </fieldset>
            <label>{p.formLang}
              <select className="input" value={clang} onChange={(e) => setClang(e.target.value)}>
                <option value="vi">{p.langVi}</option><option value="en">{p.langEn}</option><option value="zh">{p.langZh}</option>
              </select>
            </label>
            <p className="master-interpreter small"><strong>{p.interpreterShort}</strong></p>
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
