import { createFileRoute } from "@tanstack/react-router";
import { validatePreview, metadata } from "@/features/shared";
import { productQuery } from "@/data/queries";
import { ComingSoon } from "@/components/scent/coming-soon";
function Page() {
  return (
    <div className="narrow flow">
      <ComingSoon />
    </div>
  );
}
export const Route = createFileRoute("/shop/$id")({
  validateSearch: validatePreview,
  loader: ({ context, params }) => context.queryClient.ensureQueryData(productQuery(params.id)),
  head: ({ loaderData }) =>
    metadata(loaderData?.name ?? "Fragrance not found", "Explore this fragrance’s notes, story and confirmed product details in the Star Notes archive."),
  component: Page,
});
