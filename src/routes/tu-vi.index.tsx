import { createFileRoute } from "@tanstack/react-router";
import { metadata } from "@/features/shared";
import { TuviForm } from "@/features/tuvi";

export const Route = createFileRoute("/tu-vi/")({
  head: () => metadata("Begin your birth chart", "Enter your birth date, local time and birthplace to explore your personal Zi Wei Dou Shu chart.", "/tu-vi"),
  component: TuviForm,
});
