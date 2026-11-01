import { createFileRoute } from "@tanstack/react-router";
import { useLanguage } from "@/i18n/provider";

function QaPage() {
  const { lang } = useLanguage();
  const vi = lang === "vi";
  return (
    <div className="narrow">
      <h1 className="xl">{vi ? "hỏi đáp" : "questions and answers"}</h1>
      <p className="muted mt-4">{vi ? "Các câu hỏi thường gặp sẽ sớm có ở đây." : "Common questions will appear here soon."}</p>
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
