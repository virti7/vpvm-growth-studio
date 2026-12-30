import { useEffect, useState, type FormEvent } from "react";
import { useSearch } from "@tanstack/react-router";
import { getPricingOffer } from "@/lib/pricing";
import { enquiryBudgets, enquiryServices, enquiryTimelines } from "@/lib/enquiry-options";
import { enquiryFields, enquirySuccess } from "@/lib/enquiry";
import { useEnquirySubmission } from "@/lib/use-enquiry-submission";

/** The only place the brief form posts to. */
export const BRIEF_FORM_ID = "project-brief";

const labelCls = "cb-label";
const fieldCls = "cb-field";

export function ProjectBriefForm() {
  const submission = useEnquirySubmission();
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

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!services.length) {
      setServiceError(true);
      event.currentTarget.querySelector<HTMLButtonElement>(".cp-service-chip")?.focus();
      return;
    }
    if (await submission.submit(enquiryFields(event.currentTarget, services, offerId || "", "Contact"))) {
      setServices(["Web Development"]);
      setOfferId(null);
    }
  };

  return (
    <div className="contact-page-form" id={BRIEF_FORM_ID}>
      {submission.status === "sent" ? (
        <div className="contact-done" role="status">
          <div className="contact-done-mark">✓</div>
          <h2 className="vp-type-card h3">Message received</h2>
          <p>
            {enquirySuccess}
          </p>
          <button type="button" className="btn btn-o" onClick={() => submission.resetStatus()}>
            Send another message
          </button>
        </div>
      ) : (
        <form className="cp-form" onSubmit={(e) => void onSubmit(e)}>
          <div className="cp-form-heading">
            <h2 className="vp-type-card">Start your project.</h2>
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
            {enquiryServices.map((service) => (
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
                {enquiryBudgets.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </label>
            <label>
              <span className={labelCls}>Expected timeline</span>
              <select name="timeline" defaultValue="" className={fieldCls}>
                <option value="">Not decided</option>
                {enquiryTimelines.map((t) => (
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

          {submission.status === "error" && (
            <p className="cp-alert cp-alert-err" role="alert">{submission.message}</p>
          )}

          <button type="submit" className="btn btn-k cp-submit" disabled={submission.status === "sending"}>
            {submission.status === "sending" ? "Sending enquiry..." : "Send enquiry"}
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
