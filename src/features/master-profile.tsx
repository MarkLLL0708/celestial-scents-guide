import { useLanguage } from "@/i18n/provider";
import { masterProfileText } from "@/i18n/master-profile";
import { masterIntroText } from "@/i18n/master-intro";

/** Master Wang Lu: one clean intro section — name, one-line promise, session badge, what can be asked. */
export function MasterProfile() {
  const { lang } = useLanguage();
  const p = masterProfileText(lang);
  const t = masterIntroText(lang);
  return (
    <section className="master-hero stack" aria-labelledby="wl-h">
      <h1 id="wl-h">{p.name} <span lang="zh">({p.nameZh})</span></h1>
      <ul className="master-list master-creds">{t.badges.map((x) => <li key={x}>{x}</li>)}</ul>
      <p className="master-session">{t.session}</p>
      <div className="master-scope">
        <h2 className="label">{t.canTitle}</h2>
        <ul className="master-list">{t.can.map((x) => <li key={x}>{x}</li>)}</ul>
        <p className="small muted">{t.cannot.join(" · ")}</p>
      </div>
    </section>
  );
}
