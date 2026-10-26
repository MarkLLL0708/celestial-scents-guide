import { createFileRoute } from "@tanstack/react-router";
import { metadata, validatePreview } from "@/features/shared";
import { TuviChartPage } from "@/features/tuvi";

function Page() {
  const { state } = Route.useSearch();
  return <TuviChartPage state={state} />;
}
export const Route = createFileRoute("/tu-vi/la-so")({
  validateSearch: validatePreview,
  head: () => metadata("Your twelve palaces", "Explore your personal Tử Vi chart, its star meanings and life themes, with your current ten-year cycle and this year’s reading."),
  component: Page,
});
