import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { CalendarDays, Clock } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";
import { StateMessage } from "@/features/shared";
import { getPerfumes, safeGet, safeSet } from "@/data/api";
import type { Perfume } from "@/data/types";
import { PROVINCES } from "@/lib/tuvi/provinces";
import { COUNTRIES, findCity } from "@/lib/tuvi/places";
import type { TuviChart, TuviInput, TuviPalace } from "@/lib/tuvi/types";
import { TOPICS, tuviElements, type TopicKey } from "@/lib/tuvi/reading";
import { branchLabel, brightLabel, bureauLabel, lunarLabel, mutagenLabel, noMajorLabel, palaceLabel, pillarsLabel, starLabel, stemLabel } from "@/lib/tuvi/labels";
import { Wheel } from "@/components/scent/controls";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { HourFinder } from "@/features/hour-finder";
import { rangeForTime } from "@/lib/tuvi/rectify";
import { APPROX_TIMES, birthTimeReady, estimatedTime, type BirthTimeSource } from "@/lib/tuvi/birth-time";
import { birthTimeText } from "@/i18n/birth-time";

const pad = (n: number) => String(n).padStart(2, "0");
const span = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const monthDays = (m: number, y: number) => new Date(y, m, 0).getDate();

/** Tap box that opens a wheel popup; the value only changes when Confirm is pressed. */
function PickerBox({ label, display, confirm, open, setOpen, onConfirm, children, kind = "date" }: { kind?: "date" | "time"; label: string; display: string; confirm: string; open: boolean; setOpen: (o: boolean) => void; onConfirm: () => void; children: ReactNode }) {
  // A phone tap on Confirm can land again on the box underneath and reopen the popup; ignore taps right after closing.
  const closedAt = useRef(0);
  const change = (o: boolean) => { if (!o) closedAt.current = Date.now(); setOpen(o); };
  return (
    <div className="stack">
      <span className="label muted">{label}</span>
      <button type="button" className="tuvi-input picker-box" onClick={() => { if (Date.now() - closedAt.current > 400) setOpen(true); }} aria-haspopup="dialog"><span className="picker-box-text">{display}</span>{kind === "time" ? <Clock size={18} aria-hidden="true" /> : <CalendarDays size={18} aria-hidden="true" />}</button>
      <Dialog open={open} onOpenChange={change}>
        <DialogContent className="picker-dialog" onCloseAutoFocus={(e) => e.preventDefault()}>
          <DialogTitle className="label muted">{label}</DialogTitle>
          {children}
          <Button type="button" className="picker-confirm" onClick={() => { onConfirm(); change(false); }}>{confirm}</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Birth date (day · month · year), stored as YYYY-MM-DD. */
export function DateWheels({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const { t, lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const parse = (): [number, number, number] => { const [y, m, d] = value ? value.split("-").map(Number) : []; return [y || 1995, m || 1, d || 1]; };
  const [draft, setDraft] = useState(parse);
  useEffect(() => { if (open) setDraft(parse()); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [open]);
  const [year, month] = draft; const day = Math.min(draft[2], monthDays(month, year));
  const monthName = (m: number) => new Intl.DateTimeFormat(lang === "vi" ? "vi-VN" : "en-GB", { month: "short" }).format(new Date(2000, m - 1, 1)).toUpperCase();
  const [vy, vm, vd] = parse();
  return (
    <PickerBox label={label} display={value ? `${pad(vd)} ${monthName(vm)} ${vy}` : t.tuviTapToPick} confirm={t.tuviConfirmDate} open={open} setOpen={setOpen}
      onConfirm={() => onChange(`${year}-${pad(month)}-${pad(day)}`)}>
      <div className="wheels">
        <Wheel label={t.day} values={span(1, monthDays(month, year))} value={day} onChange={(d) => setDraft([year, month, d])} />
        <Wheel label={t.month} values={span(1, 12)} value={month} onChange={(m) => setDraft([year, m, day])} format={monthName} />
        <Wheel label={t.year} values={span(1900, new Date().getFullYear())} value={year} onChange={(y) => setDraft([y, month, day])} format={String} />
      </div>
    </PickerBox>
  );
}

/** Birth time (hour · minute), stored as HH:mm. */
export function TimeWheels({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const parse = (): [number, number] => { const [h, m] = value ? value.split(":").map(Number) : []; return [Number.isFinite(h) ? h : 12, Number.isFinite(m) ? m : 0]; };
  const [draft, setDraft] = useState(parse);
  useEffect(() => { if (open) setDraft(parse()); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [open]);
  const [hour, minute] = draft;
  return (
    <PickerBox label={label} kind="time" display={value ? value : t.tuviTapToPick} confirm={t.tuviConfirmTime} open={open} setOpen={setOpen}
      onConfirm={() => onChange(`${pad(hour)}:${pad(minute)}`)}>
      <div className="wheels wheels-time">
        <Wheel label={t.hour} values={span(0, 23)} value={hour} onChange={(h) => setDraft([h, minute])} />
        <Wheel label={t.minute} values={span(0, 59)} value={minute} onChange={(m) => setDraft([hour, m])} />
      </div>
    </PickerBox>
  );
}
import { variedRitual } from "@/lib/reading/balance";
import { lipLine, lipName, pickLip } from "@/lib/lips";
import { Bottle } from "@/components/scent/artwork";
import { LipArtwork } from "@/components/scent/lip-archive";
import { recommendLip, recommendPerfume, type Recommendation } from "@/lib/tuvi/recommendations";
import { LifeQuestions } from "@/features/tuvi-life";
import { membershipText } from "@/i18n/membership";
import { focusLine, type Focus } from "@/lib/tuvi/focus";

const ELEMENT: Record<string, string> = { 木: "Wood", 火: "Fire", 土: "Earth", 金: "Metal", 水: "Water" };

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

/** Shared exact/estimated/unknown control; no time is fabricated for an unknown hour. */
export function BirthTimeInput({ input, onChange }: { input: Omit<TuviInput, "lon">; onChange: (time: string, source: BirthTimeSource) => void }) {
  const { t, lang } = useLanguage(); const c = birthTimeText(lang);
  const source = input.timeSource ?? "exact";
  const unsure = source !== "exact";
  const range = source === "unknown" ? 6 : rangeForTime(input.time);
  const vn = PROVINCES.find((p) => p.id === input.province);
  const world = vn ? null : findCity(input.province);
  const place = vn ? { lon: vn.lon } : world ? { lon: world.city.lon, tz: world.city.tz ?? world.country.tz } : null;
  return <div className="stack birth-time-input">
    {!unsure && <TimeWheels label={t.tuviTime} value={input.time} onChange={(time) => onChange(time, "exact")} />}
    <label className="tuvi-unknown"><input type="checkbox" checked={unsure} onChange={(e) => onChange("", e.target.checked ? "unknown" : "exact")} />{c.unsure}</label>
    {unsure && <>
      <label>{c.range}<select aria-label={c.range} className="tuvi-input" value={range} onChange={(e) => { const i = Number(e.target.value); onChange(APPROX_TIMES[i] ?? "", i === 6 ? "unknown" : "approximate"); }}>
        {t.tuviRanges.split("|").map((label, i) => <option key={i} value={i}>{label}</option>)}
      </select></label>
      {source === "rectified" && <p className="small muted">{t.tuviTime}: {input.time}</p>}
      <p className="small muted">{range === 6 ? c.unknown : c.note}</p>
      {range !== 6 && <HourFinder input={place && input.date ? { ...input, ...place } : null} rangeIndex={range} onPick={(time) => onChange(time, "rectified")} />}
      {range === 6 && <div className="stack"><Button asChild variant="outline"><Link to="/xem-chi-tay">{c.palm}</Link></Button><Button asChild variant="text"><Link to="/master">{c.master}</Link></Button></div>}
    </>}
  </div>;
}

export function TuviForm() {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const [f, setF] = useState<Omit<TuviInput, "lon">>({ name: "", gender: "female", date: "", time: "", province: "ha-noi" });
  const [error, setError] = useState<"missing" | "time" | null>(null);

  useEffect(() => {
    const raw = safeGet(KEY);
    if (raw) try { const { lon: _lon, tz: _tz, ...rest } = JSON.parse(raw) as TuviInput; setF(rest); } catch { /* ignore */ }
  }, []);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const vn = PROVINCES.find((x) => x.id === f.province);
    const world = vn ? null : findCity(f.province);
    if (!birthTimeReady(f.time, f.timeSource)) return setError("time");
    if (!f.name.trim() || !f.date || (!vn && !world)) return setError("missing");
    const place = vn ? { lon: vn.lon } : world ? { lon: world.city.lon, tz: world.city.tz ?? world.country.tz } : null;
    if (!place) return setError("missing");
    const saved = JSON.stringify({ ...f, name: f.name.trim(), ...place });
    safeSet(KEY, saved);
    // Keep the chart on the phone so closing Safari or switching to Zalo doesn't lose it.
    try { localStorage.setItem(KEY, saved); } catch { /* storage blocked */ }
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
        <DateWheels label={t.tuviDate} value={f.date} onChange={(v) => set("date", v)} />
        <BirthTimeInput input={f} onChange={(time, timeSource) => { setF((x) => ({ ...x, time, timeSource })); setError(null); }} />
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
              : COUNTRIES.find((c) => c.id === country)?.cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        {error && <p role="alert" className="tuvi-error">{error === "time" ? birthTimeText(lang).missing : t.tuviMissing}</p>}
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
  const navigate = useNavigate();
  useEffect(() => {
    if (status.kind === "none" && !state) void navigate({ to: "/tu-vi", replace: true });
  }, [status.kind, state, navigate]);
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
  const m = membershipText(lang);
  const [focus, setFocus] = useState<Focus>("love");
  const elements = useMemo(() => tuviElements(chart), [chart]);
  const lip = useMemo(() => pickLip(elements, chart.pillars + topic), [elements, chart.pillars, topic]);
  const perfumeRec = useMemo(() => recommendPerfume(chart, perfumes, lang, variedRitual(chart.pillars + topic, lang).action), [chart, perfumes, lang, topic]);
  const lipRec = useMemo(() => recommendLip(chart, lang), [chart, lang]);
  const activeTopic = TOPICS.find((x) => x.key === topic) ?? TOPICS[0];
  const activePalace = activeTopic.palace;
  const pickPalace = (p: TuviPalace) => { const k = TOPICS.find((x) => x.palace === p.name)?.key; if (k) setTopic(k); };
  const vnPlace = PROVINCES.find((x) => x.id === chart.input.province);
  const wPlace = findCity(chart.input.province);
  const p = { name: vnPlace?.name ?? (wPlace ? `${wPlace.city.name}, ${lang === "vi" ? wPlace.country.vi : wPlace.country.en}` : "") };

  return (
    <div className="wide tuvi-page tuvi-split">
      <aside className="tuvi-split-chart">
      <header className="tuvi-head">
        <h1 data-proper>{chart.input.name}</h1>
        <p className="muted">{t.chartIntro}</p>
        {estimatedTime(chart.input.timeSource) && <p className="small muted">{birthTimeText(lang).estimate}</p>}
        <dl className="tuvi-facts">
          <div><dt>{t.tuviDate}</dt><dd data-proper>{chart.input.date} · {chart.input.time} · {p?.name}</dd></div>
          <div><dt>{t.tuviSolar}</dt><dd>{chart.solar.date} {chart.solar.time} ({chart.solar.offset >= 0 ? "+" : ""}{chart.solar.offset}′)</dd></div>
          <div><dt>{t.tuviLunar}</dt><dd>{lunarLabel(chart, lang)}</dd></div>
          <div><dt>{t.tuviPillars}</dt><dd>{pillarsLabel(chart.pillars, lang)}</dd></div>
          <div><dt>{t.tuviBureau}</dt><dd>{bureauLabel(chart.bureau, lang)}</dd></div>
        </dl>
        <Link to="/tu-vi" className="quiet-link">{t.tuviEdit}</Link>
      </header>

      <div className="tuvi-grid-wrap"><section aria-label={t.tuviPalaceGrid} className="tuvi-grid">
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
      </section></div>
      </aside>

      <div className="tuvi-split-reading"><LifeQuestions chart={chart} year={year} /></div>
    </div>
  );
}
