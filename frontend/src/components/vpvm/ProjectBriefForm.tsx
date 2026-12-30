import { useEffect, useRef, useState } from "react";
import { useSearch } from "@tanstack/react-router";
import { getPricingOffer } from "@/lib/pricing";
import { REPLY_TIME } from "@/lib/site";
import { mailtoAgency } from "@/lib/brand";

const projectTypes = [
  "Web Development",
  "AI Chatbots",
  "AI Voice Agents",
  "Business Automation",
  "Custom Software",
  "AI & ML Solutions",
  "SEO & Search Optimisation",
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
  const [services, setServices] = useState<string[]>(["Web Development"]);
  const [serviceError, setServiceError] = useState(false);
  const search = useSearch({ from: "/contact" });
  const [offerId, setOfferId] = useState<string | null>(null);
  const offer = getPricingOffer(offerId);

  const toggleService = (service: string) => {
    setServiceError(false);
    if (offer && (service === "Not sure yet" || service === offer.service)) {
      setOfferId(null);
    }
    setServices((current) => {
      if (service === "Not sure yet") return current.includes(service) ? [] : [service];
      const selected = current.filter((item) => item !== "Not sure yet");
      return selected.includes(service)
        ? selected.filter((item) => item !== service)
        : [...selected, service];
    });
  };

  useEffect(() => {
    const selected = getPricingOffer(search.offer ?? null);
    setOfferId(selected ? search.offer! : null);
    if (selected) {
      setServices([selected.service]);
    } else if (search.service === "custom-software") {
      setServices(["Custom Software"]);
    }
  }, [search.offer, search.service]);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busyRef.current) return;
    if (!services.length) {
      setServiceError(true);
      e.currentTarget.querySelector<HTMLButtonElement>(".cp-service-chip")?.focus();
      return;
    }
    busyRef.current = true;
    const form = e.currentTarget;
    const raw = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const serviceList = services.join(", ");
    // The existing lead endpoint limits project_type to 100 characters.
    const longServiceList = serviceList.length > 100;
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
          project_type: longServiceList ? "Multiple services" : serviceList,
          budget: raw.budget || undefined,
          timeline: raw.timeline || undefined,
          project_description: [
            offer ? `Pricing enquiry: ${offer.name} — ${offer.price}` : "",
            longServiceList ? `Services: ${serviceList}` : "",
            raw.description,
          ].filter(Boolean).join("\n\n") || undefined,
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
      setServices(["Web Development"]);
      setOfferId(null);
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
    const lines = ["Services: " + services.join(", "), ...(offer ? [`Pricing enquiry: ${offer.name} — ${offer.price}`] : []), ...entries
      .filter(([k]) => k !== "description")
      .map(([k, v]) => `${fieldLabels[k] ?? k}: ${v}`)];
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
          <div className="cp-form-heading">
            <h2>Start your project.</h2>
            <p>What can we help you with?</p>
          </div>
          {offer && (
            <div className="cp-selected-offer">
              <span>Pricing enquiry <strong>{offer.name} · {offer.price}</strong></span>
              <button type="button" onClick={() => setOfferId(null)} aria-label="Remove pricing selection">Remove</button>
            </div>
          )}
          <div className="cb-hp" aria-hidden="true">
            <label>
              Website
              <input name="company_url" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <div className="cp-services" role="group" aria-label="Services">
            {projectTypes.map((service) => (
              <button key={service} type="button" className="cp-service-chip"
                aria-pressed={services.includes(service)} onClick={() => toggleService(service)}>
                {service}
              </button>
            ))}
            {serviceError && <p className="cp-service-error" role="alert">Please select a service.</p>}
          </div>
          <div className="cp-row">
            <label>
              <span className={labelCls}>Your name</span>
              <input
                name="name"
                required
                maxLength={100}
                autoComplete="name"
                placeholder="Full name"
                className={fieldCls}
              />
            </label>
            <label>
              <span className={labelCls}>Business name</span>
              <input
                name="business"
                maxLength={150}
                autoComplete="organization"
                placeholder="Company or studio"
                className={fieldCls}
              />
            </label>
            <label>
              <span className={labelCls}>Email address</span>
              <input
                name="email"
                type="email"
                required
                maxLength={254}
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
                maxLength={40}
                inputMode="tel"
                autoComplete="tel"
                placeholder="+91 …"
                className={fieldCls}
              />
            </label>
          </div>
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
          <label>
            <span className={labelCls}>Project description</span>
            <textarea
              name="description"
              required
              rows={3}
              maxLength={4600}
              placeholder="What the business does, what you want to build, and what success looks like."
              className={`${fieldCls} resize-y`}
            />
          </label>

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
      form.querySelector<HTMLElement>(".cp-service-chip, input:not([tabindex='-1'])")?.focus({ preventScroll: true }),
    reduced ? 0 : 600,
  );
}
