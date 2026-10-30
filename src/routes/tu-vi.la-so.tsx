import { createFileRoute } from "@tanstack/react-router";
import { metadata, validatePreview } from "@/features/shared";
import { TuviChartPage } from "@/features/tuvi";

function Page() {
  const { state } = Route.useSearch();
  return <TuviChartPage state={state} />;
}
export const Route = createFileRoute("/tu-vi/la-so")({
  validateSearch: validatePreview,
  head: () => metadata("Your Zi Wei consultation", "Explore your Star Notes Zi Wei chart and personal consultation, with private supporting rules, current-cycle guidance and two-person compatibility."),
  component: Page,
});
