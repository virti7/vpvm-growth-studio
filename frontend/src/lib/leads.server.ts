import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { founders } from "@/lib/site";

export const leadInputSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    email: z.string().trim().email().max(254),
    phone: z.string().trim().max(40).optional(),
    business_name: z.string().trim().max(150).optional(),
    project_type: z.string().trim().max(100).optional(),
    budget: z.string().trim().max(100).optional(),
    timeline: z.string().trim().max(100).optional(),
    project_description: z.string().trim().max(5000).optional(),
    // Honeypot: hidden in the UI, must stay empty. Bots tend to fill it in.
    company_url: z.string().max(0).optional(),
  })
  .strict();

export type LeadInput = z.infer<typeof leadInputSchema>;

export type SubmitLeadResult =
  | { ok: true; id: string; notified: boolean }
  | { ok: false; status: 400 | 429 | 500 | 503; message: string };

function serverEnv(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim() ? value.trim() : undefined;
}

function supabaseAdmin() {
  const url = serverEnv("SUPABASE_URL");
  const key = serverEnv("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const notificationRecipients = () =>
  (serverEnv("LEAD_NOTIFICATION_EMAILS") ?? founders.map((f) => f.email).join(","))
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

function notificationConfigured(): boolean {
  return Boolean(
    serverEnv("RESEND_API_KEY") && serverEnv("LEAD_FROM_EMAIL") && notificationRecipients().length,
  );
}

const esc = (value: string) => value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Fire-and-forget: an email failure never rolls back a stored lead. */
async function notifyFounders(lead: LeadInput, id: string): Promise<boolean> {
  if (!notificationConfigured()) return false;

  const rows: [string, string | undefined][] = [
    ["Name", lead.name],
    ["Email", lead.email],
    ["WhatsApp / phone", lead.phone],
    ["Business", lead.business_name],
    ["Project type", lead.project_type],
    ["Budget", lead.budget],
    ["Timeline", lead.timeline],
    ["Lead ID", id],
  ];
  const text = rows
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");
  const htmlRows = rows
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 16px 6px 0;color:#6b6b7b;white-space:nowrap">${k}</td><td style="padding:6px 0">${esc(String(v))}</td></tr>`,
    )
    .join("");
  const message = lead.project_description
    ? `<p style="white-space:pre-wrap;margin:16px 0 0">${esc(lead.project_description)}</p>`
    : "";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serverEnv("RESEND_API_KEY")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: serverEnv("LEAD_FROM_EMAIL"),
        to: notificationRecipients(),
        reply_to: lead.email,
        subject: `New enquiry: ${lead.project_type ?? "project"} from ${lead.name}`,
        text: `${text}${lead.project_description ? `\n\n${lead.project_description}` : ""}`,
        html: `<div style="font-family:system-ui,sans-serif;font-size:15px;color:#1c1c28"><h2 style="margin:0 0 16px">New project enquiry</h2><table style="border-collapse:collapse">${htmlRows}</table>${message}</div>`,
      }),
    });
    if (!res.ok) {
      console.error("Lead notification failed", res.status, await res.text());
      return false;
    }
    return true;
  } catch (error) {
    console.error("Lead notification failed", error);
    return false;
  }
}

export async function submitLead(input: LeadInput): Promise<SubmitLeadResult> {
  const db = supabaseAdmin();
  if (!db) {
    console.error(
      "Lead storage is not configured: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY missing",
    );
    return { ok: false, status: 503, message: "Online form is temporarily unavailable." };
  }

  const { data, error } = await db
    .from("project_leads")
    .insert({
      name: input.name,
      email: input.email,
      phone: input.phone || null,
      business_name: input.business_name || null,
      project_type: input.project_type || null,
      budget: input.budget || null,
      timeline: input.timeline || null,
      project_description: input.project_description || null,
    })
    .select("id")
    .single();

  if (error || !data) {
    console.error("Lead insert failed", error?.message);
    return { ok: false, status: 500, message: "Could not save your enquiry." };
  }

  const notified = await notifyFounders(input, data.id);
  return { ok: true, id: data.id, notified };
}

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recentSubmissions = new Map<string, number[]>();

export function takeRateLimitSlot(key: string): boolean {
  const now = Date.now();
  if (recentSubmissions.size > 5000) {
    for (const [k, times] of recentSubmissions) {
      if (!times.some((t) => now - t < WINDOW_MS)) recentSubmissions.delete(k);
    }
  }
  const hits = (recentSubmissions.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= MAX_PER_WINDOW) {
    recentSubmissions.set(key, hits);
    return false;
  }
  hits.push(now);
  recentSubmissions.set(key, hits);
  return true;
}

export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}
