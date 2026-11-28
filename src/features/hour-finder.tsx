import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/i18n/provider";
import { rectifyHour } from "@/data/skill-reading.functions";
import { factsOf } from "@/features/tuvi-life";
import { answersReady, groupCandidates, RECTIFY_QUESTIONS, sampleTimes, type Candidate, type RectifyAnswers, type RectifyQuestion, type RectifyResult } from "@/lib/tuvi/rectify";
import { trueSolar } from "@/lib/tuvi/provinces";
import type { TuviInput } from "@/lib/tuvi/types";

type Built = { key: string; list: Candidate[]; facts: Record<string, ReturnType<typeof factsOf>> };

/** Pstime birth-hour finder: candidate charts are built here in the browser; only chart facts and life events are sent. */
export function HourFinder({ input, rangeIndex, onPick }: { input: TuviInput | null; rangeIndex: number; onPick: (time: string) => void }) {
  const { t, lang } = useLanguage();
  const run = useServerFn(rectifyHour);
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState<RectifyAnswers>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<RectifyResult | null>(null);
  const [built, setBuilt] = useState<Built | null>(null);
  const samples = sampleTimes(rangeIndex);
  // Anything that changes the charts (date, gender, place, range) invalidates the candidates and any old result.
  const key = input && input.date && samples.length ? JSON.stringify([input.date, input.gender, input.lon, input.tz ?? "", rangeIndex]) : "";

  useEffect(() => { setResult(null); setError(""); }, [key]);
  useEffect(() => {
    if (!open || !key || !input || built?.key === key) return;
    let live = true;
    void import("@/lib/tuvi/engine").then(({ buildChart }) => {
      // The chart depends only on the true-solar date + two-hour period: build one chart per period,
      // then group samples by the chart itself so periods that give the identical chart merge.
      const byPeriod = new Map<string, { sig: string; f: ReturnType<typeof factsOf> }>();
      const rows = samples.map((time) => {
        const ts = trueSolar(input.date, time, input.lon, input.tz);
        const pk = `${ts.date}|${ts.hourIndex}`;
        let hit = byPeriod.get(pk);
        if (!hit) { const f = factsOf(buildChart({ ...input, time })); hit = { sig: JSON.stringify(f), f }; byPeriod.set(pk, hit); }
        return { time, sig: hit.sig, f: hit.f };
      });
      const list = groupCandidates(rows);
      const facts: Built["facts"] = Object.fromEntries(list.map((c) => [c.time, rows.find((r) => r.time === c.time)!.f]));
      if (live) setBuilt({ key, list, facts });
    }).catch(() => { if (live) setBuilt({ key, list: [], facts: {} }); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- key captures every chart-relevant input
  }, [open, key]);

  const list = built?.key === key ? built.list : null;
  const set = (k: RectifyQuestion, v: string) => setAnswers((a) => ({ ...a, [k]: v }));
  const labels: Record<RectifyQuestion, string> = { milestones: t.hfMilestones, siblings: t.hfSiblings, parents: t.hfParents, children: t.hfChildren, spouse: t.hfSpouse, temperament: t.hfTemperament, cowlick: t.hfCowlick };
  const conf = t.hfConf.split("|");
  const span = (c: Candidate) => `${c.from}–${c.to}`;

  const compare = async () => {
    if (!list || !built) return;
    if (!answersReady(answers)) return setError(t.hfNeedEvents);
    setError(""); setBusy(true);
    try {
      const clean = Object.fromEntries(Object.entries(answers).filter(([, v]) => v && v.trim()));
      const res = await run({ data: { candidates: list.map((c) => ({ time: c.time, facts: built.facts[c.time]! })), answers: clean, year: new Date().getFullYear(), lang } });
      if (res.error || !res.result) setError(res.error ?? t.hfNeedEvents); else setResult(res.result);
    } catch { setError(lang === "vi" ? "Chưa đối chiếu được lúc này. Vui lòng thử lại." : "The check is unavailable right now. Please try again."); }
    finally { setBusy(false); }
  };
  const pick = (time: string) => { onPick(time); setOpen(false); };

  return (
    <>
      <Button variant="text" type="button" className="hour-finder-open" onClick={() => setOpen(true)}>✦ {t.hfOpen}</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="picker-dialog hour-finder">
          <DialogTitle>{t.hfTitle}</DialogTitle>
          <p className="small muted">{t.hfIntro}</p>
          {!key ? <p className="tuvi-error" role="alert">{t.hfNeedBasics}</p> : !list ? <p className="small muted" aria-live="polite">{t.hfFinding}</p> : !list.length ? <p className="tuvi-error" role="alert">{lang === "vi" ? "Chưa tính được lúc này. Vui lòng thử lại." : "Couldn't work this out right now. Please try again."}</p> : list.length < 2 && list[0] ? (
            <div className="hf-results">
              <p className="small">{t.hfOneHour} <strong>{span(list[0])}</strong></p>
              <Button type="button" onClick={() => pick(list[0]!.time)}>{t.hfUse}</Button>
            </div>
          ) : result ? (
            <div className="hf-results">
              {result.tie && <p className="small">{t.hfTie}{result.nextQuestion && <> {t.hfTieAsk} <strong>{result.nextQuestion}</strong></>}</p>}
              {result.ranking.map((r, i) => {
                const c = list.find((x) => x.time === r.time);
                return (
                  <article key={r.time} className={`hf-card${i === 0 && !result.tie ? " hf-top" : ""}`}>
                    <header><strong>{c ? span(c) : r.time}</strong><span className="small muted">{r.score}% {t.hfScore} · {conf[["high", "medium", "low"].indexOf(r.confidence)]}</span></header>
                    {r.evidence && <p className="small">{r.evidence}</p>}
                    {r.contradiction && <p className="small muted">{t.hfNotFit} {r.contradiction}</p>}
                    <Button type="button" variant={i === 0 ? "default" : "outline"} onClick={() => pick(r.time)}>{t.hfUse} ({r.time})</Button>
                  </article>
                );
              })}
              <Button type="button" variant="text" onClick={() => setResult(null)}>{t.hfBack}</Button>
            </div>
          ) : (
            <div className="hf-form">
              <p className="small"><span className="muted">{t.hfCandidates}:</span> {list.map(span).join(" · ")}</p>
              {RECTIFY_QUESTIONS.map((q) => q === "cowlick" ? (
                <label key={q}>{labels[q]}
                  <select className="tuvi-input" value={answers.cowlick ?? ""} onChange={(e) => set(q, e.target.value)}>
                    {t.hfCowlickOpts.split("|").map((o, i) => <option key={o} value={i === 0 ? "" : o}>{o}</option>)}
                  </select>
                </label>
              ) : (
                <label key={q}>{labels[q]}
                  {q === "milestones"
                    ? <textarea className="tuvi-input" rows={3} maxLength={400} placeholder={t.hfMilestonesHint} value={answers[q] ?? ""} onChange={(e) => set(q, e.target.value)} />
                    : <input className="tuvi-input" maxLength={200} value={answers[q] ?? ""} onChange={(e) => set(q, e.target.value)} />}
                </label>
              ))}
              {error && <p role="alert" className="tuvi-error">{error}</p>}
              <Button type="button" disabled={busy} onClick={compare}>{busy ? t.hfComparing : t.hfCompare}</Button>
            </div>
          )}
          <p className="small muted">{t.hfNote}</p>
        </DialogContent>
      </Dialog>
    </>
  );
}
