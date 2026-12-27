import { useEffect, useRef, useState } from "react";
import { REPLY_TIME } from "@/lib/site";
import { mailtoAgency } from "@/lib/brand";

const projectTypes = [
  "AI Chatbot",
  "AI Voice Agent",
  "Web Development",
  "Custom Software Development",
  "Predictive & ML Models",
  "Business Automation",
  "AI Strategy & Consulting",
  "Not sure yet",
];

const budgets = [
  "Under ₹50,000",
  "₹50,000 – ₹1,50,000",
  "₹1,50,000 – ₹4,00,000",
  "₹4,00,000+",
  "Not sure yet",
];

const timelines = ["ASAP", "Within 1 month", "1–3 months", "3+ months", "Just exploring"];

/** The only place the brief form posts to. */
export const BRIEF_FORM_ID = "project-brief";

/** Same-origin endpoint served by the app itself (src/routes/api.leads.ts). */
const LEADS_ENDPOINT = "/api/leads";
const fieldLabels: Record<string, string> = {
  projectType: "Project type",
  name: "Name",
  business: "Business",
  email: "Email",
  whatsapp: "WhatsApp",
  description: "Project description",
  budget: "Budget",
  timeline: "Timeline",
};

type Status = "idle" | "sending" | "sent" | "error" | "throttled" | "unavailable";

const labelCls = "cb-label";
const fieldCls = "cb-field";

export function ProjectBriefForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const busyRef = useRef(false);
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("service") === "custom-software") {
      const select = formRef.current?.elements.namedItem("projectType");
      if (select instanceof HTMLSelectElement) select.value = "Custom Software Development";
    }
  }, []);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busyRef.current) return;
    busyRef.current = true;
    const form = e.currentTarget;
    const raw = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setStatus("sending");
    try {
      const res = await fetch(LEADS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: raw.name,
          email: raw.email,
          phone: raw.whatsapp || undefined,
          business_name: raw.business || undefined,
          project_type: raw.projectType || undefined,
          budget: raw.budget || undefined,
          timeline: raw.timeline || undefined,
          project_description: raw.description || undefined,
          company_url: raw.company_url || undefined,
        }),
      });
      if (res.status === 404 || res.status === 405 || res.status === 503) {
        setStatus("unavailable");
        return;
      }
      if (res.status === 429) {
        setStatus("throttled");
        return;
      }
      if (!res.ok) {
        setStatus("error");
        return;
      }
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    } finally {
      busyRef.current = false;
    }
  };

  const emailed = () => {
    const entries = [...new FormData(formRef.current!)];
    const description =
      entries
        .find(([k]) => k === "description")?.[1]
        ?.toString()
        .trim() ?? "";
    const lines = entries
      .filter(([k]) => k !== "description")
      .map(([k, v]) => `${fieldLabels[k] ?? k}: ${v}`);
    lines.push("", description, "", `Submitted ${new Date().toLocaleString()}`);
    window.location.assign(mailtoAgency("New project enquiry", lines.join("\n")));
  };

  return (
    <div className="contact-page-form" id={BRIEF_FORM_ID}>
      {status === "sent" ? (
        <div className="contact-done" role="status">
          <div className="contact-done-mark">✓</div>
          <h2 className="h3">Message received</h2>
          <p>
            Thank you. Your enquiry has been received. Expect a reply {REPLY_TIME.toLowerCase()}.
          </p>
          <button type="button" className="btn btn-o" onClick={() => setStatus("idle")}>
            Send another message
          </button>
        </div>
      ) : (
        <form ref={formRef} className="cp-form" onSubmit={(e) => void onSubmit(e)}>
          <div className="cb-hp" aria-hidden="true">
            <label>
              Website
              <input name="company_url" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <div className="cp-row">
            <label>
              <span className={labelCls}>Project type</span>
              <select
                name="projectType"
                required
                defaultValue=""
                className={`${fieldCls} cb-select-ph`}
              >
                <option value="" disabled>
                  Select a type
                </option>
                {projectTypes.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              <span className={labelCls}>Your name</span>
              <input
                name="name"
                required
                autoComplete="name"
                placeholder="Full name"
                className={fieldCls}
              />
            </label>
            <label>
              <span className={labelCls}>Business name</span>
              <input
                name="business"
                autoComplete="organization"
                placeholder="Company or studio"
                className={fieldCls}
              />
            </label>
            <label>
              <span className={labelCls}>Email</span>
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@company.com"
                className={fieldCls}
              />
            </label>
            <label>
              <span className={labelCls}>WhatsApp number</span>
              <input
                name="whatsapp"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+91 …"
                className={fieldCls}
              />
            </label>
          </div>
          <label>
            <span className={labelCls}>Project description</span>
            <textarea
              name="description"
              required
              rows={6}
              placeholder="What the business does, what you want to build, and what success looks like."
              className={`${fieldCls} resize-y`}
            />
          </label>
          <div className="cp-row">
            <label>
              <span className={labelCls}>Approximate budget</span>
              <select name="budget" defaultValue="" className={fieldCls}>
                <option value="">Prefer not to say</option>
                {budgets.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </label>
            <label>
              <span className={labelCls}>Expected timeline</span>
              <select name="timeline" defaultValue="" className={fieldCls}>
                <option value="">Not decided</option>
                {timelines.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          </div>

          {status === "unavailable" && (
            <div className="cp-alert" role="status">
              <strong>Online form is not connected yet.</strong>
              <p>
                Nothing was lost. Use the button below to email the same details to our agency.
              </p>
              <button type="button" className="btn btn-l" onClick={emailed}>
                Send by email <span className="ar">→</span>
              </button>
            </div>
          )}
          {status === "throttled" && (
            <p className="cp-alert cp-alert-err" role="alert">
              That is a lot of enquiries from this connection. Please wait a few minutes, or{" "}
              <button type="button" className="cp-link" onClick={emailed}>
                send it by email
              </button>
              .
            </p>
          )}
          {status === "error" && (
            <p className="cp-alert cp-alert-err" role="alert">
              Something went wrong sending the form. Please try again, or{" "}
              <button type="button" className="cp-link" onClick={emailed}>
                send it by email
              </button>
              .
            </p>
          )}

          <button type="submit" className="btn btn-k cp-submit" disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : "Send enquiry"}
            <span className="ar">→</span>
          </button>
          <p className="copy-note">
            We use these details only to reply to your enquiry. No mailing lists.
          </p>
        </form>
      )}
    </div>
  );
}

/** Scrolls the single brief form into view and focuses its first field. */
export function focusProjectBrief() {
  const form = document.getElementById(BRIEF_FORM_ID);
  if (!form) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  form.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  window.setTimeout(
    () =>
      form.querySelector<HTMLElement>("select, input, textarea")?.focus({ preventScroll: true }),
    reduced ? 0 : 600,
  );
}
