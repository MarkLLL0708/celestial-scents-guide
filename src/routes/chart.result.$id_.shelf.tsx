import { createFileRoute, redirect } from "@tanstack/react-router";

/** Perfume and shop features were removed; old links go to the Tử Vi chart. */
export const Route = createFileRoute("/chart/result/$id_/shelf")({
  beforeLoad: () => {
    throw redirect({ to: "/tu-vi", statusCode: 301 });
  },
});
