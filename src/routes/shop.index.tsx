import { createFileRoute, redirect } from "@tanstack/react-router";

/** The full collection is never browsable; products appear only after a reading. */
export const Route = createFileRoute("/shop/")({
  beforeLoad: () => {
    throw redirect({ to: "/tu-vi", statusCode: 301 });
  },
});
