import { createFileRoute } from "@tanstack/react-router";
import { validatePreview, metadata } from "@/features/shared";
import { TuviAskPage } from "@/features/tuvi-daily";
function Page() {
  const { state } = Route.useSearch();
  return <TuviAskPage state={state ?? ""} />;
}
export const Route = createFileRoute("/ask")({
  validateSearch: validatePreview,
  head: () => metadata("Ask your birth chart", "Explore a personal question through the relevant palace and this year’s Tử Vi reading."),
  component: Page,
});
