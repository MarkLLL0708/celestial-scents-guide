import { createFileRoute } from "@tanstack/react-router";
import { metadata, validatePreview } from "@/features/shared";
import { TuviChartPage } from "@/features/tuvi";

function Page() {
  const { state } = Route.useSearch();
  return <TuviChartPage state={state} />;
}
export const Route = createFileRoute("/tu-vi/la-so")({
  validateSearch: validatePreview,
  head: () => metadata("Luận giải lá số Tử Vi", "Lá số Tử Vi 12 cung và bản luận giải riêng: sự nghiệp, tài lộc, tình duyên, vận hạn hiện tại và xem hợp tuổi hai người."),
  component: Page,
});
