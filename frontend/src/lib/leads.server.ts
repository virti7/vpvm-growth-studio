import { type Enquiry } from "./enquiry";
import { getPricingOffer } from "./pricing";

const env = (name: string) => process.env[name]?.trim() || "";
const MAX_RESPONSE_BYTES = 16 * 1024;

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
  const offer = getPricingOffer(input.offer || null);
  if (offer && !input.services.some((service) => service === offer.service)) return "invalid";
  const url = scriptUrl();
  const secret = env("ENQUIRY_SECRET");
  if (!url || !secret) return "unavailable";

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
    let response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      redirect: "manual",
      signal,
    });
    // Apps Script ContentService redirects to a one-time Googleusercontent URL.
    // Follow it with GET only. Never forward the secret or POST body.
    for (let count = 0; [301, 302, 303].includes(response.status) && count < 3; count++) {
      const location = response.headers.get("location");
      if (!location) return "unavailable";
      const target = new URL(location, url);
      if (target.protocol !== "https:" || target.hostname !== "script.googleusercontent.com" ||
        target.port || target.username || target.password) return "unavailable";
      await response.body?.cancel();
      response = await fetch(target, { method: "GET", redirect: "manual", signal });
    }
    if (response.status === 429) return "limited";
    if (!response.ok) return "unavailable";
    const result = await readResponse(response);
    if (!result || typeof result !== "object" || !("success" in result)) return "unavailable";
    if (result.success === true) {
      // Email delivery can fail after the sheet has been saved successfully.
      return "enquiryId" in result && typeof result.enquiryId === "string" && result.enquiryId.trim()
        ? "received" : "unavailable";
    }
    if ("error" in result && typeof result.error === "string" &&
      /rate[ -]?limit|too many|hourly|daily|quota|limit (?:exceeded|reached)/i.test(result.error)) return "limited";
    return "unavailable";
  } catch {
    return "unavailable";
  }
}
