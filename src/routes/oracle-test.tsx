import { createFileRoute } from "@tanstack/react-router";
import { OracleTest } from "@/features/oracle-test";

export const Route = createFileRoute("/oracle-test")({
  head: () => ({ meta: [
    { title: "Meet Ora · Star Notes Voice Preview" },
    { name: "description", content: "An isolated preview of Ora's movement, touch reactions and bilingual voice." },
    { property: "og:title", content: "Meet Ora · Star Notes Voice Preview" },
    { property: "og:description", content: "Explore Ora's character and voice in a separate Star Notes preview." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: OracleTest,
});