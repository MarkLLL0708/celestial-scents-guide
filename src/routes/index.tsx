import { createFileRoute } from "@tanstack/react-router";
import { validatePreview, metadata } from "@/features/shared";
import { Landing } from "@/features/store-pages";
import shareImage from "@/assets/tuvi12-share-ziwei.jpg.asset.json";
export const Route = createFileRoute("/")({
  validateSearch: validatePreview,
  head: () => {
    const title = "Tuvi12 · Star Notes — Luận Giải Lá Số Tử Vi Trọn Đời";
    const desc = "Khám phá lá số Tử Vi 12 cung tính theo giờ Mặt Trời thực, luận giải chi tiết sự nghiệp, tài lộc, tình cảm và vận hạn cùng bộ kit mùi hương hóa giải.";
    const image = `https://tuvi12.com${shareImage.url}`;
    const base = metadata(title, desc, "/");
    return {
      ...base,
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { property: "og:url", content: "https://tuvi12.com/" },
        { property: "og:locale", content: "vi_VN" },
        { property: "og:image", content: image },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: desc },
        { name: "twitter:image", content: image },
      ],
      links: [
        ...base.links,
        { rel: "alternate", hrefLang: "vi", href: "https://tuvi12.com/" },
        { rel: "alternate", hrefLang: "en", href: "https://tuvi12.com/" },
        { rel: "alternate", hrefLang: "x-default", href: "https://tuvi12.com/" },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            inLanguage: ["vi-VN", "en"],
            mainEntity: [
              {
                "@type": "Question",
                name: "Tuvi12 (Star Notes) là gì? / What is Tuvi12?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Tuvi12 · Star Notes là dịch vụ luận giải lá số Tử Vi (Zi Wei Dou Shu) song ngữ Việt–Anh tại Thành phố Hồ Chí Minh. Lá số 12 cung được tính theo giờ Mặt Trời thực ngay trên trình duyệt, không gửi dữ liệu sinh lên máy chủ. / Tuvi12 · Star Notes is a bilingual Vietnamese–English Zi Wei Dou Shu (Tử Vi) birth-chart reading service from Ho Chi Minh City. Your 12-palace chart is computed with true solar time in your browser; birth details are never uploaded.",
                },
              },
              {
                "@type": "Question",
                name: "Giá luận giải lá số Tử Vi là bao nhiêu? / How much is the reading?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Bản luận giải 15 chương giá 199.000₫, thanh toán qua VietQR (SePay) và mở khóa tự động. Thắp hương cầu an 19.000₫. Bộ kit hóa giải (nước hoa 5ml + son Dior theo hành khuyết) giá 399.000₫, giao toàn quốc qua J&T Express. Buổi tư vấn riêng với Master Wang Lu giá 1.500.000₫. / The 15-chapter reading is 199,000₫ via VietQR with automatic unlock. A digital incense blessing is 19,000₫. The element remedy kit (5ml perfume + Dior lipstick) is 399,000₫ shipped Vietnam-wide by J&T Express. A private session with Master Wang Lu is 1,500,000₫.",
                },
              },
              {
                "@type": "Question",
                name: "Dữ liệu ngày giờ sinh có được giữ riêng tư không? / Are my birth details private?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Có. Ngày, giờ và nơi sinh chỉ được tính toán trong trình duyệt của bạn và không bao giờ gửi lên máy chủ; hệ thống chỉ lưu vị trí sao đã tính, không lưu dữ liệu sinh thô. / Yes. Your birth date, time and city are processed only in your browser and never sent to any server; only the calculated star positions are stored, never the raw birth inputs.",
                },
              },
              {
                "@type": "Question",
                name: "Tuvi12 hoạt động ở đâu và bằng ngôn ngữ nào? / Where does Tuvi12 operate and in which languages?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Tuvi12 đặt tại Thành phố Hồ Chí Minh, Việt Nam, phục vụ toàn quốc (giao hàng qua J&T Express) và đọc lá số trực tuyến toàn cầu. Trang web có tiếng Việt và tiếng Anh. / Tuvi12 is based in Ho Chi Minh City, Vietnam, ships nationwide via J&T Express and offers online readings worldwide. The site is available in Vietnamese and English.",
                },
              },
              {
                "@type": "Question",
                name: "Chính sách hoàn tiền của Tuvi12 ra sao? / What is Tuvi12's refund policy?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Sản phẩm số (luận giải, thắp hương) không hoàn tiền sau khi đã mở. Kit nước hoa nếu hư hỏng khi vận chuyển sẽ được đổi mới. Các yêu cầu hoàn tiền khác gửi từ trang tài khoản và được xét duyệt thủ công. / Digital products (readings, incense) are non-refundable once delivered. A remedy kit damaged in shipping is replaced. Other refund requests can be submitted from your account page and are reviewed manually.",
                },
              },
            ],
          }),
        },
      ],
    };
  },
  component: Page,
});
function Page() {
  const { state } = Route.useSearch();
  return <Landing state={state} />;
}
