import { createFileRoute } from "@tanstack/react-router";
import { getStats } from "@/lib/ai/stats.server";

// Public, anonymous aggregate usage stats — counts only (solves by model,
// mode, and effort, plus a per-day series). No IPs, no user IDs, no prompts.
export const Route = createFileRoute("/api/stats")({
  server: {
    handlers: {
      GET: async ({ request }) =>
        Response.json(await getStats(request), {
          headers: { "Cache-Control": "no-store" },
        }),
    },
  },
});
