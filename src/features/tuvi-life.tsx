import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useAccount } from "@/data/auth";
import { membershipText, vnd } from "@/i18n/membership";
import { PREMIUM_PRICE_VND } from "@/lib/membership";
import { myMembership, startPremiumCheckout } from "@/data/membership.functions";
import { PaymentDialog, type Checkout } from "@/features/payment";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";
import type { TuviChart } from "@/lib/tuvi/types";
import { premiumReading, skillMatch, skillReading } from "@/data/skill-reading.functions";

type Rel = "single" | "dating" | "married" | "divorced";
type Work = "employee" | "owner" | "freelance" | "transition";
type HealthFocus = "prevent" | "symptoms" | "surgery";
interface Section { id: string; title: string; lines: string[] }

/** Calculated chart facts only — no name, birth date or place leaves the browser. */
function factsOf(c: TuviChart) {
  return {
    gender: c.input.gender, birthYear: c.birthYear, pillars: c.pillars, bureau: c.bureau, soul: c.soul, body: c.body,
    palaces: c.palaces.map((p) => ({
      name: p.name, stem: p.stem, branch: p.branch, isBody: p.isBody, decade: p.decade,
      major: p.major.map((s) => s.name + (s.mutagen ? `化${s.mutagen}` : "")),
      minor: p.minor.map((s) => s.name + (s.mutagen ? `化${s.mutagen}` : "")),
      stars: [...p.major, ...p.minor],
    })),
  };
}

function Choice<T extends string>({ label, value, set, options }: { label: string; value: T; set: (v: T) => void; options: [T, string][] }) {
  return (
    <fieldset className="life-choice">
      <legend className="label">{label}</legend>
      <div role="radiogroup" aria-label={label} className="tuvi-tabs">
        {options.map(([v, text]) => (
          <Button key={v} variant="text" type="button" role="radio" aria-checked={value === v} aria-selected={value === v} onClick={() => set(v)}>{text}</Button>
        ))}
      </div>
    </fieldset>
  );
}

/** First sentence becomes the bold hook, the rest flows after it. */
function splitHook(text: string): [string, string] {
  const m = text.match(/^(.+?[.!?。])\s+(.*)$/s);
  return m ? [m[1] ?? text, m[2] ?? ""] : [text, ""];
}

function Sections({ sections }: { sections: Section[] }) {
  const { t } = useLanguage();
  return (
    <>
      {sections.map((s) => (
        <article key={s.id} className="tuvi-article">
          <h3>{s.title}</h3>
          {s.lines.map((l) => {
            const i = l.indexOf("|");
            const kind = i > 0 ? l.slice(0, i) : "";
            const text = i > 0 ? l.slice(i + 1) : l;
            if (kind === "anchor") return (
              <blockquote key={l} className="tuvi-anchor"><span className="label">{t.lifeAnchor}</span><p>{text}</p></blockquote>
            );
            const [hook, rest] = splitHook(text);
            return <p key={l} className="tuvi-para"><b>{hook}</b> {rest}</p>;
          })}
        </article>
      ))}
    </>
  );
}

export function LifeQuestions({ chart, year, after }: { chart: TuviChart; year: number; after?: ReactNode }) {
  const { t, lang } = useLanguage();
  const m = membershipText(lang);
  const { user } = useAccount();
  const read = useServerFn(skillReading);
  const readPremium = useServerFn(premiumReading);
  const membership = useServerFn(myMembership);
  const checkoutFn = useServerFn(startPremiumCheckout);
  const [rel, setRel] = useState<Rel>("single");
  const [work, setWork] = useState<Work>("employee");
  const [health, setHealth] = useState<HealthFocus>("prevent");
  const [sections, setSections] = useState<Section[]>([]);
  const [premium, setPremium] = useState<Section[]>([]);
  const [isPremium, setIsPremium] = useState(false);
  const [busy, setBusy] = useState<"" | "free" | "premium">("");
  const [error, setError] = useState<string | null>(null);
  const [checkout, setCheckout] = useState<Checkout | null>(null);

  useEffect(() => {
    if (!user) { setIsPremium(false); return; }
    void membership().then((r) => setIsPremium(r.premium)).catch(() => setIsPremium(false));
  }, [user, membership]);

  const fail = () => setError(lang === "vi" ? "Chưa viết được bài luận, vui lòng thử lại." : "The reading could not be written. Please try again.");
  const payload = () => ({ data: { facts: factsOf(chart), ctx: { rel, work, health, year }, lang } });
  async function run() {
    setBusy("free"); setError(null);
    try { const res = await read(payload()); setSections(res.sections); setError(res.error); } catch { fail(); } finally { setBusy(""); }
  }
  async function runPremium() {
    setBusy("premium"); setError(null);
    try { const res = await readPremium(payload()); setPremium(res.sections); setError(res.error); } catch { fail(); } finally { setBusy(""); }
  }
  async function unlock() {
    try { setCheckout(await checkoutFn()); } catch { setError(m.payNotReady); }
  }
  const [justPaid, setJustPaid] = useState(false);
  const onPaid = useCallback(() => { setIsPremium(true); setJustPaid(true); }, []);
  /** Paid chapters start writing the moment the transfer lands — no reload needed. */
  useEffect(() => {
    if (!justPaid) return;
    setJustPaid(false); setCheckout(null);
    if (premium.length === 0) void runPremium();
  }, [justPaid]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setSections([]); setPremium([]); }, [chart, rel, work, health, year, lang]);

  return (
    <section className="tuvi-reading" aria-labelledby="life-h">
      <div className="stack"><h2 id="life-h">{t.lifeTitle}</h2><p className="muted">{m.freeNote}</p></div>
      <Choice label={t.lifeRel} value={rel} set={setRel} options={[["single", t.lifeRelSingle], ["dating", t.lifeRelDating], ["married", t.lifeRelMarried], ["divorced", t.lifeRelDivorced]]} />
      <Choice label={t.lifeWork} value={work} set={setWork} options={[["employee", t.lifeWorkEmployee], ["owner", t.lifeWorkOwner], ["freelance", t.lifeWorkFreelance], ["transition", t.lifeWorkTransition]]} />
      <Choice label={t.lifeHealth} value={health} set={setHealth} options={[["prevent", t.lifeHealthPrevent], ["symptoms", t.lifeHealthSymptoms], ["surgery", t.lifeHealthSurgery]]} />
      <Button type="button" onClick={run} disabled={busy !== ""}>
        {busy === "free" ? (lang === "vi" ? "Đang luận giải lá số… (khoảng 1 phút)" : "Reading your chart… (about a minute)") : (lang === "vi" ? "Xem bài luận miễn phí" : "Get my free reading")}
      </Button>
      {error && <p role="alert">{error}</p>}
      <div lang={lang} aria-live="polite"><Sections sections={sections} /></div>

      {sections.length > 0 && (
        <div className="paywall" aria-labelledby="premium-h">
          <h2 id="premium-h">{m.premiumTitle}</h2>
          <p>{m.premiumPitch}</p>
          {isPremium ? (
            premium.length === 0 && <Button type="button" onClick={runPremium} disabled={busy !== ""}>{busy === "premium" ? (lang === "vi" ? "Đang viết các chương… (1–2 phút)" : "Writing your chapters… (1–2 minutes)") : m.premiumGo}</Button>
          ) : (
            <>
              <p className="small muted">{m.priceLine(vnd(PREMIUM_PRICE_VND))}</p>
              <p className="small muted">{m.guaranteeLine}</p>
              {user ? <Button type="button" onClick={unlock}>{m.unlock}</Button> : <Button asChild><Link to="/login" onClick={() => { try { sessionStorage.setItem("star-notes:after-login", window.location.pathname); } catch { /* ignore */ } }}>{m.signInFirst}</Link></Button>}
            </>
          )}
          <div lang={lang} aria-live="polite"><Sections sections={premium} /></div>
        </div>
      )}
      {sections.length > 0 && after}
      {sections.length > 0 && (
        <div className="paywall">
          <h2>{m.masterTitle}</h2>
          <p className="muted">{m.masterIntro}</p>
          <Button asChild variant="outline"><Link to="/master">{m.masterCta}</Link></Button>
        </div>
      )}
      <PaymentDialog checkout={checkout} onClose={() => setCheckout(null)} onPaid={onPaid} />
      <MatchForm chart={chart} year={year} />
    </section>
  );
}

function MatchForm({ chart, year }: { chart: TuviChart; year: number }) {
  const { t, lang } = useLanguage();
  const match = useServerFn(skillMatch);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("12:00");
  const [gender, setGender] = useState<"male" | "female">(chart.input.gender === "male" ? "female" : "male");
  const [result, setResult] = useState<{ title: string; lines: string[]; score: number | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!date) return;
    setBusy(true); setError(null); setResult(null);
    try {
      const { buildChart } = await import("@/lib/tuvi/engine");
      const other = await buildChart({ name: "", gender, date, time, province: chart.input.province, lon: chart.input.lon, tz: chart.input.tz });
      const res = await match({ data: { a: factsOf(chart), b: factsOf(other), year, lang } });
      if (res.error) setError(res.error); else setResult(res);
    } catch { setError(lang === "vi" ? "Chưa xem được độ hợp, vui lòng thử lại." : "The compatibility check failed. Please try again."); }
    finally { setBusy(false); }
  }
  return (
    <div className="stack" aria-labelledby="match-h">
      <h2 id="match-h">{t.matchTitle}</h2>
      <p className="muted">{t.matchIntro}</p>
      <form onSubmit={submit} className="stack">
        <label>{t.matchDate}<input className="input" type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label>{t.matchTime}<input className="input" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
        <Choice label={t.matchGender} value={gender} set={setGender} options={[["male", t.tuviMale], ["female", t.tuviFemale]]} />
        <Button type="submit" disabled={busy}>{busy ? (lang === "vi" ? "Đang xem…" : "Checking…") : t.matchGo}</Button>
      </form>
      {error && <p role="alert">{error}</p>}
      {result && (
        <div lang={lang} role="status">
          {result.score !== null && <p><strong>{t.matchScore}: {result.score}/100.</strong></p>}
          <Sections sections={[{ id: "match", title: result.title, lines: result.lines }]} />
        </div>
      )}
    </div>
  );
}
