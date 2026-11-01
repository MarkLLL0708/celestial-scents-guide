import { useLanguage } from "@/i18n/provider";
import { masterProfileText, type TopicId } from "@/i18n/master-profile";
import { masterIntroText } from "@/i18n/master-intro";

/** Master Wang Lu: short intro with boundaries, then a gold box of five example questions. */
export function MasterProfile({ onTopic, onPick, picked }: { topic: TopicId; onTopic: (t: TopicId) => void; onPick: (q: string) => void; picked: string[] }) {
  const { lang } = useLanguage();
  const p = masterProfileText(lang);
  const t = masterIntroText(lang);
  const count = picked.filter((x) => x.trim()).length;
  return (
    <>
      <section className="master-hero stack" aria-labelledby="wl-h">
        <p className="master-tag">{t.tag}</p>
        <h1 id="wl-h">{p.name} <span lang="zh">({p.nameZh})</span></h1>
        <p>{t.bio}</p>
        <ul className="master-badges">{t.badges.map((b) => <li key={b}>{b}</li>)}</ul>
        <p className="master-session">{t.session}</p>
        <div className="master-bounds">
          <div><h2 className="label">{t.canTitle}</h2><ul>{t.can.map((x) => <li key={x}>{x}</li>)}</ul></div>
          <div><h2 className="label">{t.cannotTitle}</h2><ul>{t.cannot.map((x) => <li key={x}>{x}</li>)}</ul></div>
        </div>
      </section>

      <section className="master-examples stack" aria-labelledby="ex-h">
        <h2 id="ex-h">{t.examplesTitle}</h2>
        <p className="small muted">{t.examplesHint}</p>
        <ul>
          {t.examples.map((e) => {
            const on = picked.includes(e.q);
            return (
              <li key={e.q}>
                <button type="button" className="master-ex" aria-pressed={on} onClick={() => { onTopic(e.topic); onPick(e.q); }}>
                  <span className="master-ex-label">{e.label}{on && <span className="master-ex-on"> {t.added}</span>}</span>
                  <span>{e.q}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="small muted">{t.pickedCount(count)}</p>
      </section>
    </>
  );
}
