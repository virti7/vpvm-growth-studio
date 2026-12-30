import { useState, type FormEvent, type RefObject } from "react";
import { ArrowRight, ArrowUpRight, Mail, Phone } from "lucide-react";
import { brand, phoneDigits, whatsappLink } from "@/lib/brand";
import { enquiryBudgets, enquiryServices, enquiryTimelines } from "@/lib/enquiry-options";
import { enquiryFields, enquirySuccess } from "@/lib/enquiry";
import { useEnquirySubmission } from "@/lib/use-enquiry-submission";
import "./contact-section.css";

type Field = "name" | "business" | "email" | "phone" | "description";
type BriefFields = Record<Field, string>;
const emptyValues: BriefFields = { name: "", business: "", email: "", phone: "", description: "" };

export function ContactSection({ anchorRef }: { anchorRef?: RefObject<HTMLElement | null> }) {
  const [values, setValues] = useState<BriefFields>(emptyValues);
  const [picks, setPicks] = useState<string[]>(["Web Development"]);
  const submission = useEnquirySubmission();

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (await submission.submit(enquiryFields(form, picks, "", "Home"))) {
      form.reset();
      setValues(emptyValues);
      setPicks(["Web Development"]);
    }
  };

  const update = (field: Field, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };
  const toggle = (service: string) => {
    setPicks((current) => {
      if (service === "Not sure yet") return current.includes(service) ? [] : [service];
      const selected = current.filter((item) => item !== "Not sure yet");
      return selected.includes(service) ? selected.filter((item) => item !== service) : [...selected, service];
    });
  };
  return (
    <section className="sec home-contact dark-section" id="contact" ref={anchorRef}>
      <div className="wrap home-contact-grid">
        <div className="home-contact-intro rv">
          <div className="home-contact-heading">
            <h2 className="vp-type-section"><span>Let’s build</span><span>something</span><span><mark className="vp-type-marker">that matters.</mark></span></h2>
            <p>Tell us what you need. We’ll help you find the right solution for your business.</p>
          </div>
          <div className="home-contact-details">
            <div><span><Mail aria-hidden="true" /> Email</span><a href={`mailto:${brand.email}`}>{brand.email}</a></div>
            <div>
              <span><Phone aria-hidden="true" /> Phone</span>
              <p className="home-contact-phones">
                {brand.phones.map((phone, index) => (
                  <span key={phone.display}>
                    {index > 0 && <span aria-hidden="true"> / </span>}
                    <a href={`tel:+${phoneDigits(phone)}`}>{phone.display}</a>
                  </span>
                ))}
              </p>
            </div>
            <a className="home-contact-whatsapp" href={whatsappLink()} target="_blank" rel="noreferrer">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.4-4.7a8.5 8.5 0 1 1 16.1-4.1Z" />
                <path d="M8.3 7.7c.4-.4 1-.3 1.2.2l1 2-1 1.1a7 7 0 0 0 3.7 3.3l1-1.1 2.1 1c.5.3.5.9.1 1.3-.7.8-1.8 1-2.8.6-3.4-1.2-5.8-3.5-6.3-6.3-.2-.8.3-1.6 1-2.1Z" />
              </svg>
              WhatsApp us <ArrowUpRight aria-hidden="true" />
            </a>
            <p className="home-contact-reply">We reply within 48 hours.</p>
          </div>
          <div className="home-contact-next">
            <h3 className="vp-type-card">What happens next?</h3>
            <ol>
              <li><strong>Consultation</strong><span>We discuss your goals.</span></li>
              <li><strong>Requirements</strong><span>We clarify the scope.</span></li>
              <li><strong>Proposal</strong><span>We share a plan for your project.</span></li>
            </ol>
          </div>
          <a className="home-contact-outline" href="/contact#project-brief">
            View full enquiry form <ArrowUpRight aria-hidden="true" />
          </a>
        </div>

        <form className="home-brief rv" onSubmit={(event) => void onSubmit(event)}>
          <div className="cb-hp" aria-hidden="true">
            <label>Website<input name="company_url" tabIndex={-1} autoComplete="off" /></label>
          </div>
          <div className="home-brief-heading">
            <h3 className="vp-type-card">Start your project.</h3>
            <p>What can we help you with?</p>
          </div>
          <fieldset className="home-brief-services">
            <legend className="sr-only">Services</legend>
            <div>
              {enquiryServices.map((service) => (
                <button type="button" key={service} aria-pressed={picks.includes(service)}
                  onClick={() => toggle(service)}>{service}</button>
              ))}
            </div>
          </fieldset>
          <div className="home-brief-fields">
            <label>Your name
              <input name="name" autoComplete="name" required maxLength={100} placeholder="Full name" value={values.name}
                onChange={(event) => update("name", event.target.value)} />
            </label>
            <label>Business name
              <input name="business" autoComplete="organization" maxLength={150} placeholder="Company or studio" value={values.business}
                onChange={(event) => update("business", event.target.value)} />
            </label>
            <label>Email address
              <input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@company.com" value={values.email}
                onChange={(event) => update("email", event.target.value)} />
            </label>
            <label>WhatsApp number
              <input name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" maxLength={40} placeholder="+91 …" value={values.phone}
                onChange={(event) => update("phone", event.target.value)} />
            </label>
            <label>Approximate budget
              <select name="budget" defaultValue="">
                <option value="">Prefer not to say</option>
                {enquiryBudgets.map((budget) => <option key={budget}>{budget}</option>)}
              </select>
            </label>
            <label>Expected timeline
              <select name="timeline" defaultValue="">
                <option value="">Not decided</option>
                {enquiryTimelines.map((timeline) => <option key={timeline}>{timeline}</option>)}
              </select>
            </label>
            <label className="home-brief-description">Project description
              <textarea name="description" rows={3} required maxLength={4600}
                placeholder="What the business does, what you want to build, and what success looks like." value={values.description}
                onChange={(event) => update("description", event.target.value)} />
            </label>
          </div>
          <div className="home-brief-actions">
            <button type="submit" className="home-brief-primary" disabled={submission.status === "sending"}>
              {submission.status === "sending" ? "Sending enquiry..." : "Send enquiry"} <ArrowRight aria-hidden="true" />
            </button>
            <a className="home-contact-outline" href={`tel:+${phoneDigits(brand.phones[0])}`}>
              Call us <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
          {submission.status === "sent" && <p role="status">{enquirySuccess}</p>}
          {submission.status === "error" && <p role="alert">{submission.message}</p>}
          <p className="home-brief-privacy">We use these details only to reply to your enquiry. No mailing lists.</p>
        </form>
      </div>
    </section>
  );
}
