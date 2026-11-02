import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/features/contact";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact us — Star Notes" },
      { name: "description", content: "Ask Star Notes about your Tử Vi chart, payments or Master Wang Lu sessions and get an instant answer." },
      { property: "og:title", content: "Contact us — Star Notes" },
      { property: "og:description", content: "Ask about your Tử Vi chart, payments or Master sessions and get an instant answer." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ContactPage,
});
