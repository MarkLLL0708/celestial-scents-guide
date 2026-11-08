import { useMemo } from "react";
import { RemedyCheckout } from "@/features/remedy-checkout";
import { useLanguage } from "@/i18n/provider";
import type { TuviChart } from "@/lib/tuvi/types";
import { ELEMENT_NAME, WX_ORDER, prescribe } from "@/lib/tuvi/prescription";
import { REMEDY_KIT_PRICE_VND, capsuleFor } from "@/lib/tuvi/remedy-capsules";

/** Standard 5ml tube perfume + lipstick outline — one bottle design for every remedy. */
function KitArtwork({ name }: { name: string }) {
  return (
    <svg className="rx-art" viewBox="0 0 220 200" fill="none" role="img" aria-label={name}>
      {/* tube perfume: cap, collar, slim glass tube */}
      <rect x="62" y="18" width="24" height="34" rx="4" stroke="currentColor" strokeWidth="1.6" />
      <rect x="58" y="52" width="32" height="8" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <rect x="60" y="60" width="28" height="122" rx="14" stroke="currentColor" strokeWidth="1.6" />
      <path d="M66 96H82" stroke="currentColor" strokeWidth=".8" />
      <text x="74" y="136" textAnchor="middle" fontSize="9" fill="currentColor" transform="rotate(-90 74 136)" letterSpacing="2">{name}</text>
      <path d="M66 166H82" stroke="currentColor" strokeWidth=".8" />
      {/* lipstick: bevelled bullet, sleeve, case */}
      <path d="M140 92V46L158 34L164 44V92" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <rect x="134" y="92" width="36" height="14" stroke="currentColor" strokeWidth="1.6" />
      <rect x="132" y="106" width="40" height="76" rx="3" stroke="currentColor" strokeWidth="1.6" />
      <path d="M140 172H164" stroke="currentColor" strokeWidth=".8" />
      <path d="M40 190H190" stroke="currentColor" strokeWidth=".6" />
    </svg>
  );
}

export function Prescription({ chart, unlocked = false, onUnlock }: { chart: TuviChart; unlocked?: boolean; onUnlock?: () => void }) {
  const { lang } = useLanguage();
  const vi = lang === "vi";
  const rx = useMemo(() => prescribe(chart), [chart]);
  const cap = capsuleFor(rx.lacking);
  const lackName = ELEMENT_NAME[rx.lacking][lang];
  const strongName = ELEMENT_NAME[rx.dominant][lang];
  const price = `${REMEDY_KIT_PRICE_VND.toLocaleString("vi-VN")}₫`;
  return (
    <section className="rx" aria-labelledby="rx-h">
      <div className="rx-intro">
        <KitArtwork name={cap.id} />
        <div className="rx-intro-text">
          <p className="label">{vi ? "Bộ Bồi Mệnh · Nước hoa & Son" : "Remedy kit · scent & lipstick"}</p>
          <h3 id="rx-h">{vi ? "Đơn Bồi Mệnh Ngũ Hành của bạn" : "Your elemental remedy kit"}</h3>
          <p className="muted">{vi
            ? "Dựa trên hành khuyết trong lá số Tử Vi, Star Notes chọn cho bạn một lọ nước hoa 5ml bổ đúng hành đang yếu, đi kèm một thỏi son Dior để giữ thần thái và khẩu khí mỗi ngày."
            : "Based on the element missing in your Tử Vi chart, Star Notes prescribes a 5ml perfume that feeds what is weak, paired with a Dior lipstick to steady your presence and voice each day."}</p>
          <ul className="rx-kit">
            <li>✦ {vi ? `Nước hoa bồi mệnh ${cap.id} · ống 5ml` : `${cap.id} remedy perfume · 5ml tube`}</li>
            <li>✦ {cap.lip[lang]}</li>
          </ul>
        </div>
      </div>

      <div className="rx-scent-name">
        <p className="label">{vi ? "Nước hoa bồi mệnh" : "Remedy perfume"}</p>
        <p className="rx-big">{cap.id}</p>
        <p className="muted">{cap.title[lang]} · {vi ? `bổ hành ${lackName}` : `feeds ${lackName}`}</p>
      </div>

      <div className="rx-step">
        <p className="rx-num">1 · {vi ? "Lời phán" : "The diagnosis"}</p>
        <p className="small">{WX_ORDER.map((e) => `${ELEMENT_NAME[e][lang]} ${rx.balance[e]}`).join(" · ")}</p>
        <p>{vi ? `${strongName} vượng nhất, ${lackName} yếu nhất. ` : `${strongName} is strongest, ${lackName} weakest. `}{cap.diagnosis[lang]}</p>
      </div>

      <div className="rx-step">
        <p className="rx-num">2 · {vi ? "Nước hoa" : "The scent"}: {cap.id}</p>
        <p className="small muted">{cap.ingredients[lang]}</p>
        <p>{cap.scent[lang]}</p>
      </div>

      <div className="rx-step">
        <p className="rx-num">3 · {vi ? "Son môi" : "The lipstick"}: {cap.lip[lang]}</p>
        <p>{cap.lipWhy[lang]}</p>
      </div>

      <div className="rx-step">
        <p className="rx-num">4 · {vi ? "Nghi thức hằng ngày" : "The daily ritual"}</p>
        <p>{cap.ritual[lang]}</p>
      </div>

      <div className="rx-step">
        <p className="rx-num">{vi ? `Bộ ${cap.id}: nước hoa 5ml + ${cap.lip.vi} · ${price} + phí ship J&T` : `${cap.id} kit: 5ml perfume + ${cap.lip.en} · ${price} + J&T shipping`}</p>
        {unlocked ? <RemedyCheckout capsule={cap.id} /> : (
          <div className="rx-lock">
            <p className="label">✦ {vi ? "Đơn Bồi Mệnh · The Bespoke Remedy" : "The Bespoke Remedy"}</p>
            <h4>{vi ? "Dành riêng cho bản đồ vận mệnh hoàn chỉnh" : "Reserved for readers of the full chart"}</h4>
            <p className="muted">{vi
              ? "Để hương thơm và sắc son phát huy đúng vai trò trợ lực, mỗi bộ sản phẩm được điều phối dựa trên toàn bộ 12 cung và đại vận 10 năm. Quyền thỉnh bộ sản phẩm mở ra bên trong bản đồ vận mệnh đầy đủ."
              : "To ensure scent and pigment genuinely restore elemental balance, each kit is aligned with your full 12 palaces and 10-year transit cycles. Order access is unlocked inside your complete reading."}</p>
            <button type="button" className="cta-box rx-lock-cta" onClick={onUnlock}>{vi ? "✦ Mở khóa bản đồ vận mệnh toàn diện (199.000₫) →" : "✦ View your complete 12-palace reading (199,000₫) →"}</button>
            <p className="small muted">{vi ? `Bộ bồi mệnh vật lý (${price}) sẵn sàng bên trong sau khi mở khóa.` : `Physical remedy set (${price}) available to order inside.`}</p>
          </div>
        )}
      </div>
      <p className="small muted">{vi ? "Hương và sắc là điểm tựa biểu tượng cho sự chú tâm hằng ngày, không thay đổi vận mệnh hay đảm bảo kết quả." : "Scent and shade are symbolic anchors for daily attention; they do not change fate or guarantee outcomes."}</p>
    </section>
  );
}
