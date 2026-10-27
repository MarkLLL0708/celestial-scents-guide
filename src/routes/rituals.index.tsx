import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/rituals/")({
  beforeLoad: () => {
    throw redirect({ to: "/qa", statusCode: 301 });
  },
});
