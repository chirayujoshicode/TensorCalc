import { createFileRoute } from "@tanstack/react-router";
import { handleSolve } from "@/lib/ai/solve.server";

export const Route = createFileRoute("/api/solve")({
  server: { handlers: { POST: ({ request }) => handleSolve(request) } },
});
