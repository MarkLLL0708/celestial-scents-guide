import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { getSharedReading } from "@/data/share.functions";

export const Route = createFileRoute("/share/$id")({
  loader: async ({ params }) => {
    if (!/^[a-f0-9]{6,32}$/.test(params.id)) throw notFound();
    const r = await getSharedReading({ data: { id: params.id } });
    if (!r) throw notFound();
    return r;
  },
  head: ({ loaderData, params }) => {
    const vi = loaderData?.lang !== "en";
    const title = vi ? "Lá số Tử Vi của bạn mình — Star Notes" : "A friend's Tử Vi reading — Star Notes";
    const desc = vi ? "Xem tóm tắt lá số của bạn mình, rồi tự lập lá số Tử Vi miễn phí tại Star Notes." : "See a friend's reading summary, then calculate your own free Tử Vi chart on Star Notes.";
    const url = `https://celestial-scents-guide.lovable.app/share/${params.id}`;
    return {
      meta: [
        { title }, { name: "description", content: desc },
        { property: "og:title", content: title }, { property: "og:description", content: desc },
        { property: "og:type", content: "article" }, { property: "og:url", content: url },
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
  const cta = (
    <div className="share-invite">
      <p className="share-kicker">{vi ? "✦ Đến lượt bạn" : "✦ Your turn"}</p>
      <h2 className="share-title">{vi ? "Lá số của bạn nói gì?" : "What does your chart say?"}</h2>
      <p className="share-body">{vi ? "Khám phá 12 cung mệnh, năm bước ngoặt sự nghiệp & tài vận — hoàn toàn miễn phí, chỉ trong 1 phút." : "Discover your 12 palaces, career turning-point years and money pattern — free, in about a minute."}</p>
      <Link className="share-cta" to="/tu-vi"><Sparkles size={16} aria-hidden /> {vi ? "Lập lá số của bạn" : "Calculate your own chart"}</Link>
    </div>
  );
  return (
    <div className="share-page">
      <header className="share-hero">
        <p className="share-kicker">{vi ? "✦ Một người bạn đã gửi cho bạn" : "✦ A friend shared this with you"}</p>
        <h1>{vi ? "Bản đồ vận mệnh Tử Vi" : "A Tử Vi celestial blueprint"}</h1>
        <p className="share-body">{r.tier === "premium" ? (vi ? "Bản luận giải chuyên sâu đầy đủ các chương." : "Full in-depth reading across every chapter.") : (vi ? "Tóm tắt 4 phần luận giải miễn phí." : "Highlights from the 4 free chapters.")}</p>
        <Link className="share-cta" to="/tu-vi"><Sparkles size={16} aria-hidden /> {vi ? "Lập lá số của bạn" : "Calculate your own chart"}</Link>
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
