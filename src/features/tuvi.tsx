import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";
import { StateMessage } from "@/features/shared";
import { getPerfumes, safeGet, safeSet } from "@/data/api";
import type { Perfume } from "@/data/types";
import { PROVINCES } from "@/lib/tuvi/provinces";
import { COUNTRIES, findCity } from "@/lib/tuvi/places";
import type { TuviChart, TuviInput, TuviPalace } from "@/lib/tuvi/types";
import { composeHookLines, composeReading, TOPICS, tuviElements, type TopicKey } from "@/lib/tuvi/reading";
import { composeConsult } from "@/lib/tuvi/consult";
import { branchLabel, brightLabel, bureauLabel, lunarLabel, mutagenLabel, noMajorLabel, palaceLabel, pillarsLabel, starLabel, stemLabel } from "@/lib/tuvi/labels";
import { rankForBalance, variedRitual } from "@/lib/reading/balance";
import { lipLine, lipName, pickLip } from "@/lib/lips";
import { Bottle } from "@/components/scent/artwork";
import { LipArtwork } from "@/components/scent/lip-archive";
import { recommendLip, recommendPerfume, type Recommendation } from "@/lib/tuvi/recommendations";
import { LifeQuestions } from "@/features/tuvi-life";

function RecCard({ rec, link, art }: { rec: Recommendation; link: (x: { id: string; name: string }) => ReactNode; art: ReactNode }) {
  const { t } = useLanguage();
  const c = rec.consult;
  return (
    <div className="rec-card">
      <div className="rec-head">
        <div className="rec-art">{art}</div>
        <div>
          <p className="rec-name" data-proper>{rec.ties.map((x, i) => <span key={x.id}>{i > 0 && " · "}{link(x)}</span>)}</p>
          <p className="rec-desc muted">{c.descriptors.join(" · ")}</p>
        </div>
      </div>
      <dl className="rec-facts">
        <div><dt className="label">{t.recReveals}</dt><dd>{c.reveals}</dd></div>
        <div><dt className="label">{rec.kind === "lip" ? t.recWhyLip : t.recWhyScent}</dt><dd>{c.why}</dd></div>
        <div><dt className="label">{t.recYourRitual}</dt><dd>{c.ritual}</dd></div>
      </dl>
      <details className="rec-more">
        <summary>{t.recExplore}</summary>
        {rec.tied && <p className="muted">{t.recTie}</p>}
        {c.reasoning.map((r) => <p key={r}>{r}</p>)}
      </details>
    </div>
  );
}

export const TUVI_KEY = "natal-notes:tuvi";
const KEY = TUVI_KEY;
const POS: Record<string, [number, number]> = {
  巳: [1, 1], 午: [1, 2], 未: [1, 3], 申: [1, 4], 辰: [2, 1], 酉: [2, 4],
  卯: [3, 1], 戌: [3, 4], 寅: [4, 1], 丑: [4, 2], 子: [4, 3], 亥: [4, 4],
};

// Midpoints of each approximate range; the last ("no idea") uses noon as a neutral baseline.
const APPROX_VALUES = ["05:00", "09:00", "12:01", "15:00", "19:00", "00:00", "12:00"];
const APPROX_TIMES = APPROX_VALUES;

export function TuviForm() {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const [f, setF] = useState<Omit<TuviInput, "lon">>({ name: "", gender: "female", date: "", time: "", province: "ha-noi" });
  const [error, setError] = useState("");
  const [unknown, setUnknown] = useState(false);
  useEffect(() => {
    const raw = safeGet(KEY);
    if (raw) try { const { lon: _lon, tz: _tz, ...rest } = JSON.parse(raw) as TuviInput; setF(rest); } catch { /* ignore */ }
  }, []);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const vn = PROVINCES.find((x) => x.id === f.province);
    const world = vn ? null : findCity(f.province);
    if (!f.name.trim() || !f.date || !f.time || (!vn && !world)) return setError(t.tuviMissing);
    const place = vn ? { lon: vn.lon } : { lon: world!.city.lon, tz: world!.city.tz ?? world!.country.tz };
    safeSet(KEY, JSON.stringify({ ...f, name: f.name.trim(), ...place }));
    navigate({ to: "/tu-vi/la-so" });
  };
  const country = findCity(f.province)?.country.id ?? "vn";
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));
  return (
    <div className="page tuvi-page">
      <h1>{t.tuviTitle}</h1>
      <p className="muted">{t.tuviIntro}</p>
      <p className="small muted">{t.birthHelper}</p>
      <form className="tuvi-form" onSubmit={submit} noValidate>
        <label>{t.tuviName}<input className="tuvi-input" value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" /></label>
        <fieldset className="tuvi-gender">
          <legend>{t.tuviGender}</legend>
          {(["male", "female"] as const).map((g) => (
            <label key={g}><input type="radio" name="gender" checked={f.gender === g} onChange={() => set("gender", g)} />{g === "male" ? t.tuviMale : t.tuviFemale}</label>
          ))}
        </fieldset>
        <label>{t.tuviDate}<input className="tuvi-input" type="date" min="1900-01-01" max="2100-12-31" value={f.date} onChange={(e) => set("date", e.target.value)} /></label>
        {!unknown && <label>{t.tuviTime}<input className="tuvi-input" type="time" value={f.time} onChange={(e) => set("time", e.target.value)} /></label>}
        <label className="tuvi-unknown"><input type="checkbox" checked={unknown} onChange={(e) => { setUnknown(e.target.checked); if (e.target.checked && !APPROX_TIMES.includes(f.time)) set("time", "12:00"); }} />{t.tuviUnknown}</label>
        {unknown && (
          <label>{t.tuviApprox}
            <select className="tuvi-input" value={f.time} onChange={(e) => set("time", e.target.value)}>
              {t.tuviRanges.split("|").map((r, i) => <option key={r} value={APPROX_VALUES[i]}>{r}</option>)}
            </select>
            <span className="small muted">{t.tuviApproxNote}</span>
          </label>
        )}
        <label>{t.tuviCountry}
          <select className="tuvi-input" value={country} onChange={(e) => { const c = COUNTRIES.find((x) => x.id === e.target.value); set("province", c ? c.cities[0].id : "ha-noi"); }}>
            <option value="vn">{lang === "vi" ? "Việt Nam" : "Vietnam"}</option>
            {COUNTRIES.map((c) => <option key={c.id} value={c.id}>{lang === "vi" ? c.vi : c.en}</option>)}
          </select>
        </label>
        <label>{t.tuviProvince}
          <select className="tuvi-input" value={f.province} onChange={(e) => set("province", e.target.value)}>
            {country === "vn"
              ? PROVINCES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)
              : COUNTRIES.find((c) => c.id === country)!.cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        {error && <p role="alert" className="tuvi-error">{error}</p>}
        <Button type="submit">{t.tuviSubmit}</Button>
      </form>
    </div>
  );
}

type Status = { kind: "loading" } | { kind: "none" } | { kind: "error" } | { kind: "ready"; chart: TuviChart; year: number };

export function TuviChartPage({ state }: { state?: string }) {
  const { t, lang } = useLanguage();
  const [status, setStatus] = useState<Status>({ kind: "loading" });
  const [topic, setTopic] = useState<TopicKey>("overview");
  const [perfumes, setPerfumes] = useState<Perfume[]>([]);
  useEffect(() => {
    if (state === "loading") return;
    if (state === "error") return setStatus({ kind: "error" });
    const raw = safeGet(KEY);
    if (!raw || state === "empty") return setStatus({ kind: "none" });
    let alive = true;
    import("@/lib/tuvi/engine")
      .then(({ buildChart }) => { if (alive) setStatus({ kind: "ready", chart: buildChart(JSON.parse(raw)), year: new Date().getFullYear() }); })
      .catch(() => alive && setStatus({ kind: "error" }));
    getPerfumes().then((p) => alive && setPerfumes(p)).catch(() => {});
    return () => { alive = false; };
  }, [state]);

  if (status.kind === "loading") return <div className="page tuvi-page"><p className="muted" role="status">{t.tuviLoading}</p></div>;
  if (status.kind === "error") return <div className="page tuvi-page"><StateMessage message={t.tuviError}><Link to="/tu-vi">{t.tuviEdit}</Link></StateMessage></div>;
  if (status.kind === "none") return <div className="page tuvi-page"><StateMessage message={t.tuviNone}><Link to="/tu-vi">{t.tuviStart}</Link></StateMessage></div>;
  return <ChartView chart={status.chart} year={status.year} topic={topic} setTopic={setTopic} perfumes={perfumes} lang={lang} />;
}

function ChartView({ chart, year, topic, setTopic, perfumes, lang }: { chart: TuviChart; year: number; topic: TopicKey; setTopic: (k: TopicKey) => void; perfumes: Perfume[]; lang: "en" | "vi" }) {
  const { t } = useLanguage();
  const hooks = useMemo(() => composeHookLines(chart, year, lang), [chart, year, lang]);
  const reading = useMemo(() => composeReading(chart, topic, year, lang), [chart, topic, year, lang]);
  const consult = useMemo(() => composeConsult(chart, topic, year, lang), [chart, topic, year, lang]);
  const elements = useMemo(() => tuviElements(chart), [chart]);
  const picks = useMemo(() => rankForBalance(perfumes, elements).slice(0, 3), [perfumes, elements]);
  const lip = useMemo(() => pickLip(elements, chart.pillars + topic), [elements, chart.pillars, topic]);
  const perfumeRec = useMemo(() => recommendPerfume(chart, perfumes, lang, variedRitual(chart.pillars + topic, lang).action), [chart, perfumes, lang, topic]);
  const lipRec = useMemo(() => recommendLip(chart, lang), [chart, lang]);
  const [answer, setAnswer] = useState<"yes" | "no" | null>(null);
  const activeTopic = TOPICS.find((x) => x.key === topic) ?? TOPICS[0];
  const activePalace = activeTopic.palace;
  const pickPalace = (p: TuviPalace) => { const k = TOPICS.find((x) => x.palace === p.name)?.key; if (k) setTopic(k); };
  const vnPlace = PROVINCES.find((x) => x.id === chart.input.province);
  const wPlace = findCity(chart.input.province);
  const p = { name: vnPlace?.name ?? (wPlace ? `${wPlace.city.name}, ${lang === "vi" ? wPlace.country.vi : wPlace.country.en}` : "") };

  return (
    <div className="wide tuvi-page">
      <header className="tuvi-head">
        <h1 data-proper>{chart.input.name}</h1>
        <p className="muted">{t.chartIntro}</p>
        <dl className="tuvi-facts">
          <div><dt>{t.tuviDate}</dt><dd data-proper>{chart.input.date} · {chart.input.time} · {p?.name}</dd></div>
          <div><dt>{t.tuviSolar}</dt><dd>{chart.solar.date} {chart.solar.time} ({chart.solar.offset >= 0 ? "+" : ""}{chart.solar.offset}′)</dd></div>
          <div><dt>{t.tuviLunar}</dt><dd>{lunarLabel(chart, lang)}</dd></div>
          <div><dt>{t.tuviPillars}</dt><dd>{pillarsLabel(chart.pillars, lang)}</dd></div>
          <div><dt>{t.tuviBureau}</dt><dd>{bureauLabel(chart.bureau, lang)}</dd></div>
        </dl>
        <Link to="/tu-vi" className="quiet-link">{t.tuviEdit}</Link>
      </header>

      <section className="tuvi-hooks" aria-labelledby="tuvi-hooks-h">
        <h2 id="tuvi-hooks-h">{t.tuviHooks}</h2>
        <p>{hooks.question}</p>
        {hooks.showAnswer && (
          <div className="tuvi-yesno">
            <Button variant={answer === "yes" ? "default" : "outline"} aria-pressed={answer === "yes"} onClick={() => setAnswer("yes")}>{t.tuviYes}</Button>
            <Button variant={answer === "no" ? "default" : "outline"} aria-pressed={answer === "no"} onClick={() => setAnswer("no")}>{t.tuviNo}</Button>
          </div>
        )}
        {answer && <p aria-live="polite">{answer === "yes" ? hooks.yes : hooks.no}</p>}
        <p>{hooks.contradiction}</p>
        <p>{hooks.year}</p>
      </section>

      <section aria-label={t.tuviPalaceGrid} className="tuvi-grid">
        {chart.palaces.map((pl) => {
          const [r, c] = POS[pl.branch];
          return (
            <button key={pl.branch} type="button" className="tuvi-cell" data-active={pl.name === activePalace || undefined} style={{ gridRow: r, gridColumn: c }} onClick={() => pickPalace(pl)} aria-pressed={pl.name === activePalace}>
              <span className="tuvi-major">
                {pl.major.length ? pl.major.map((s) => (
                  <span key={s.name}>{starLabel(s.name, lang)}{s.brightness && <small> {brightLabel(s.brightness, lang)}</small>}{s.mutagen && <em> {mutagenLabel(s.mutagen, lang)}</em>}</span>
                )) : <span className="muted">{noMajorLabel(lang)}</span>}
              </span>
              <span className="tuvi-minor">{pl.minor.map((s) => starLabel(s.name, lang)).filter(Boolean).join(" · ")}</span>
              <span className="tuvi-foot">
                <strong>{palaceLabel(pl.name, lang)}{pl.isBody ? ` · ${t.tuviBody}` : ""}</strong>
                <span>{stemLabel(pl.stem, lang)} {branchLabel(pl.branch, lang)} · {pl.decade[0]}–{pl.decade[1]}</span>
              </span>
            </button>
          );
        })}
        <div className="tuvi-center" style={{ gridRow: "2 / 4", gridColumn: "2 / 4" }}>
          <strong data-proper>{chart.input.name}</strong>
          <span>{chart.input.gender === "male" ? t.tuviMale : t.tuviFemale}</span>
          <span>{bureauLabel(chart.bureau, lang)}</span>
          <span>{pillarsLabel(chart.pillars, lang)}</span>
        </div>
      </section>

      <section className="tuvi-reading">
        <div className="stack"><h2>{t.tuviTopics}</h2><p className="muted">{t.readingIntro}</p></div>
        <div role="tablist" aria-label={t.tuviTopics} className="tuvi-tabs">
          {TOPICS.map((x) => (
            <button key={x.key} role="tab" type="button" aria-selected={topic === x.key} onClick={() => setTopic(x.key)}>{lang === "en" ? x.en : x.label}</button>
          ))}
        </div>
        <article key={topic} role="tabpanel" lang={lang} className="tuvi-article">
          <h3>{lang === "en" ? activeTopic.en : activeTopic.label}</h3>
          <p><strong>{consult.hook}</strong> {consult.body}</p>
          <p><strong>{consult.advHook}</strong> {consult.adv}</p>
          <div className="tuvi-verdict-wrap">
            <h4>{t.tuviVerdict}</h4>
            <blockquote className="tuvi-verdict">{consult.verdict}</blockquote>
          </div>
          {consult.glossary.length > 0 && (
            <details open>
              <summary>{t.tuviGlossary}</summary>
              <dl className="tuvi-gloss">{consult.glossary.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            </details>
          )}
          <details>
            <summary>{t.tuviCore}</summary>
            <ul>{reading.core.map((l) => <li key={l}>{l}</li>)}</ul>
          </details>
          <details>
            <summary>{t.tuviRules}</summary>
            <ul>{reading.rules.map((l) => <li key={l}>{l}</li>)}</ul>
          </details>
          <details>
            <summary>{t.tuviGlossary}</summary>
            <dl className="tuvi-gloss">{reading.glossary.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </details>
        </article>
      </section>

      <LifeQuestions chart={chart} year={year} />


      <section className="tuvi-balance" aria-labelledby="tuvi-bal-h">
        <p className="label archive-eyebrow">{t.scentEyebrow}</p>
        <h2 id="tuvi-bal-h">{t.tuviBalance}</h2>
        <p className="muted">{t.tuviBalanceLine}</p>
        <div className="archive-categories">
        <section className="archive-category"><h3>{t.tuviPerfumes}</h3>
        {perfumeRec ? <RecCard rec={perfumeRec} art={<Bottle family={perfumes.find((x) => x.id === perfumeRec.id)?.scent_family ?? ""} name={perfumeRec.name} />} link={(x) => <Link to="/shop/$id" params={{ id: x.id }}>{x.name}</Link>} /> : (
        <ul className="tuvi-picks">
          {picks.map((pf) => (
            <li key={pf.id}>
              <Link to="/shop/$id" params={{ id: pf.id }}>{lang === "vi" && pf.name_vi ? pf.name_vi : pf.name}</Link>
               <span className="muted"> — {[...pf.top_notes, ...pf.heart_notes].slice(0, 3).map((note) => t[note as keyof typeof t] ?? note).join(", ")}</span>
            </li>
          ))}
        </ul>)}
        <Button asChild variant="outline"><Link to="/shop">{t.fragranceCta}</Link></Button></section>
        <section className="archive-category"><h3>{t.tuviLip}</h3>
        {lipRec ? <RecCard rec={lipRec} art={<LipArtwork />} link={(x) => <strong>{x.name}</strong>} /> : <>
        <p><strong>{lipName(lip)}</strong></p>
        <p>{lipLine(lang, elements, lip)}</p></>}
        <Button asChild variant="outline"><Link to="/shop" hash="lip-colour">{t.lipCta}</Link></Button></section>
        </div>
        <Button asChild><Link to="/ask">{t.askCta}</Link></Button>
      </section>
    </div>
  );
}
