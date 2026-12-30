import { createHmac } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { type Enquiry } from "./enquiry";
import { getPricingOffer } from "./pricing";

const env = (name: string) => process.env[name]?.trim() || "";
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const hash = (value: string, secret: string) => createHmac("sha256", secret).update(value).digest("hex");
const WINDOW_MS = 10 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const localReservations = new Map<string, { client: string; time: number }>();

function database() {
  const url = env("SUPABASE_URL");
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  return url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
}

function localReserve(client: string, key: string) {
  const now = Date.now();
  for (const [id, item] of localReservations) {
    if (now - item.time >= DAY_MS) localReservations.delete(id);
  }
  const existing = localReservations.get(key);
  if (existing) return new Date(existing.time).toISOString();
  const count = [...localReservations.values()].filter((item) => item.client === client && now - item.time < WINDOW_MS).length;
  if (count >= 5 || localReservations.size >= 5000) return null;
  localReservations.set(key, { client, time: now });
  return new Date(now).toISOString();
}

export function clientKey(request: Request) {
  return request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-real-ip") || "unknown";
}

export function formatEnquiry(input: Enquiry, submittedAt: string) {
  const offer = getPricingOffer(input.offer || null);
  const date = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "long",
  }).format(new Date(submittedAt)) + " (IST)";
  const sections: [string, [string, string][]][] = [
    ["Customer Information", [
      ["Name", input.name], ["Business", input.business || "Not provided"],
      ["Email", input.email], ["WhatsApp number", input.phone || "Not provided"],
    ]],
    ["Project Information", [
      ["Selected services", input.services.join(", ")],
      ["Pricing package", offer ? `${offer.name} · ${offer.price}` : "Not selected"],
      ["Approximate budget", input.budget || "Prefer not to say"],
      ["Expected timeline", input.timeline || "Not decided"],
      ["Project description", input.description],
    ]],
    ["Submission Information", [["Source page", input.source], ["Date and time", date]]],
  ];
  const text = ["New Project Enquiry", "You have received a new enquiry through the VPVM website.",
    ...sections.map(([title, rows]) => `${title}\n${rows.map(([label, value]) => `${label}: ${value}`).join("\n")}`)].join("\n\n");
  const htmlSections = sections.map(([title, rows]) =>
    `<h2 style="font-size:18px;color:#272339;margin:24px 0 8px">${title}</h2><table role="presentation" style="width:100%;border-collapse:collapse">${
      rows.map(([label, value]) => `<tr><td style="padding:8px 12px 8px 0;border-bottom:1px solid #eee;color:#555;vertical-align:top;width:35%">${label}</td><td style="padding:8px 0;border-bottom:1px solid #eee;white-space:pre-wrap;overflow-wrap:anywhere">${escapeHtml(value)}</td></tr>`).join("")
    }</table>`).join("");
  return {
    subject: `New Project Enquiry - ${input.business || input.name}`,
    text,
    html: `<!doctype html><html><body style="margin:0;background:#f5f4fa;font-family:Arial,sans-serif;color:#191723"><div style="max-width:620px;margin:24px auto;background:#fff;border-radius:12px;overflow:hidden"><div style="background:#171424;color:#fff;padding:16px 24px;font-weight:bold">VPVM Agency</div><div style="padding:24px"><h1 style="font-size:25px;margin:0 0 10px">New Project Enquiry</h1><p style="color:#555">You have received a new enquiry through the VPVM website.</p>${htmlSections}</div></div></body></html>`,
  };
}

export async function submitEnquiry(input: Enquiry, request: Request): Promise<"sent" | "limited" | "unavailable" | "invalid"> {
  const offer = getPricingOffer(input.offer || null);
  if (offer && !input.services.some((service) => service === offer.service)) return "invalid";
  const apiKey = env("RESEND_API_KEY");
  const from = env("LEAD_FROM_EMAIL");
  const recipient = env("ENQUIRY_RECIPIENT") || "vpvmagency@gmail.com";
  // The recipient is server-controlled and cannot be supplied by the visitor.
  if (!apiKey || !from || recipient.toLowerCase() !== "vpvmagency@gmail.com" || /[\r\n]/.test(from)) return "unavailable";
  const db = database();
  const secret = env("SUPABASE_SERVICE_ROLE_KEY") || apiKey;
  const client = hash(clientKey(request), secret);
  const key = hash(JSON.stringify(input), secret);
  let submittedAt: string | null;
  try {
    if (db) {
      const { data, error } = await db.rpc("reserve_enquiry", { p_client_hash: client, p_request_hash: key });
      if (error || !Array.isArray(data) || !data[0]) return "unavailable";
      if (!data[0].allowed) return "limited";
      submittedAt = data[0].submitted_at;
    } else {
      // Production requires the shared rate limiter across server instances.
      if (process.env.NODE_ENV === "production") return "unavailable";
      submittedAt = localReserve(client, key);
      if (!submittedAt) return "limited";
    }
    if (!submittedAt) return "unavailable";
    const message = formatEnquiry(input, submittedAt);
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json",
        "Idempotency-Key": `enquiry-${key}`,
      },
      body: JSON.stringify({ from, to: [recipient], reply_to: input.email, ...message }),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) return "unavailable";
    const accepted: unknown = await response.json();
    if (!accepted || typeof accepted !== "object" || !("id" in accepted) || typeof accepted.id !== "string") return "unavailable";
    if (db) {
      // Preserve the existing lead archive. Email acceptance remains the delivery authority.
      try {
        await db.from("project_leads").upsert({
          request_id: input.requestId, name: input.name, email: input.email, phone: input.phone || null,
          business_name: input.business || null, project_type: input.services.join(", ").slice(0, 100),
          selected_services: input.services, pricing_package: offer?.name || null, source_page: input.source,
          budget: input.budget || null, timeline: input.timeline || null,
          project_description: input.description, submitted_at: submittedAt,
        }, { onConflict: "request_id", ignoreDuplicates: true });
      } catch {
        // Delivery was already accepted. A storage outage must not trigger a second email.
      }
    }
    return "sent";
  } catch {
    return "unavailable";
  }
}
