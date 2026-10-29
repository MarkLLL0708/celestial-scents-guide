import { useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";
import type { TuviChart } from "@/lib/tuvi/types";
import { composeLife, composeMatch, type HealthFocus, type LifeSection, type Match, type Rel, type Work } from "@/lib/tuvi/life";

function Choice<T extends string>({ label, value, set, options }: { label: string; value: T; set: (v: T) => void; options: [T, string][] }) {
  return (
    <fieldset className="life-choice">
      <legend className="label">{label}</legend>
      <div role="radiogroup" aria-label={label} className="tuvi-tabs">
        {options.map(([v, text]) => (
          <button key={v} type="button" role="radio" aria-checked={value === v} aria-selected={value === v} onClick={() => set(v)}>{text}</button>
        ))}
      </div>
    </fieldset>
  );
}

function Sections({ sections }: { sections: LifeSection[] }) {
  return (
    <>
      {sections.map((s) => (
        <article key={s.id} className="tuvi-article" data-sources={s.sources.length}>
          <h3>{s.title}</h3>
          {s.lines.map((l) => <p key={l}>{l}</p>)}
        </article>
      ))}
    </>
  );
}

export function LifeQuestions({ chart, year }: { chart: TuviChart; year: number }) {
  const { t, lang } = useLanguage();
  const [rel, setRel] = useState<Rel>("single");
  const [work, setWork] = useState<Work>("employee");
  const [health, setHealth] = useState<HealthFocus>("prevent");
  const sections = useMemo(() => composeLife(chart, { rel, work, health, year }, lang), [chart, rel, work, health, year, lang]);
  return (
    <section className="tuvi-reading" aria-labelledby="life-h">
      <div className="stack"><h2 id="life-h">{t.lifeTitle}</h2><p className="muted">{t.lifeIntro}</p></div>
      <Choice label={t.lifeRel} value={rel} set={setRel} options={[["single", t.lifeRelSingle], ["dating", t.lifeRelDating], ["married", t.lifeRelMarried], ["divorced", t.lifeRelDivorced]]} />
      <Choice label={t.lifeWork} value={work} set={setWork} options={[["employee", t.lifeWorkEmployee], ["owner", t.lifeWorkOwner], ["freelance", t.lifeWorkFreelance], ["transition", t.lifeWorkTransition]]} />
      <Choice label={t.lifeHealth} value={health} set={setHealth} options={[["prevent", t.lifeHealthPrevent], ["symptoms", t.lifeHealthSymptoms], ["surgery", t.lifeHealthSurgery]]} />
      <div lang={lang}><Sections sections={sections} /></div>
      <MatchForm chart={chart} year={year} />
    </section>
  );
}

function MatchForm({ chart, year }: { chart: TuviChart; year: number }) {
  const { t, lang } = useLanguage();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("12:00");
  const [gender, setGender] = useState<"male" | "female">(chart.input.gender === "male" ? "female" : "male");
  const [other, setOther] = useState<TuviChart | null>(null);
  const match: Match | null = useMemo(() => (other ? composeMatch(chart, other, year, lang) : null), [chart, other, year, lang]);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!date) return;
    const { buildChart } = await import("@/lib/tuvi/engine");
    setOther(buildChart({ name: "", gender, date, time, province: chart.input.province, lon: chart.input.lon, tz: chart.input.tz }));
  }
  return (
    <div className="stack" aria-labelledby="match-h">
      <h2 id="match-h">{t.matchTitle}</h2>
      <p className="muted">{t.matchIntro}</p>
      <form onSubmit={submit} className="stack">
        <label>{t.matchDate}<input className="input" type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label>{t.matchTime}<input className="input" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
        <Choice label={t.matchGender} value={gender} set={setGender} options={[["male", t.tuviMale], ["female", t.tuviFemale]]} />
        <Button type="submit">{t.matchGo}</Button>
      </form>
      {match && (
        <div lang={lang} role="status">
          <p><strong>{t.matchScore}: {match.score}/100.</strong> {match.verdict}</p>
          <Sections sections={match.sections} />
        </div>
      )}
    </div>
  );
}
