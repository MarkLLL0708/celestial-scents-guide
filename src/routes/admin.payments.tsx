import { createFileRoute } from "@tanstack/react-router";
import { metadata } from "@/features/shared";
import { AdminPayments } from "@/features/master";

export const Route = createFileRoute("/admin/payments")({
  head: () => metadata("Payments admin", "Star Notes payments, bookings and guarantee claims."),
  component: AdminPayments,
});
