import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";
import { masterProfileText, type TopicId } from "@/i18n/master-profile";

/** Master Wang Lu editorial profile, credentials, interpreter note and six question topics. */
export function MasterProfile({ topic, onTopic, onPick, picked }: { topic: TopicId; onTopic: (t: TopicId) => void; onPick: (q: string) => void; picked: string[] }) {
  const { lang } = useLanguage();
  const p = masterProfileText(lang);
  const toForm = () => document.getElementById("master-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  return (
    <>
      <section className="master-profile" aria-labelledby="wl-h">
        <div className="master-portrait" role="img" aria-label={p.portrait}>
          <span lang="zh" className="master-seal">{p.nameZh}</span>
          <span className="small muted">{p.portrait}</span>
        </div>
        <div className="stack">
          <p className="label">{p.role}</p>
          <h1 id="wl-h">{p.name} <span lang="zh">({p.nameZh})</span></h1>
          {p.intro.map((x) => <p key={x}>{x}</p>)}
          <h2 className="label">{p.credentialsTitle}</h2>
          <ol className="master-creds">{p.credentials.map((c) => <li key={c}>{c}</li>)}</ol>
        </div>
      </section>

      <aside className="master-interpreter" aria-labelledby="int-h">
        <h2 id="int-h">{p.interpreterTitle}</h2>
        <p>{p.interpreterBody}</p>
      </aside>

      <section className="stack" aria-labelledby="topics-h">
        <h2 id="topics-h">{p.topicsTitle}</h2>
        <p className="muted">{p.topicsHint}</p>
        <div className="master-topics">
          {p.topics.map((t) => (
            <details key={t.id} className="master-topic" open={topic === t.id} onToggle={(e) => { if ((e.target as HTMLDetailsElement).open) onTopic(t.id); }}>
              <summary><strong>{t.title}</strong><span className="small muted">{t.intro}</span></summary>
              <ul>
                {t.questions.map((q) => {
                  const on = picked.includes(q);
                  return (
                    <li key={q}>
                      <button type="button" className="master-q" aria-pressed={on} onClick={() => { onTopic(t.id); onPick(q); }}>
                        {q}{on && <span className="small muted"> · {p.added}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="master-topic-actions">
                <Button type="button" onClick={() => { onTopic(t.id); toForm(); }}>{p.bookCta}</Button>
                <Button type="button" variant="outline" onClick={() => { onTopic(t.id); toForm(); setTimeout(() => document.getElementById("master-main")?.focus(), 400); }}>{p.ownQuestion}</Button>
              </div>
            </details>
          ))}
        </div>
      </section>

      <aside className="master-honest stack">
        <h2 className="label">{p.honestTitle}</h2>
        <p className="small">{p.honestBody}</p>
        <p><strong>{p.closing}</strong></p>
      </aside>
    </>
  );
}
