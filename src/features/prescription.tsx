import { useMemo } from "react";
import { useLanguage } from "@/i18n/provider";
import type { TuviChart } from "@/lib/tuvi/types";
import { ELEMENT_NAME, WX_ORDER, prescribe, type Scent } from "@/lib/tuvi/prescription";

function ScentCard({ s, kind, lang }: { s: Scent; kind: "nourish" | "amplify"; lang: "en" | "vi" }) {
  const vi = lang === "vi";
  const label = kind === "nourish" ? (vi ? "Đơn Bổ Khuyết · bồi hành đang thiếu" : "Nourish what is lacking") : (vi ? "Đơn Cường Vượng · nâng hành đang mạnh" : "Amplify what is strong");
  const rows: [string, string][] = [
    [vi ? "Khí Dẫn · mở đầu" : "Opening · clearing", s.opening[lang]],
    [vi ? "Chủ Vị · trái tim" : "Heart · elemental bridge", s.heart[lang]],
    [vi ? "Hậu Vận · nền" : "Base · grounding", s.base[lang]],
  ];
  return (
    <article className="rx-card">
      <p className="label">{label}</p>
      <h4>{s.name[lang]}</h4>
      <dl className="rx-notes">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <p className="small"><strong>{vi ? "Nghi thức thỉnh hương: " : "Ritual: "}</strong>{s.ritual[lang]}</p>
    </article>
  );
}

export function Prescription({ chart }: { chart: TuviChart }) {
  const { lang } = useLanguage();
  const vi = lang === "vi";
  const rx = useMemo(() => prescribe(chart), [chart]);
  const max = Math.max(...WX_ORDER.map((e) => rx.balance[e]), 1);
  return (
    <section className="rx" aria-labelledby="rx-h">
      <p className="label">{vi ? "Hương Khí Bản Mệnh" : "Your elemental prescription"}</p>
      <h3 id="rx-h">{vi ? "Ngũ Hành Khuyết · Vượng" : "What your chart lacks, and what it holds strong"}</h3>
      <ul className="rx-bars">
        {WX_ORDER.map((e) => (
          <li key={e} data-tag={e === rx.lacking ? "lack" : e === rx.dominant ? "strong" : undefined}>
            <span>{ELEMENT_NAME[e][lang]}</span>
            <span className="rx-track"><span style={{ width: `${(rx.balance[e] / max) * 100}%` }} /></span>
            <em>{e === rx.lacking ? (vi ? "Khuyết" : "Lacking") : e === rx.dominant ? (vi ? "Vượng" : "Strong") : ""}</em>
          </li>
        ))}
      </ul>
      <div className="rx-grid">
        <ScentCard s={rx.nourish} kind="nourish" lang={lang} />
        <ScentCard s={rx.amplify} kind="amplify" lang={lang} />
      </div>
      <article className="rx-card rx-lip">
        <p className="label">{vi ? "Sắc Khí Diện Mạo" : "Complexion harmony"}</p>
        <h4>{rx.lip.name[lang]} <small className="muted">· {rx.lip.type[lang]}</small></h4>
        <p className="small">{rx.lip.colour[lang]} — {rx.lip.note[lang]}</p>
      </article>
      <p className="small muted">{vi ? "Hương và sắc là điểm tựa biểu tượng cho sự chú tâm hằng ngày, không thay đổi vận mệnh hay đảm bảo kết quả." : "Scent and shade are symbolic anchors for daily attention; they do not change fate or guarantee outcomes."}</p>
    </section>
  );
}
