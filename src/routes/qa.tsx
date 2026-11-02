import { createFileRoute } from "@tanstack/react-router";
import { ReadingFaq } from "@/features/faq";

function QaPage() {
  return (
    <div className="narrow">
      <ReadingFaq asPage />
    </div>
  );
}

export const Route = createFileRoute("/qa")({
  head: () => ({
    meta: [
      { title: "Q&A — Star Notes" },
      { name: "description", content: "Answers to common questions about Star Notes, Tử Vi readings, lucky numbers and Master sessions." },
      { property: "og:title", content: "Q&A — Star Notes" },
      { property: "og:description", content: "Answers to common questions about Star Notes, Tử Vi readings, lucky numbers and Master sessions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: QaPage,
});
