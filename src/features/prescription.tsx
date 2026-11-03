import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { useLanguage } from "@/i18n/provider";
import type { TuviChart } from "@/lib/tuvi/types";
import { ELEMENT_NAME, WX_ORDER, prescribe } from "@/lib/tuvi/prescription";

export function Prescription({ chart }: { chart: TuviChart }) {
  const { lang } = useLanguage();
  const vi = lang === "vi";
  const rx = useMemo(() => prescribe(chart), [chart]);
  const r = rx.remedy;
  const lackName = ELEMENT_NAME[rx.lacking][lang];
  const strongName = ELEMENT_NAME[rx.dominant][lang];
  return (
    <section className="rx" aria-labelledby="rx-h">
      <p className="label">{vi ? "Đơn Khí Tiết & Sắc Môi Bồi Mệnh" : "Elemental remedy · scent & lip prescription"}</p>
      <h3 id="rx-h">{vi ? `Hành khuyết: ${lackName} (${rx.balance[rx.lacking]} điểm)` : `Element lacking: ${lackName} (${rx.balance[rx.lacking]} pts)`}</h3>

      <div className="rx-step">
        <p className="rx-num">1 · {vi ? "Lá số đang thiếu gì" : "What your chart is lacking"}</p>
        <p className="small">{WX_ORDER.map((e) => `${ELEMENT_NAME[e][lang]} ${rx.balance[e]}`).join(" · ")}</p>
        <p>{vi ? `${strongName} vượng nhất, ${lackName} yếu nhất. ` : `${strongName} is strongest, ${lackName} weakest. `}{r.diagnosis[lang]}</p>
      </div>

      <div className="rx-step">
        <p className="rx-num">2 · {rx.nourish.name[lang]}</p>
        <p className="small muted">{vi ? `Vì sao các nguyên liệu này bồi ${lackName}:` : `Why these ingredients boost ${lackName}:`}</p>
        <ul className="rx-ing">{r.ingredients.map((i) => <li key={i.name.en}><strong>{i.name[lang]}</strong> — {i.why[lang]}</li>)}</ul>
      </div>

      <div className="rx-step">
        <p className="rx-num">3 · {rx.lip.name[lang]} · {r.lip.shade[lang]}</p>
        <p>{r.lip.why[lang]}</p>
      </div>

      <div className="rx-step">
        <p className="rx-num">4 · {vi ? "Nghi thức hằng ngày" : "Daily ritual"}</p>
        <ul className="rx-ing"><li>{r.ritual.scent[lang]}</li><li>{r.ritual.lip[lang]}</li></ul>
      </div>

      <Link to="/contact" className="nn-button rx-cta">{vi ? "Thỉnh Đơn Bồi Mệnh" : "Reserve my remedy"}</Link>
      <p className="small muted">{vi ? "Hương và sắc là điểm tựa biểu tượng cho sự chú tâm hằng ngày, không thay đổi vận mệnh hay đảm bảo kết quả." : "Scent and shade are symbolic anchors for daily attention; they do not change fate or guarantee outcomes."}</p>
    </section>
  );
}
