import { brand, phoneDigits, whatsappLink } from "@/lib/brand";
import { Clock3, Laptop, Mail, Phone } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import {
  BRIEF_FORM_ID,
  focusProjectBrief,
  ProjectBriefForm,
} from "@/components/vpvm/ProjectBriefForm";
import { useReveal } from "@/hooks/use-reveal";
import "@/components/vpvm/contact-page.css";

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): { service?: string; offer?: string } => ({
    service: typeof search.service === "string" ? search.service : undefined,
    offer: typeof search.offer === "string" ? search.offer : undefined,
  }),
  head: () => ({
    meta: [
      { title: `Contact - ${brand.name}` },
      { name: "description", content: "Tell us about your project. We reply within 48 hours." },
      { property: "og:title", content: `Contact - ${brand.name}` },
      {
        property: "og:description",
        content: "Start a conversation about your website or AI automation project.",
      },
    ],
  }),
  component: Contact,
});

function Contact() {
  const pageRef = useRef<HTMLDivElement>(null);
  useReveal(pageRef);

  useEffect(() => {
    if (window.location.hash !== `#${BRIEF_FORM_ID}`) return;
    const id = window.setTimeout(focusProjectBrief, 150);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div className="vpvm-page contact-page" ref={pageRef}>
      <main>
        <section className="contact-page-sec contact-page-redesign">
          <div className="wrap contact-page-grid">
            <div className="contact-page-intro">
              <span className="contact-page-tag">Contact</span>
              <h1 className="vp-type-hero h1 contact-h1">
                <span>Tell us what</span><span>you are</span><span><mark className="vp-type-marker">building.</mark></span>
              </h1>
              <p className="lede">
                Tell us about your idea. We'll get back to you within 48 hours on business days with the next steps.
              </p>
              <ul className="contact-page-links">
                <li><Mail aria-hidden="true" /><div><a href={`mailto:${brand.email}`}>Email us</a><small><a href={`mailto:${brand.email}`}>{brand.email}</a></small></div></li>
                <li><Phone aria-hidden="true" /><div><strong>Call us</strong><small className="contact-page-phones">
                  {brand.phones.map((phone, index) => <span key={phone.display}>{index > 0 && " / "}<a href={`tel:+${phoneDigits(phone)}`}>{phone.display}</a></span>)}
                </small></div></li>
                <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.4-4.7a8.5 8.5 0 1 1 16.1-4.1Z" /><path d="M8.3 7.7c.4-.4 1-.3 1.2.2l1 2-1 1.1a7 7 0 0 0 3.7 3.3l1-1.1 2.1 1c.5.3.5.9.1 1.3-.7.8-1.8 1-2.8.6-3.4-1.2-5.8-3.5-6.3-6.3-.2-.8.3-1.6 1-2.1Z" /></svg><div><a href={whatsappLink()} target="_blank" rel="noreferrer">Chat on WhatsApp</a></div></li>
              </ul>
              <div className="contact-page-info">
                <div><Clock3 aria-hidden="true" /><p><strong>Reply within 48 hours</strong><small>On business days</small></p></div>
                <div><Laptop aria-hidden="true" /><p><strong>Remote-first</strong><small>Working with businesses in India and abroad</small></p></div>
              </div>
            </div>

            <div className="contact-page-side">
              <ProjectBriefForm />

            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
