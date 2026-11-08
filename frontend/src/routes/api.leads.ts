import { createFileRoute } from "@tanstack/react-router";
import { clientKey, leadInputSchema, submitLead, takeRateLimitSlot } from "@/lib/leads.server";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

export const Route = createFileRoute("/api/leads")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!takeRateLimitSlot(clientKey(request))) {
          return json(
            { success: false, message: "Too many submissions. Please try again later." },
            429,
          );
        }

        let payload: unknown;
        try {
          payload = await request.json();
        } catch {
          return json({ success: false, message: "Invalid request body." }, 400);
        }

        const parsed = leadInputSchema.safeParse(payload);
        if (!parsed.success) {
          return json(
            {
              success: false,
              message: "Validation failed",
              errors: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
            },
            400,
          );
        }

        const result = await submitLead(parsed.data);
        if (!result.ok) {
          return json({ success: false, message: result.message }, result.status);
        }
        return json(
          {
            success: true,
            data: {
              id: result.id,
              notified: { configured: result.notified, sent: result.notified },
            },
          },
          201,
        );
      },
    },
  },
});
