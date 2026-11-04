import { createFileRoute } from "@tanstack/react-router";
import { validatePreview, metadata } from "@/features/shared";
import { Landing } from "@/features/store-pages";
export const Route = createFileRoute("/")({
  validateSearch: validatePreview,
  head: () =>
    metadata(
       "Your Birth Chart Holds a Story",
       "Enter the Star Notes celestial archive. Unveil your Zi Wei Dou Shu chart, explore twelve palaces and discover your personal reading.", "/"
    ),
  component: Page,
});
function Page() {
  const { state } = Route.useSearch();
  return <Landing state={state} />;
}
