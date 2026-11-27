import { createFileRoute } from "@tanstack/react-router";
import { WealthPage } from "@/features/wealth";
export const Route = createFileRoute("/menh-lam-chu")({
  head: () => ({ meta: [
    { title: "Mệnh Làm Chủ Hay Làm Thuê? · Bát Tự Tài Vận · Star Notes" },
    { name: "description", content: "Tính từ Tứ Trụ: bạn hợp tạo lập đế chế, tự do làm chủ hay làm trụ cột nền tảng — chu kỳ phát tài và chu kỳ cảnh báo phá tài." },
    { property: "og:title", content: "Mệnh Làm Chủ Hay Làm Thuê? · Star Notes" },
    { property: "og:description", content: "Năm nào bắt đầu phát tài — năm nào tuyệt đối không hùn vốn? Xem cấu trúc tiền miễn phí." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ], links: [{ rel: "canonical", href: "https://tuvi12.com/menh-lam-chu" }] }),
  component: WealthPage,
});
