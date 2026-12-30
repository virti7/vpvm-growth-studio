import { createFileRoute } from "@tanstack/react-router";
import { enquirySchema } from "@/lib/enquiry";
import { submitEnquiry } from "@/lib/leads.server";

const MAX_BYTES = 32 * 1024;
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { "content-type": "application/json", "cache-control": "no-store" },
});

async function readBody(request: Request): Promise<string | null> {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } finally {
    reader.releaseLock();
  }
}

export const Route = createFileRoute("/api/leads")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const origin = request.headers.get("origin");
        if (request.headers.get("sec-fetch-site") === "cross-site" ||
          (origin && origin !== new URL(request.url).origin)) {
          return json({ success: false }, 403);
        }
        if (request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !== "application/json") {
          return json({ success: false }, 415);
        }
        if (Number(request.headers.get("content-length") || 0) > MAX_BYTES) return json({ success: false }, 413);
        let payload: unknown;
        try {
          const body = await readBody(request);
          if (body === null) return json({ success: false }, 413);
          payload = JSON.parse(body);
        } catch {
          return json({ success: false }, 400);
        }
        const parsed = enquirySchema.safeParse(payload);
        if (!parsed.success) return json({ success: false }, 400);
        const result = await submitEnquiry(parsed.data, request);
        if (result === "sent") return json({ success: true }, 201);
        return json({ success: false }, result === "limited" ? 429 : result === "invalid" ? 400 : 503);
      },
    },
  },
});
