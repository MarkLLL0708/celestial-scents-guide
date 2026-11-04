import { createFileRoute } from "@tanstack/react-router";
import { AdminDashboard } from "@/features/admin-dashboard";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Owner dashboard — Tuvi12" },
      { name: "description", content: "Private owner dashboard for orders, shipping, refunds, sales links and support." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Owner dashboard — Tuvi12" },
      { property: "og:description", content: "Private owner dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminDashboard,
});
