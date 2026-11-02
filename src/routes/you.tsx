import { createFileRoute } from "@tanstack/react-router";
import { validatePreview, metadata } from "@/features/shared";
import { MemberPage } from "@/features/you-page";
export const Route = createFileRoute("/you")({
  validateSearch: validatePreview,
  head: () => metadata("your space", "Your Tử Vi chart, membership, Master credit and incense offerings in one place."),
  component: MemberPage,
});
