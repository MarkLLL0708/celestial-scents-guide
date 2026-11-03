import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { useLanguage } from "@/i18n/provider";
import type { TuviChart } from "@/lib/tuvi/types";
import { ELEMENT_NAME, WX_ORDER, prescribe } from "@/lib/tuvi/prescription";
import { REMEDY_KIT_PRICE_VND, capsuleFor } from "@/lib/tuvi/remedy-capsules";

export function Prescription({ chart }: { chart: TuviChart }) {
  const { lang } = useLanguage();
  const vi = lang === "vi";
  const rx = useMemo(() => prescribe(chart), [chart]);
  const cap = capsuleFor(rx.lacking);
  const lackName = ELEMENT_NAME[rx.lacking][lang];
  const strongName = ELEMENT_NAME[rx.dominant][lang];
  const price = `${REMEDY_KIT_PRICE_VND.toLocaleString("vi-VN")}₫`;
  return (
    <section className="rx" aria-labelledby="rx-h">
      <p className="label">{vi ? "Đơn Bồi Mệnh · Hương & Khẩu Khí" : "Elemental remedy · scent & lip prescription"}</p>
      <h3 id="rx-h">{cap.id} · {cap.title[lang]}</h3>
      <p className="small muted">{vi ? `Hành khuyết: ${lackName} (${rx.balance[rx.lacking]} điểm)` : `Element lacking: ${lackName} (${rx.balance[rx.lacking]} pts)`}</p>

      <div className="rx-step">
        <p className="rx-num">1 · {vi ? "Lời phán" : "The diagnosis"}</p>
        <p className="small">{WX_ORDER.map((e) => `${ELEMENT_NAME[e][lang]} ${rx.balance[e]}`).join(" · ")}</p>
        <p>{vi ? `${strongName} vượng nhất, ${lackName} yếu nhất. ` : `${strongName} is strongest, ${lackName} weakest. `}{cap.diagnosis[lang]}</p>
      </div>

      <div className="rx-step">
        <p className="rx-num">2 · {vi ? "Đơn hương" : "The scent remedy"}: {cap.id}</p>
        <p className="small muted">{cap.ingredients[lang]}</p>
        <p>{cap.scent[lang]}</p>
      </div>

      <div className="rx-step">
        <p className="rx-num">3 · {vi ? "Khẩu khí" : "The paired lip remedy"}: {cap.lip[lang]}</p>
        <p>{cap.lipWhy[lang]}</p>
      </div>

      <div className="rx-step">
        <p className="rx-num">4 · {vi ? "Nghi thức hằng ngày" : "The daily ritual"}</p>
        <p>{cap.ritual[lang]}</p>
      </div>

      <p className="rx-num">{vi ? `Bộ ${cap.id}: hương 5ml + ${cap.lip.vi} · ${price}` : `${cap.id} kit: 5ml scent + ${cap.lip.en} · ${price}`}</p>
      <Link to="/contact" className="cta-box rx-cta">{vi ? "Thỉnh Đơn Bồi Mệnh" : "Reserve my remedy"}</Link>
      <p className="small muted">{vi ? "Hương và sắc là điểm tựa biểu tượng cho sự chú tâm hằng ngày, không thay đổi vận mệnh hay đảm bảo kết quả." : "Scent and shade are symbolic anchors for daily attention; they do not change fate or guarantee outcomes."}</p>
    </section>
  );
}
