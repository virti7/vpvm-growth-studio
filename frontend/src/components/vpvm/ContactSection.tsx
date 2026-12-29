import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import { ArrowRight, ArrowUpRight, Mail, Phone } from "lucide-react";
import { brand, mailtoAgency, phoneDigits, whatsappLink } from "@/lib/brand";
import "./contact-section.css";

const services = [
  "Website",
  "Business automation",
  "AI voice agent",
  "AI chatbot",
  "Custom software",
  "Not sure yet",
] as const;

const fields = [
  ["name", "Customer name"],
  ["business", "Business name"],
  ["email", "Email address"],
  ["phone", "Phone number"],
] as const;

type Field = (typeof fields)[number][0] | "description";
type BriefFields = Record<Field, string>;

function validPhone(value: string) {
  return /^[+\d\s().-]+$/.test(value) && /^\+[1-9]\d{7,14}$/.test(value.replace(/[\s().-]/g, ""));
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const input = document.createElement("textarea");
    input.value = text;
    input.style.position = "fixed";
    input.style.left = "-9999px";
    document.body.appendChild(input);
    input.select();
    try {
      return document.execCommand("copy");
    } finally {
      input.remove();
    }
  }
}

export function ContactSection({ anchorRef }: { anchorRef?: RefObject<HTMLElement | null> }) {
  const [values, setValues] = useState<BriefFields>({
    name: "", business: "", email: "", phone: "", description: "",
  });
  const [picks, setPicks] = useState<string[]>(["Website"]);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<number | null>(null);

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  const update = (field: Field, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };
  const toggle = (service: string) => {
    setPicks((current) => current.includes(service)
      ? current.filter((item) => item !== service)
      : [...current, service]);
  };
  const preview = [
    ...fields.map(([key, label]) => [label, values[key].trim()] as const),
    ["Selected services", picks.join(", ")] as const,
    ["Project description", values.description.trim()] as const,
  ];
  const brief = preview.map(([label, value]) => `${label}: ${value || "—"}`).join("\n");

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const action = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
    if (action === "email") {
      window.location.href = mailtoAgency("New project enquiry", brief).replace(/\+/g, "%20");
      return;
    }
    let copied = false;
    try {
      copied = await copyText(brief);
    } catch {
      copied = false;
    }
    setCopyStatus(copied ? "copied" : "error");
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopyStatus("idle"), 2200);
  };

  return (
    <section className="sec home-contact dark-section" id="contact" ref={anchorRef}>
      <div className="wrap home-contact-grid">
        <div className="home-contact-intro rv">
          <div className="home-contact-heading">
            <h2><span>Let’s build</span><span>something</span><span>that matters.</span></h2>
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
            <h3>What happens next?</h3>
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
          <h3>Build your project brief</h3>
          <fieldset className="home-brief-services">
            <legend>Services</legend>
            <div>
              {services.map((service) => (
                <button type="button" key={service} aria-pressed={picks.includes(service)}
                  onClick={() => toggle(service)}>{service}</button>
              ))}
            </div>
          </fieldset>
          <div className="home-brief-fields">
            <label>Your name
              <input name="name" autoComplete="name" required value={values.name}
                onChange={(event) => update("name", event.target.value)} />
            </label>
            <label>Business name
              <input name="business" autoComplete="organization" value={values.business}
                onChange={(event) => update("business", event.target.value)} />
            </label>
            <label>Email address
              <input name="email" type="email" autoComplete="email" required value={values.email}
                onChange={(event) => update("email", event.target.value)} />
            </label>
            <label>Phone number
              <input name="phone" type="tel" autoComplete="tel" required placeholder="+91 …" value={values.phone}
                onChange={(event) => {
                  const value = event.target.value;
                  event.target.setCustomValidity(value && !validPhone(value)
                    ? "Enter an international phone number with a country code, such as +91 8104096495."
                    : "");
                  update("phone", value);
                }} />
            </label>
            <label className="home-brief-description">Tell us about your project
              <textarea name="description" rows={3} required value={values.description}
                onChange={(event) => update("description", event.target.value)} />
            </label>
          </div>
          <div className="home-brief-preview">
            <h4>Your project brief</h4>
            <dl>
              {preview.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt><dd>{value || "—"}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="home-brief-actions">
            <button type="submit" name="action" value="copy" className="home-brief-primary">
              {copyStatus === "copied" ? "Copied!" : "Copy brief"} <ArrowRight aria-hidden="true" />
            </button>
            <button type="submit" name="action" value="email" className="home-contact-outline">
              Open in email app <ArrowUpRight aria-hidden="true" />
            </button>
          </div>
          <p className="home-brief-note" role="status">
            {copyStatus === "error" ? "Could not copy. Select the preview text to copy it." : "Your brief is not sent automatically."}
          </p>
        </form>
      </div>
    </section>
  );
}
