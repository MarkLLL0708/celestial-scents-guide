import { useLanguage } from "@/i18n/provider";

/** Scent and lipstick picks are paused; every product surface shows this instead. */
export function ComingSoon() {
  const { lang } = useLanguage();
  const vi = lang === "vi";
  return (
    <section className="coming-soon" aria-label={vi ? "Sắp ra mắt" : "Coming soon"}>
      <p className="label muted">{vi ? "Nước hoa & son môi" : "Scent & lipstick"}</p>
      <h3>{vi ? "Sắp ra mắt" : "Coming soon"}</h3>
      <p className="small muted">
        {vi
          ? "Gợi ý nước hoa và màu son theo lá số đang được chuẩn bị. Chúng tôi sẽ mở lại sớm."
          : "Scent and lipstick picks matched to your chart are being prepared. They will open soon."}
      </p>
    </section>
  );
}
