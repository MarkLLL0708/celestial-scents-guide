import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, HeartHandshake, LockKeyhole, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";
import { coupleText } from "@/i18n/couple";
import { useAccount } from "@/data/auth";
import { computeCoupleChart, safeSet } from "@/data/api";
import { loadCoupleSession, saveCoupleSession } from "@/data/couple-session";
import { couplePreview, coupleFullReport, coupleAccessStatus, startCoupleCheckout } from "@/data/couple.functions";
import { DateWheels, BirthTimeInput } from "@/features/tuvi";
import { factsOf } from "@/features/tuvi-life";
import { PROVINCES } from "@/lib/tuvi/provinces";
import { COUNTRIES, findCity } from "@/lib/tuvi/places";
import { brightLabel, bureauLabel, noMajorLabel, starLabel } from "@/lib/tuvi/labels";
import { COUPLE_FREE_IDS, COUPLE_FULL_IDS, type CoupleTier } from "@/lib/skills/couple-report";
import type { TuviChart, TuviInput } from "@/lib/tuvi/types";
import { ShareReading } from "@/features/share";
import { buildShareChapters } from "@/lib/shareSummary";
import { PaymentDialog, type Checkout } from "@/features/payment";
import { MasterCta } from "@/features/master-cta";

import { birthTimeReady, estimatedTime } from "@/lib/tuvi/birth-time";
import { birthTimeText } from "@/i18n/birth-time";

type Input = Omit<TuviInput, "lon" | "tz">;
type Pair = [TuviChart, TuviChart];
type Report = Awaited<ReturnType<typeof couplePreview>>;
const blank = (gender: Input["gender"]): Input => ({ name: "", date: "", time: "", gender, province: "ha-noi" });

export function CoupleHome() {
  const { lang } = useLanguage(); const c = coupleText(lang);
  return <section className="couple-home archive-section" aria-labelledby="couple-home-title">
    <div className="couple-home-art" aria-hidden="true"><HeartHandshake size={64} strokeWidth={1} /><span>A</span><span>B</span></div>
    <div className="stack"><p className="label muted">{c.kicker}</p><h2 id="couple-home-title">{c.title}</h2><p className="muted">{c.intro}</p>
      <Button asChild><Link to="/hop-doi">{c.open}<ArrowRight size={18} aria-hidden="true" /></Link></Button><span className="small muted">{c.free} · {c.full} 99.000₫</span>
    </div>
  </section>;
}

function PersonForm({ value, change, label, index }: { value: Input; change: (value: Input) => void; label: string; index: number }) {
  const { t, lang } = useLanguage();
  const set = <K extends keyof Input>(key: K, next: Input[K]) => change({ ...value, [key]: next });
  const country = findCity(value.province)?.country.id ?? "vn";
  return <fieldset className="couple-person"><legend><span className="label muted">0{index + 1}</span> {label}</legend>
    <fieldset className="tuvi-gender"><legend>{t.tuviGender}</legend>{(["male", "female"] as const).map((gender) => <label key={gender}><input type="radio" name={`couple-gender-${index}`} checked={value.gender === gender} onChange={() => set("gender", gender)} />{gender === "male" ? t.tuviMale : t.tuviFemale}</label>)}</fieldset>
    <DateWheels label={t.tuviDate} value={value.date} onChange={(date) => set("date", date)} />
    <BirthTimeInput input={value} onChange={(time, timeSource) => change({ ...value, time, timeSource })} />
    <label>{t.tuviCountry}<select className="tuvi-input" value={country} onChange={(e) => set("province", e.target.value === "vn" ? "ha-noi" : COUNTRIES.find((p) => p.id === e.target.value)?.cities[0]?.id ?? "ha-noi")}><option value="vn">{lang === "vi" ? "Việt Nam" : "Vietnam"}</option>{COUNTRIES.map((p) => <option key={p.id} value={p.id}>{lang === "vi" ? p.vi : p.en}</option>)}</select></label>
    <label>{t.tuviProvince}<select className="tuvi-input" value={value.province} onChange={(e) => set("province", e.target.value)}>{country === "vn" ? PROVINCES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>) : COUNTRIES.find((p) => p.id === country)?.cities.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
  </fieldset>;
}
function Anchors({ pair }: { pair: Pair }) {
  const { lang } = useLanguage(); const c = coupleText(lang);
  return <section className="couple-anchors"><h2>{c.anchors}</h2><div className="couple-anchor-grid">{pair.map((chart, index) => <div key={index}><h3>{index === 0 ? c.a : c.b}</h3><dl><div><dt>{c.bureau}</dt><dd>{bureauLabel(chart.bureau, lang)}</dd></div>{([["命宫", c.life], ["夫妻", c.spouse], ["财帛", c.wealth]] as const).map(([key, title]) => {
    const palace = chart.palaces.find((p) => p.name === key);
    return <div key={key}><dt>{title}</dt><dd>{palace?.major.length ? palace.major.map((s) => `${starLabel(s.name, lang)}${s.brightness ? ` (${brightLabel(s.brightness, lang)})` : ""}`).join(" · ") : noMajorLabel(lang)}</dd></div>;
  })}</dl></div>)}</div><p className="small muted">{c.anchorNote}</p></section>;
}

export function CouplePage() {
  const { lang } = useLanguage(); const c = coupleText(lang); const { user } = useAccount();
  const preview = useServerFn(couplePreview); const full = useServerFn(coupleFullReport); const access = useServerFn(coupleAccessStatus); const pay = useServerFn(startCoupleCheckout);
  const [inputs, setInputs] = useState<[Input, Input]>([blank("male"), blank("female")]);
  const [consent, setConsent] = useState(false); const [pair, setPair] = useState<Pair | null>(null);
  const [reports, setReports] = useState<Partial<Record<CoupleTier, Report>>>({});
  const [busy, setBusy] = useState<Partial<Record<CoupleTier, boolean>>>({}); const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState<"missing" | "time" | "paymentError" | null>(null); const [unlocked, setUnlocked] = useState(false); const [checkout, setCheckout] = useState<Checkout | null>(null); const [payBusy, setPayBusy] = useState(false);
  const cache = useRef(new Map<string, Report>()); const pending = useRef(new Map<string, Promise<Report>>()); const epoch = useRef(0); const language = useRef(lang); language.current = lang;
  const pairRef = useRef<Pair | null>(null); pairRef.current = pair; const wantsFull = useRef(false);
  useEffect(() => { const saved = loadCoupleSession(); if (saved) { setInputs(saved.inputs); setConsent(saved.consent); setPair(saved.pair); } }, []);
  useEffect(() => { let live = true; setUnlocked(false); if (user) void access().then((r) => { if (live) setUnlocked(r.unlocked); }).catch(() => {}); return () => { live = false; }; }, [user, access]);
  const read = useCallback(async (p: Pair, tier: CoupleTier, l: "en" | "vi") => {
    const at = epoch.current; const key = `${tier}:${l}`; const cached = cache.current.get(key);
    if (cached) { setReports((r) => ({ ...r, [tier]: cached })); setBusy((b) => ({ ...b, [tier]: false })); return; }
    setBusy((b) => ({ ...b, [tier]: true }));
    const requestKey = `${at}:${key}`;
    let promise = pending.current.get(requestKey);
    try {
      if (!promise) {
        promise = (tier === "free" ? preview : full)({ data: { a: factsOf(p[0]), b: factsOf(p[1]), lang: l } });
        pending.current.set(requestKey, promise);
      }
      const result = await promise;
      if (at !== epoch.current || pairRef.current !== p) return;
      if (!result.error) cache.current.set(key, result);
      if (language.current === l) setReports((r) => ({ ...r, [tier]: result }));
    } catch { if (at === epoch.current && language.current === l) setReports((r) => ({ ...r, [tier]: { sections: [], error: coupleText(l).paymentError } })); }
    finally { if (pending.current.get(requestKey) === promise) pending.current.delete(requestKey); if (at === epoch.current && language.current === l) setBusy((b) => ({ ...b, [tier]: false })); }
  }, [preview, full]);
  useEffect(() => { setReports({}); if (pair) { void read(pair, "free", lang); if (wantsFull.current && unlocked) void read(pair, "full", lang); } }, [pair, lang, read, unlocked]);
  const change = (index: number, value: Input) => { const next: [Input, Input] = index === 0 ? [value, inputs[1]] : [inputs[0], value]; epoch.current++; cache.current.clear(); wantsFull.current = false; setInputs(next); setPair(null); setReports({}); setBusy({}); setCalculating(false); setError(null); saveCoupleSession({ inputs: next, pair: null, consent }); };
  async function submit(e: FormEvent) {
    e.preventDefault(); if (inputs.some((p) => !birthTimeReady(p.time, p.timeSource))) { setError("time"); return; } if (!consent || inputs.some((p) => !p.date || !p.time || !p.province)) { setError("missing"); return; }
    setError(null); setCalculating(true); const at = ++epoch.current; cache.current.clear(); setReports({}); wantsFull.current = false;
    try { const p = await Promise.all(inputs.map(computeCoupleChart)); const a = p[0]; const b = p[1]; if (at !== epoch.current || !a || !b) return; const next: Pair = [a, b]; pairRef.current = next; setPair(next); saveCoupleSession({ inputs, pair: next, consent }); }
    catch { if (at === epoch.current) setError("missing"); }
    finally { if (at === epoch.current) setCalculating(false); }
  }
  const showFull = () => { if (!pair || !unlocked) return; wantsFull.current = true; void read(pair, "full", lang); };
  const onPaid = useCallback(() => { void access().then((r) => { setUnlocked(r.unlocked); if (r.unlocked) { wantsFull.current = true; setCheckout(null); } }); }, [access]);
  async function checkoutNow() { setPayBusy(true); setError(null); try { const r = await pay(); if (r.unlocked) { wantsFull.current = true; setUnlocked(true); if (pair) void read(pair, "full", lang); } else setCheckout(r.checkout); } catch { setError("paymentError"); } finally { setPayBusy(false); } }
  const heading = (id: string) => c.headings[id as keyof typeof c.headings] ?? id;
  const freeReport = reports.free;
  return <div className="wide couple-page">
    <header className="couple-heading"><p className="label muted">{c.kicker}</p><h1>{c.title}</h1><p className="muted">{c.intro}</p></header>
    <form className="stack" onSubmit={submit}><div className="couple-input-grid"><PersonForm value={inputs[0]} change={(v) => change(0, v)} label={c.a} index={0} /><PersonForm value={inputs[1]} change={(v) => change(1, v)} label={c.b} index={1} /></div>
      <label className="couple-consent"><input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); saveCoupleSession({ inputs, pair, consent: e.target.checked }); }} />{c.consent}</label>
      <p className="small muted">{c.privacy}</p><Button type="submit" disabled={calculating || busy.free}>{calculating || busy.free ? c.wait : c.go}<ArrowRight size={18} aria-hidden="true" /></Button>
    </form>
    {error && <p role="alert">{error === "time" ? birthTimeText(lang).missing : c[error]}</p>}
    {pair && <>{inputs.some((p) => estimatedTime(p.timeSource)) && <p className="small muted">{birthTimeText(lang).estimate}</p>}<Anchors pair={pair} />{(["free", "full"] as const).map((tier) => <section key={tier} className="couple-report" lang={lang} aria-label={tier === "free" ? c.free : c.full}>
      {(reports[tier] || busy[tier]) && <h2>{tier === "free" ? c.free : c.full}</h2>}
      {busy[tier] ? <div aria-busy="true"><p role="status">{c.wait}</p>{tier === "free" && (["communication", "money", "friction"] as const).map((id, i) => <article className="couple-finding" key={id} aria-hidden="true"><span className="label muted">0{i + 1}</span><div><h3>{heading(id)}</h3><div className="skeleton"><span className="skeleton-line" /><span className="skeleton-line" /><span className="skeleton-line" style={{ width: "60%" }} /></div></div></article>)}</div> : reports[tier]?.error ? <div className="stack"><p role="alert">{reports[tier]?.error}</p><Button variant="outline" onClick={() => void read(pair, tier, lang)}>{c.retry}</Button></div> : reports[tier]?.sections.map((s, i) => <article className="couple-finding" key={s.id}><span className="label muted">0{i + 1}</span><div><h3>{heading(s.id)}</h3><p>{s.text}</p></div></article>)}
    </section>)}
    {freeReport?.sections.length && !reports.full?.sections.length ? <section className="couple-unlock"><h2>{c.lockTitle}</h2><p className="muted">{c.lockIntro}</p><ul>{COUPLE_FULL_IDS.map((id) => <li key={id}>{unlocked ? <Check size={16} aria-hidden="true" /> : <LockKeyhole size={16} aria-hidden="true" />} {heading(id)}</li>)}</ul>
      {unlocked ? <Button onClick={showFull} disabled={busy.full}>{c.readFull}</Button> : user ? <Button onClick={() => void checkoutNow()} disabled={payBusy}>{c.unlock}</Button> : <Button asChild><Link to="/login" onClick={() => safeSet("star-notes:after-login", "/hop-doi")}>{c.login}</Link></Button>}
      <p className="small muted">{c.included}</p><p className="small muted">{c.policy}</p>
    </section> : null}
    {freeReport?.sections.length ? <ShareReading key={`${lang}:${epoch.current}`} kind="compatibility" prepare={async () => ({ tier: "compatibility", chapters: buildShareChapters(freeReport.sections.filter((s) => (COUPLE_FREE_IDS as readonly string[]).includes(s.id)).map((s) => ({ title: heading(s.id), lines: [`overview|${s.text}`] })), 1) })} /> : null}
    {reports.full?.sections.length ? <MasterCta /> : null}</>}
    <PaymentDialog checkout={checkout} onClose={() => setCheckout(null)} onPaid={onPaid} />
  </div>;
}