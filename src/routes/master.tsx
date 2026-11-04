import { createFileRoute } from "@tanstack/react-router";
import { metadata } from "@/features/shared";
import { MasterPage } from "@/features/master";

export const Route = createFileRoute("/master")({
  head: () => metadata("Master Wang Lu · Private BaZi consultation", "Meet Master Wang Lu (王禄), Mang Pai BaZi lineage holder, and book a private consultation with a Vietnamese interpreter.", "/master"),
  component: MasterPage,
});
