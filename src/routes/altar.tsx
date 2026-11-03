import { createFileRoute, Link } from "@tanstack/react-router";
import { IncenseOffering } from "@/features/incense";
import { useLanguage } from "@/i18n/provider";

function AltarPage() {
  const { lang } = useLanguage();
  return (
    <div className="altar-page">
      <Link to="/tu-vi/la-so" className="altar-back">{lang === "vi" ? "← Quay lại lá số" : "← Back to my chart"}</Link>
      <IncenseOffering />
    </div>
  );
}

export const Route = createFileRoute("/altar")({
  head: () => ({
    meta: [
      { title: "Altar Sanctuary — Star Notes" },
      { name: "description", content: "Light a heartfelt incense, write your wish and keep it glowing for three hours at the Star Notes altar." },
      { property: "og:title", content: "Altar Sanctuary — Star Notes" },
      { property: "og:description", content: "Light a heartfelt incense, write your wish and keep it glowing for three hours." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AltarPage,
});
