import { createFileRoute } from "@tanstack/react-router";
import { CouplePage } from "@/features/couple";
export const Route = createFileRoute("/hop-doi")({
  head: () => ({ meta: [
    { title: "Hợp đôi từ hai lá số Tử Vi · Star Notes" },
    { name: "description", content: "Đối chiếu cách nói chuyện, tiền bạc và bất đồng từ hai lá số Tử Vi. Xem miễn phí, mở bản chi tiết 99.000₫." },
    { property: "og:title", content: "Hợp đôi từ hai lá số Tử Vi · Star Notes" },
    { property: "og:description", content: "Xem ba nhận định hợp đôi miễn phí. Bản chi tiết về nhu cầu, gia đình và thời điểm có căn cứ." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ], links: [{ rel: "canonical", href: "https://tuvi12.com/hop-doi" }] }),
  component: CouplePage,
});