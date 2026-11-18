import { createFileRoute, redirect } from "@tanstack/react-router";

/** Short link for TikTok bios: tuvi12.com/palm → /xem-chi-tay. */
export const Route = createFileRoute("/palm")({
  beforeLoad: () => { throw redirect({ to: "/xem-chi-tay", statusCode: 301 }); },
});
