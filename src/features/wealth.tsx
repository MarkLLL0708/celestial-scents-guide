import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Crown, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";
import { wealthText } from "@/i18n/wealth";
import { useAccount } from "@/data/auth";
import { computeCoupleChart, safeSet } from "@/data/api";
import { wealthAccess, wealthFullReading, startWealthCheckout } from "@/data/wealth.functions";
import { DateWheels, BirthTimeInput } from "@/features/tuvi";
import { PROVINCES } from "@/lib/tuvi/provinces";
import { COUNTRIES, findCity } from "@/lib/tuvi/places";
import { pillarsLabel } from "@/lib/tuvi/labels";
import { computeWealth, freeWealth, parsePillars, type Cycle, type Section } from "@/lib/wealth/boss";
import { luckPeriods } from "@/lib/wealth/luck";
import type { TuviChart, TuviInput } from "@/lib/tuvi/types";
import { PaymentDialog, type Checkout } from "@/features/payment";
import { MasterCta } from "@/features/master-cta";

import { birthTimeReady, estimatedTime } from "@/lib/tuvi/birth-time";
import { birthTimeText } from "@/i18n/birth-time";

type Input = Omit<TuviInput, "lon" | "tz">;
const factsOf = (c: TuviChart, cycles: Cycle[]) => ({ pillars: c.pillars, birthYear: c.birthYear, cycles });

export function WealthHome() {
  const { lang } = useLanguage(); const w = wealthText(lang);
  return <section className="couple-home archive-section" aria-labelledby="wealth-home-title">
    <div className="couple-home-art wealth-home-art" aria-hidden="true"><Crown size={60} strokeWidth={1} /></div>
    <div className="stack"><p className="label muted">{w.kicker}</p><h2 id="wealth-home-title">{w.title}</h2><p className="muted">{w.intro}</p>
      <Button asChild><Link to="/menh-lam-chu">{w.open}<ArrowRight size={18} aria-hidden="true" /></Link></Button><span className="small muted">{w.price}</span>
    </div>
  </section>;
}

export function WealthPage() {
  const { t, lang } = useLanguage(); const w = wealthText(lang); const { user } = useAccount();
  const access = useServerFn(wealthAccess); const full = useServerFn(wealthFullReading); const pay = useServerFn(startWealthCheckout);
  const [input, setInput] = useState<Input>({ name: "", date: "", time: "", gender: "male", province: "ha-noi" });
  const [chart, setChart] = useState<TuviChart | null>(null); const luck = useMemo(() => chart ? luckPeriods(chart.solar.date, chart.solar.time, chart.input.gender) : [], [chart]); const [busy, setBusy] = useState(false); const [error, setError] = useState<"missing" | "time" | "error" | null>(null);
  const [unlocked, setUnlocked] = useState(false); const [paid, setPaid] = useState<Section[] | null>(null); const [checkout, setCheckout] = useState<Checkout | null>(null); const [payBusy, setPayBusy] = useState(false);
  const set = <K extends keyof Input>(k: K, v: Input[K]) => { setInput((i) => ({ ...i, [k]: v })); setChart(null); setPaid(null); };
  const country = findCity(input.province)?.country.id ?? "vn";
  useEffect(() => { let live = true; setUnlocked(false); if (user) void access().then((r) => { if (live) setUnlocked(r.unlocked); }).catch(() => {}); return () => { live = false; }; }, [user, access]);
  const verdict = useMemo(() => { const p = chart && parsePillars(chart.pillars); return p && chart ? computeWealth(p, luck) : null; }, [chart, luck]);
  const loadFull = useCallback(async (c: TuviChart) => { const r = await full({ data: { ...factsOf(c, luckPeriods(c.solar.date, c.solar.time, c.input.gender)), lang } }); if (!r.locked) setPaid(r.sections); }, [full, lang]);
  useEffect(() => { if (chart && unlocked && paid) void loadFull(chart); /* refresh language */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  async function submit(e: FormEvent) {
    e.preventDefault(); if (!birthTimeReady(input.time, input.timeSource)) { setError("time"); return; } if (!input.date || !input.time) { setError("missing"); return; }
    setError(null); setBusy(true);
    try { setChart(await computeCoupleChart(input)); } catch { setError("missing"); } finally { setBusy(false); }
  }
  async function checkoutNow() { setPayBusy(true); setError(null); try { const r = await pay(); if (r.unlocked) { setUnlocked(true); if (chart) await loadFull(chart); } else setCheckout(r.checkout); } catch { setError("error"); } finally { setPayBusy(false); } }
  const onPaid = useCallback(() => { void access().then((r) => { setUnlocked(r.unlocked); if (r.unlocked) { setCheckout(null); if (chart) void loadFull(chart); } }); }, [access, chart, loadFull]);
  return <div className="wide couple-page">
    <header className="couple-heading"><p className="label muted">{w.kicker}</p><h1>{w.title}</h1><p className="muted">{w.intro}</p></header>
    <form className="stack" onSubmit={submit}>
      <fieldset className="couple-person"><legend className="sr-only">{w.title}</legend>
        <fieldset className="tuvi-gender"><legend>{w.gender}</legend>{(["male", "female"] as const).map((g) => <label key={g}><input type="radio" name="wealth-gender" checked={input.gender === g} onChange={() => set("gender", g)} />{g === "male" ? w.male : w.female}</label>)}</fieldset>
        <DateWheels label={t.tuviDate} value={input.date} onChange={(v) => set("date", v)} />
        <BirthTimeInput input={input} onChange={(time, timeSource) => { setInput((i) => ({ ...i, time, timeSource })); setChart(null); setPaid(null); setError(null); }} />
        <label>{w.country}<select className="tuvi-input" value={country} onChange={(e) => set("province", e.target.value === "vn" ? "ha-noi" : COUNTRIES.find((p) => p.id === e.target.value)?.cities[0]?.id ?? "ha-noi")}><option value="vn">{lang === "vi" ? "Việt Nam" : "Vietnam"}</option>{COUNTRIES.map((p) => <option key={p.id} value={p.id}>{lang === "vi" ? p.vi : p.en}</option>)}</select></label>
        <label>{w.place}<select className="tuvi-input" value={input.province} onChange={(e) => set("province", e.target.value)}>{country === "vn" ? PROVINCES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>) : COUNTRIES.find((p) => p.id === country)?.cities.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      </fieldset>
      <p className="small muted">{w.privacy}</p>
      <Button type="submit" disabled={busy}>{busy ? w.wait : w.go}<ArrowRight size={18} aria-hidden="true" /></Button>
    </form>
    {error && <p role="alert">{error === "time" ? birthTimeText(lang).missing : w[error]}</p>}
    {chart && verdict && <>
      {estimatedTime(chart.input.timeSource) && <p className="small muted">{birthTimeText(lang).estimate}</p>}
      <section className="couple-anchors"><h2>{w.pillars}</h2><p>{pillarsLabel(chart.pillars, lang)}</p></section>
      <section className="couple-report" aria-label={w.free}><h2>{w.free}</h2>
        {freeWealth(verdict, lang).map((s, i) => <article className="couple-finding" key={s.id}><span className="label muted">0{i + 1}</span><div><h3>{s.title}</h3><p>{s.text}</p></div></article>)}
      </section>
      {paid?.length ? <section className="couple-report" aria-label={w.full}><h2>{w.full}</h2>
        {paid.map((s, i) => <article className="couple-finding" key={s.id}><span className="label muted">0{i + 3}</span><div><h3>{s.title}</h3><p>{s.text}</p></div></article>)}
        <p className="small muted">{w.scope}</p></section> :
        <section className="couple-unlock"><h2>{w.lockTitle}</h2><p className="muted">{w.lockIntro}</p><ul>{w.locked.map((l) => <li key={l}><LockKeyhole size={16} aria-hidden="true" /> {l}</li>)}</ul>
          {unlocked ? <Button onClick={() => void loadFull(chart)}>{w.readFull}</Button> : user ? <Button onClick={() => void checkoutNow()} disabled={payBusy}>{w.unlock}</Button> : <Button asChild><Link to="/login" onClick={() => safeSet("star-notes:after-login", "/menh-lam-chu")}>{w.login}</Link></Button>}
          <p className="small muted">{w.included}</p><p className="small muted">{w.policy}</p></section>}
      {paid?.length ? <MasterCta /> : null}
    </>}
    <PaymentDialog checkout={checkout} onClose={() => setCheckout(null)} onPaid={onPaid} />
  </div>;
}
