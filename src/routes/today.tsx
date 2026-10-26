import { createFileRoute } from "@tanstack/react-router";
import { validatePreview, metadata } from "@/features/shared";
import { TuviTodayPage } from "@/features/tuvi-daily";

function Page() {
  const { state } = Route.useSearch();
  return <TuviTodayPage state={state ?? ""} />;
}
export const Route = createFileRoute("/today")({
  validateSearch: validatePreview,
  head: () => metadata("Your chart, today", "A daily perspective through your Tử Vi chart’s palace, with personal prompts for reflection."),
  component: Page,
});
