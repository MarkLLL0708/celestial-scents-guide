import { createFileRoute } from "@tanstack/react-router";
import { SkillsAdminPage } from "@/features/skills-admin";
import { metadata } from "@/features/shared";
export const Route = createFileRoute("/admin/skills")({
  head: () => ({
    meta: [
      ...metadata("reading skills", "Private reading skills for Star Notes.").meta,
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: SkillsAdminPage,
});
