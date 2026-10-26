import { useLanguage } from "@/i18n/provider";
import { LIP_PRODUCTS, lipName } from "@/lib/lips";

export function LipArtwork() {
  return <svg className="lip-artwork" viewBox="0 0 120 180" fill="none" aria-hidden="true">
    <path d="M38 91V39L72 21L82 35V91M34 91H86V161H34ZM34 106H86M42 154H78M46 48L72 34" stroke="currentColor" strokeWidth="1.2" />
    <path d="M43 83V47M77 82V43" stroke="currentColor" strokeWidth=".6" />
  </svg>;
}

/** Display the existing starter shelf without inventing purchase availability. */
export function LipArchive() {
  const { t, lang } = useLanguage();
  return <section id="lip-colour" className="archive-section lip-archive" aria-labelledby="lip-archive-title">
    <p className="label archive-eyebrow">{t.scentEyebrow}</p>
    <h2 id="lip-archive-title">{t.lipTitle}</h2>
    <p className="muted">{t.lipIntro}</p>
    <p className="small muted">{t.lipPending}</p>
    <div className="lip-archive-grid">
      {LIP_PRODUCTS.map((lip) => <article className="lip-archive-item" key={lip.id}>
        <LipArtwork />
        <p className="label archive-eyebrow">{lip.brand}</p>
        <h3>{lipName(lip)}</h3>
        <p className="small muted">{lip.colour[lang]}</p>
      </article>)}
    </div>
  </section>;
}