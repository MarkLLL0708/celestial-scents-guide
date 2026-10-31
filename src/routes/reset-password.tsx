import { createFileRoute } from "@tanstack/react-router";
import { metadata } from "@/features/shared";
import { ResetPasswordPage } from "@/features/store-pages";
export const Route = createFileRoute("/reset-password")({
  head: () => metadata("set a new password", "Choose a new password for your Star Notes account."),
  component: ResetPasswordPage,
});
