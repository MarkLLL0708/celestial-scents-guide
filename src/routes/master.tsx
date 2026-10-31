import { createFileRoute } from "@tanstack/react-router";
import { metadata } from "@/features/shared";
import { MasterPage } from "@/features/master";

export const Route = createFileRoute("/master")({
  head: () => metadata("Book a live Grand Master reading", "Book a private 60-minute Zi Wei session with a Star Notes Grand Master, paid by bank transfer in Vietnam."),
  component: MasterPage,
});
