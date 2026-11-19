import { createFileRoute } from "@tanstack/react-router";
import { metadata } from "@/features/shared";
import { MasterPage } from "@/features/master";

export const Route = createFileRoute("/master")({
  head: () => metadata("Đại sư Vương Lộc · Luận Bát Tự riêng", "Gặp Đại sư Vương Lộc, truyền nhân Manh Phái Bát Tự, đặt lịch luận giải riêng có phiên dịch tiếng Việt.", "/master"),
  component: MasterPage,
});
