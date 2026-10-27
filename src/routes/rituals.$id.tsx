import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/rituals/$id")({
  beforeLoad: () => {
    throw redirect({ to: "/qa", statusCode: 301 });
  },
});
