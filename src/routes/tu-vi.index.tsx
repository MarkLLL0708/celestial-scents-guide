import { createFileRoute } from "@tanstack/react-router";
import { metadata } from "@/features/shared";
import ziweiShare from "@/assets/tuvi12-share-ziwei.jpg.asset.json";
import { TuviForm } from "@/features/tuvi";

export const Route = createFileRoute("/tu-vi/")({
  head: () => {
    const m = metadata("Lập lá số Tử Vi miễn phí", "Nhập ngày, giờ và nơi sinh để lập lá số Tử Vi 12 cung theo giờ Mặt Trời thực, luận giải sự nghiệp, tài lộc, tình duyên.", "/tu-vi");
    const image = `https://tuvi12.com${ziweiShare.url}`;
    return { ...m, meta: [...m.meta, { property: "og:image", content: image }, { property: "og:image:width", content: "1200" }, { property: "og:image:height", content: "630" }, { name: "twitter:image", content: image }] };
  },
  component: TuviForm,
});
