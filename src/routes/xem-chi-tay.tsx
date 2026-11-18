import { createFileRoute } from "@tanstack/react-router";
import { PalmPage } from "@/features/palm";

export const Route = createFileRoute("/xem-chi-tay")({
  head: () => {
    const title = "Xem Chỉ Tay Online 2026 · Tuvi12 — Chụp Ảnh Bàn Tay, Luận Tài Lộc & Tình Duyên";
    const desc = "Chụp một tấm ảnh bàn tay, nhận Quẻ Thủ Tướng, 6 thước đo vận khí và tháng vượng tài theo 31 quy tắc Thần Tướng Toàn Biên. Miễn phí, không lưu ảnh.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { property: "og:url", content: "https://tuvi12.com/xem-chi-tay" },
        { property: "og:locale", content: "vi_VN" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: desc },
      ],
      links: [{ rel: "canonical", href: "https://tuvi12.com/xem-chi-tay" }],
    };
  },
  component: PalmPage,
});
