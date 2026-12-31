import { type Enquiry } from "./enquiry";
import { getPricingOffer } from "./pricing";
import { randomUUID } from "node:crypto";

const env = (name: string) => process.env[name]?.trim() || "";
const MAX_RESPONSE_BYTES = 16 * 1024;

// Log only controlled fields. Upstream bodies, URLs, exceptions and form data
// can contain the shared secret or personal information.
function diagnostic(trace: string, event: string, details: Record<string, string | number | boolean> = {}) {
  console.info(JSON.stringify({ component: "enquiry", trace, event, ...details }));
}

function scriptFailure(error: unknown): string {
  if (typeof error !== "string") return "script_rejected";
  if (error === "Unauthorized") return "script_unauthorized";
  if (error === "Sheet not configured") return "sheet_not_configured";
  if (error === "Invalid request" || error === "Invalid enquiry details") return "script_invalid_request";
  if (error === "Please retry shortly") return "script_busy";
  if (error === "Unable to process enquiry") return "script_execution_failed";
  return "script_rejected";
}

function scriptUrl(): URL | null {
  try {
    const url = new URL(env("GOOGLE_APPS_SCRIPT_URL"));
    return url.protocol === "https:" && url.hostname === "script.google.com" && !url.port &&
      !url.username && !url.password && !url.search && !url.hash &&
      /^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url.pathname) ? url : null;
  } catch {
    return null;
  }
}

async function readResponse(response: Response): Promise<unknown> {
  if (!response.body || Number(response.headers.get("content-length") || 0) > MAX_RESPONSE_BYTES) return null;
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_RESPONSE_BYTES) { await reader.cancel(); return null; }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } finally {
    reader.releaseLock();
  }
}

export async function submitEnquiry(input: Enquiry): Promise<"received" | "invalid" | "limited" | "unavailable"> {
  const trace = randomUUID();
  const offer = getPricingOffer(input.offer || null);
  if (offer && !input.services.some((service) => service === offer.service)) return "invalid";
  const url = scriptUrl();
  const secret = env("ENQUIRY_SECRET");
  if (!url || !secret || secret.length < 32) {
    diagnostic(trace, "configuration_invalid", {
      urlMissing: !env("GOOGLE_APPS_SCRIPT_URL"),
      urlInvalid: !!env("GOOGLE_APPS_SCRIPT_URL") && !url,
      secretMissing: !secret,
      secretTooShort: !!secret && secret.length < 32,
    });
    return "unavailable";
  }

  const payload = {
    secret,
    id: input.requestId,
    fullName: input.name,
    businessName: input.business,
    email: input.email,
    whatsappNumber: input.phone,
    services: input.services,
    pricingPackage: offer ? `${offer.name} · ${offer.price}` : "",
    budget: input.budget || "Prefer not to say",
    timeline: input.timeline || "Not decided",
    projectDescription: input.description,
    sourcePage: input.source,
  };

  try {
    const signal = AbortSignal.timeout(25000);
    diagnostic(trace, "request_started");
    let response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      redirect: "manual",
      signal,
    });
    diagnostic(trace, "upstream_status", { status: response.status, hop: 0 });
    // Apps Script ContentService redirects to a one-time Googleusercontent URL.
    // Follow it with GET only. Never forward the secret or POST body.
    for (let count = 0; [301, 302, 303].includes(response.status) && count < 3; count++) {
      const location = response.headers.get("location");
      if (!location) {
        diagnostic(trace, "invalid_redirect");
        return "unavailable";
      }
      const target = new URL(location, response.url || url);
      if (target.protocol !== "https:" || target.hostname !== "script.googleusercontent.com" ||
        target.port || target.username || target.password) {
        diagnostic(trace, "untrusted_redirect");
        await response.body?.cancel();
        return "unavailable";
      }
      await response.body?.cancel();
      response = await fetch(target, { method: "GET", redirect: "manual", signal });
      diagnostic(trace, "upstream_status", { status: response.status, hop: count + 1 });
    }
    if (response.status === 429) {
      diagnostic(trace, "upstream_rate_limited");
      await response.body?.cancel();
      return "limited";
    }
    if (!response.ok) {
      diagnostic(trace, "upstream_http_failure", { status: response.status });
      await response.body?.cancel();
      return "unavailable";
    }
    let result: unknown;
    try {
      result = await readResponse(response);
    } catch {
      diagnostic(trace, "invalid_response");
      return "unavailable";
    }
    if (!result || typeof result !== "object" || !("success" in result) || typeof result.success !== "boolean") {
      diagnostic(trace, "invalid_response");
      return "unavailable";
    }
    if (result.success === true) {
      // Email delivery can fail after the sheet has been saved successfully.
      if (!("enquiryId" in result) || result.enquiryId !== input.requestId) {
        diagnostic(trace, "invalid_response");
        return "unavailable";
      }
      diagnostic(trace, "storage_confirmed", {
        emailConfirmed: "emailSent" in result && result.emailSent === true,
        duplicate: "duplicate" in result && result.duplicate === true,
      });
      return "received";
    }
    if ("error" in result && typeof result.error === "string" &&
      /rate[ -]?limit|too many|hourly|daily|quota|limit (?:exceeded|reached)/i.test(result.error)) {
      diagnostic(trace, "script_rate_limited");
      return "limited";
    }
    diagnostic(trace, scriptFailure("error" in result ? result.error : undefined));
    return "unavailable";
  } catch (error) {
    diagnostic(trace, error instanceof Error && error.name === "TimeoutError" ? "request_timeout" : "request_failed");
    return "unavailable";
  }
}
