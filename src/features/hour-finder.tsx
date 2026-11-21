import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/i18n/provider";
import { rectifyHour } from "@/data/skill-reading.functions";
import { factsOf } from "@/features/tuvi-life";
import { answersReady, candidateTimes, RECTIFY_QUESTIONS, type RectifyAnswers, type RectifyQuestion, type RectifyResult } from "@/lib/tuvi/rectify";
import type { TuviInput } from "@/lib/tuvi/types";

/** Pstime birth-hour finder: candidate charts are built here in the browser; only chart facts and life events are sent. */
export function HourFinder({ input, rangeIndex, onPick }: { input: TuviInput | null; rangeIndex: number; onPick: (time: string) => void }) {
  const { t, lang } = useLanguage();
  const run = useServerFn(rectifyHour);
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState<RectifyAnswers>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<RectifyResult | null>(null);
  const times = candidateTimes(rangeIndex);
  const ready = !!input?.date && times.length >= 2;
  const set = (k: RectifyQuestion, v: string) => setAnswers((a) => ({ ...a, [k]: v }));
  const labels: Record<RectifyQuestion, string> = { milestones: t.hfMilestones, siblings: t.hfSiblings, parents: t.hfParents, children: t.hfChildren, spouse: t.hfSpouse, temperament: t.hfTemperament, cowlick: t.hfCowlick };
  const conf = t.hfConf.split("|");

  const compare = async () => {
    if (!input || !answersReady(answers)) return setError(t.hfNeedEvents);
    setError(""); setBusy(true);
    try {
      const { buildChart } = await import("@/lib/tuvi/engine");
      const charts = times.map((time) => ({ time, chart: buildChart({ ...input, time }) }));
      // True solar time can fold two clock times into the same period; compare each period once.
      const unique = charts.filter((c, i) => charts.findIndex((d) => d.chart.solar.hourIndex === c.chart.solar.hourIndex) === i);
      if (unique.length < 2) { setResult({ ranking: [{ time: unique[0]!.time, score: 100, confidence: "medium", evidence: "", contradiction: "" }], tie: false, nextQuestion: "" }); return; }
      const clean = Object.fromEntries(Object.entries(answers).filter(([, v]) => v && v.trim()));
      const res = await run({ data: { candidates: unique.map((c) => ({ time: c.time, facts: factsOf(c.chart) })), answers: clean, year: new Date().getFullYear(), lang } });
      if (res.error || !res.result) setError(res.error ?? t.hfNeedEvents); else setResult(res.result);
    } catch { setError(lang === "vi" ? "Chưa đối chiếu được lúc này. Vui lòng thử lại." : "The check is unavailable right now. Please try again."); }
    finally { setBusy(false); }
  };

  return (
    <>
      <button type="button" className="hour-finder-open" onClick={() => setOpen(true)}>✦ {t.hfOpen}</button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="picker-dialog hour-finder">
          <DialogTitle>{t.hfTitle}</DialogTitle>
          <p className="small muted">{t.hfIntro}</p>
          {!ready ? <p className="tuvi-error" role="alert">{t.hfNeedBasics}</p> : result ? (
            <div className="hf-results">
              {result.tie && <p className="small">{t.hfTie} <strong>{result.nextQuestion}</strong></p>}
              {result.ranking.map((r, i) => (
                <article key={r.time} className={`hf-card${i === 0 && !result.tie ? " hf-top" : ""}`}>
                  <header><strong>{r.time}</strong><span className="small muted">{r.score}% {t.hfScore} · {conf[["high", "medium", "low"].indexOf(r.confidence)]}</span></header>
                  {r.evidence && <p className="small">{r.evidence}</p>}
                  {r.contradiction && <p className="small muted">{t.hfNotFit} {r.contradiction}</p>}
                  <Button type="button" variant={i === 0 ? "default" : "outline"} onClick={() => { onPick(r.time); setOpen(false); }}>{t.hfUse}</Button>
                </article>
              ))}
              <Button type="button" variant="text" onClick={() => setResult(null)}>{t.hfBack}</Button>
            </div>
          ) : (
            <div className="hf-form">
              <p className="small"><span className="muted">{t.hfCandidates}:</span> {times.join(" · ")}</p>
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
          {result && error && <p role="alert" className="tuvi-error">{error}</p>}
          <p className="small muted">{t.hfNote}</p>
        </DialogContent>
      </Dialog>
    </>
  );
}
