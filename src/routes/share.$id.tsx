import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { getSharedReading } from "@/data/share.functions";
import ziweiShare from "@/assets/tuvi12-share-ziwei.jpg.asset.json";

export const Route = createFileRoute("/share/$id")({
  loader: async ({ params }) => {
    if (!/^[a-f0-9]{6,32}$/.test(params.id)) throw notFound();
    const r = await getSharedReading({ data: { id: params.id } });
    if (!r) throw notFound();
    return r;
  },
  head: ({ loaderData, params }) => {
    const vi = loaderData?.lang !== "en";
    const palm = loaderData?.tier === "palm";
    const title = palm ? (vi ? "Kết quả xem chỉ tay của bạn mình — Tuvi12" : "A friend's palm reading — Tuvi12") : vi ? "Lá số Tử Vi của bạn mình — Star Notes" : "A friend's Tử Vi reading — Star Notes";
    const desc = palm ? (vi ? "Xem cốt tướng bàn tay của bạn mình, rồi tự xem chỉ tay miễn phí trên Tuvi12." : "See a friend's palm highlights, then scan your own palm free on Tuvi12.") : vi ? "Xem tóm tắt lá số của bạn mình, rồi tự lập lá số Tử Vi miễn phí tại Star Notes." : "See a friend's reading summary, then calculate your own free Tử Vi chart on Star Notes.";
    const url = `https://tuvi12.com/share/${params.id}`;
    const image = palm ? "https://tuvi12.com/og-palm.jpg" : `https://tuvi12.com${ziweiShare.url}`;
    return {
      meta: [
        { title }, { name: "description", content: desc },
        { property: "og:title", content: title }, { property: "og:description", content: desc },
        { property: "og:type", content: "article" }, { property: "og:url", content: url },
        { property: "og:image", content: image }, { property: "og:image:width", content: "1200" }, { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: title }, { name: "twitter:image", content: image },
        { name: "twitter:title", content: title }, { name: "twitter:description", content: desc },
        { name: "twitter:card", content: "summary_large_image" }, { name: "robots", content: "noindex" },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  notFoundComponent: () => (
    <div className="share-page"><p>This summary is no longer available.</p><Link className="share-cta" to="/tu-vi">Calculate your own chart</Link></div>
  ),
  component: SharePage,
});

function SharePage() {
  const r = Route.useLoaderData();
  const vi = r.lang !== "en";
  const palm = r.tier === "palm";
  const ctaTo = palm ? "/xem-chi-tay" : "/tu-vi";
  const ctaText = palm ? (vi ? "Xem chỉ tay của bạn" : "Scan your own palm") : (vi ? "Lập lá số của bạn" : "Calculate your own chart");
  const cta = (
    <div className="share-invite">
      <p className="share-kicker">{vi ? "✦ Đến lượt bạn" : "✦ Your turn"}</p>
      <h2 className="share-title">{palm ? (vi ? "Bàn tay bạn nói gì?" : "What does your palm say?") : (vi ? "Lá số của bạn nói gì?" : "What does your chart say?")}</h2>
      <p className="share-body">{palm ? (vi ? "Chụp lòng bàn tay, 10 giây có ngay cốt tướng và điểm số — miễn phí." : "Snap your palm and get your hand type and scores in 10 seconds — free.") : vi ? "Khám phá 12 cung mệnh, năm bước ngoặt sự nghiệp & tài vận — hoàn toàn miễn phí, chỉ trong 1 phút." : "Discover your 12 palaces, career turning-point years and money pattern — free, in about a minute."}</p>
      <Link className="share-cta" to={ctaTo}><Sparkles size={16} aria-hidden /> {ctaText}</Link>
    </div>
  );
  return (
    <div className="share-page">
      <header className="share-hero">
        <p className="share-kicker">{vi ? "✦ Một người bạn đã gửi cho bạn" : "✦ A friend shared this with you"}</p>
        <h1>{palm ? (vi ? "Kết quả xem chỉ tay" : "A palm reading") : vi ? "Bản đồ vận mệnh Tử Vi" : "A Tử Vi celestial blueprint"}</h1>
        <p className="share-body">{palm ? (vi ? "Cốt tướng và điểm số từ bàn tay của bạn mình." : "Hand type and scores from a friend's palm.") : r.tier === "premium" ? (vi ? "Bản luận giải chuyên sâu đầy đủ các chương." : "Full in-depth reading across every chapter.") : (vi ? "Tóm tắt 4 phần luận giải miễn phí." : "Highlights from the 4 free chapters.")}</p>
        <Link className="share-cta" to={ctaTo}><Sparkles size={16} aria-hidden /> {ctaText}</Link>
      </header>
      <div className="share-grid">
        {r.chapters.map((c, i) => (
          <article key={i} className="share-chapter">
            <h3>{c.title}</h3>
            {c.bullets.length > 0 && <ul>{c.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
            {c.anchor && <blockquote>{c.anchor}</blockquote>}
          </article>
        ))}
      </div>
      {cta}
    </div>
  );
}
