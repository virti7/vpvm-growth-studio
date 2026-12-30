import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Check, ChevronDown, CircleMinus, Code2, GitBranch, PhoneCall, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { brand, whatsappLink } from "@/lib/brand";
import { pricingOffers, type PricingOfferId } from "@/lib/pricing";
import { useReveal } from "@/hooks/use-reveal";
import { useSpotlight } from "@/hooks/use-scroll-effects";
import { MobileCarousel, MobileDisclosure } from "@/components/vpvm/MobileInteractions";
import "@/components/vpvm/pricing-page.css";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing - " + brand.name },
      { name: "description", content: "Explore VPVM Agency website packages, AI voice agents, SEO, business automation and custom software pricing." },
      { property: "og:title", content: "Pricing - " + brand.name },
      { property: "og:description", content: "Compare website packages and explore transparent pricing for AI and business solutions." },
    ],
  }),
  component: Pricing,
});

const packages = [
  {
    id: "essential" as const,
    description: "For small businesses getting online.",
    features: ["Professional website design", "Up to 5 pages", "Mobile-responsive layout", "Contact enquiry form", "Basic performance optimisation"],
    excluded: ["LLM-powered AI chatbot", "WhatsApp Enquiry Integration", "Advanced 3D animations"],
  },
  {
    id: "growth" as const,
    description: "For businesses ready to scale.",
    features: ["Fully customised website", "Unlimited pages within the agreed project scope", "Mobile-responsive layout", "LLM-powered AI chatbot", "WhatsApp Enquiry Integration", "Advanced enquiry forms", "Custom UI design and animations", "Performance optimisation"],
    excluded: [],
  },
  {
    id: "signature" as const,
    description: "For brands that want to stand out.",
    features: ["Everything included in the Growth package", "Fully custom premium website", "Interactive 3D elements", "Advanced scroll-based animations", "Immersive user experience", "Custom micro-interactions", "Premium visual design", "Advanced performance optimisation"],
    excluded: [],
  },
];

const services = [
  { id: "voice" as const, icon: PhoneCall, features: ["AI-powered calling assistant", "Inbound call answering", "Lead qualification", "Appointment booking", "Multilingual conversations", "English, Hindi and Hinglish support", "Custom conversation flows", "Call summaries"], note: "AI API usage, telephony charges and phone number costs are billed separately.", action: "Enquire now" },
  { id: "seo" as const, icon: Search, features: ["Keyword research", "Technical SEO", "On-page optimisation", "Search visibility improvements", "Website performance review", "Analytics and search tracking"], note: "Dedicated SEO is a separate paid service.", action: "Enquire now" },
  { id: "automation" as const, icon: GitBranch, features: ["CRM integrations", "WhatsApp automation", "Automated lead notifications", "Email workflows", "Business process automation", "Third-party software integrations"], note: "", action: "Get a quote" },
  { id: "software" as const, icon: Code2, features: ["Tailored business applications", "Custom dashboards", "Internal management systems", "Database and API integrations", "AI and machine learning solutions", "Personalised software development"], note: "", action: "Discuss your project" },
];

const comparison = [
  ["Price", "₹4,999", "₹8,999", "₹14,999"],
  ["Website pages", "Up to 5", "Unlimited*", "Unlimited*"],
  ["Mobile responsiveness", "Yes", "Yes", "Yes"],
  ["Custom website design", "Standard", "Advanced", "Premium"],
  ["Contact enquiry form", "Yes", "Yes", "Yes"],
  ["LLM-powered chatbot", "No", "Yes", "Yes"],
  ["WhatsApp Enquiry Integration", "No", "Yes", "Yes"],
  ["Custom animations", "Basic", "Advanced", "Premium"],
  ["Interactive 3D elements", "No", "No", "Yes"],
  ["Dedicated SEO services", "Add-on", "Add-on", "Add-on"],
];

const pricingNotes = [
  "Domain and hosting costs are separate.",
  "Third-party APIs and AI usage charges are separate.",
  "Voice calling and phone number charges are separate.",
  "Dedicated SEO services are quoted separately.",
  "Maintenance and ongoing support can be quoted according to requirements.",
  "Final scope and deliverables will be confirmed before work begins.",
];

const faqs = [
  ["Are website development charges one-time?", "The package prices cover the agreed website project scope. Payment terms and any ongoing costs are confirmed in your quotation."],
  ["Are domain and hosting included?", "Domain and hosting costs are separate. We can discuss the requirements when defining your project scope."],
  ["What does unlimited pages mean?", "Growth and Signature have no fixed page count in the package. The pages and deliverables are agreed in the project scope before work begins."],
  ["Are AI chatbot API charges included?", "Third-party API and AI usage charges are separate from the website package price."],
  ["How much does the AI Voice Calling Agent cost?", "It starts at ₹3,999. AI API usage, telephony charges and phone number costs are billed separately."],
  ["Is SEO included in the website packages?", "Dedicated SEO is a separate paid service starting at ₹8,000. It can be included in your quotation as an add-on."],
  ["Can I upgrade my website package later?", "You can discuss an upgrade with us. We will confirm the additional scope and quotation before work begins."],
  ["Can you build custom software for my business?", "Yes. We scope custom applications, dashboards, integrations and AI solutions around your requirements and provide a custom quotation."],
  ["Do you provide ongoing maintenance?", "Maintenance and ongoing support can be quoted according to your requirements."],
];

function OfferLink({ id, children, variant = "purple" }: {
  id: PricingOfferId;
  children: React.ReactNode;
  variant?: "purple" | "outline" | "lime";
}) {
  return (
    <Link to="/contact" search={{ offer: id }} hash="project-brief" className={"pricing-action pricing-action-" + variant}>
      {children} <ArrowRight aria-hidden="true" />
    </Link>
  );
}

function PackageCard({ item, index }: { item: (typeof packages)[number]; index: number }) {
  const ref = useSpotlight<HTMLElement>();
  const offer = pricingOffers[item.id];
  return (
    <article ref={ref} className={"pricing-card rv" + (item.id === "growth" ? " pricing-recommended" : "")} style={{ "--i": index } as React.CSSProperties}>
      <div className="pricing-card-top">
        <h3 className="vp-type-card">{offer.name}</h3>
        {item.id === "growth" && <span className="pricing-badge">Recommended</span>}
      </div>
      <p className="pricing-price">{offer.price}</p>
      <p className="pricing-card-description">{item.description}</p>
      <ul className="pricing-features">
        {item.features.map((feature) => <li key={feature}><Check aria-hidden="true" />{feature}</li>)}
        {item.excluded.map((feature) => <li key={feature} className="pricing-excluded"><CircleMinus aria-hidden="true" /><span>{feature}<span className="pricing-sr"> — not included</span></span></li>)}
      </ul>
      <OfferLink id={item.id} variant={item.id === "essential" ? "outline" : item.id === "signature" ? "lime" : "purple"}>Get started</OfferLink>
    </article>
  );
}

function ServiceArt({ id }: { id: (typeof services)[number]["id"] }) {
  const waveHeights = [12, 24, 17, 36, 23, 42, 29, 18, 39, 25, 43, 31, 19, 38, 26, 40, 21, 34, 15, 32, 20, 29, 16, 12];
  if (id === "voice") return (
    <div className="pricing-art pricing-wave" aria-hidden="true">
      {waveHeights.map((height, i) => <i key={i} style={{ "--i": i, "--h": height + "px" } as React.CSSProperties} />)}
    </div>
  );
  if (id === "seo") return (
    <div className="pricing-art" aria-hidden="true">
      <svg viewBox="0 0 160 62"><path className="pricing-art-grid" d="M4 14H156M4 32H156M4 50H156" /><path className="pricing-chart-line" d="M5 51L32 43L53 46L78 29L100 33L126 15L154 6" /></svg>
    </div>
  );
  if (id === "automation") return (
    <div className="pricing-art pricing-flow" aria-hidden="true"><span><Check /></span><i /><span><GitBranch /></span><i /><span><Check /></span></div>
  );
  return (
    <div className="pricing-art pricing-dashboard" aria-hidden="true">
      <div><i /><i /><i /></div><svg viewBox="0 0 130 34"><path className="pricing-chart-line" d="M2 28L22 21L39 24L57 13L76 18L98 8L126 4" /></svg>
    </div>
  );
}

function ServiceCard({ item, index }: { item: (typeof services)[number]; index: number }) {
  const ref = useSpotlight<HTMLElement>();
  const offer = pricingOffers[item.id];
  const Icon = item.icon;
  return (
    <article ref={ref} className="pricing-card pricing-service rv" style={{ "--i": index } as React.CSSProperties}>
      <div className="pricing-service-head"><span className="pricing-service-icon"><Icon aria-hidden="true" /></span><ServiceArt id={item.id} /></div>
      <h3 className="vp-type-card">{offer.name}</h3>
      <p className="pricing-service-price">{offer.price}</p>
      <MobileDisclosure label={offer.name}>
        <ul className="pricing-features">{item.features.map((feature) => <li key={feature}><Check aria-hidden="true" />{feature}</li>)}</ul>
        {item.note && <p className="pricing-service-note">{item.note}</p>}
      </MobileDisclosure>
      <OfferLink id={item.id} variant="outline">{item.action}</OfferLink>
    </article>
  );
}

function Pricing() {
  const pageRef = useRef<HTMLElement>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  useReveal(pageRef);
  useEffect(() => {
    const art = pageRef.current?.querySelectorAll<HTMLElement>(".pricing-art");
    if (!art || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        (entry.target as HTMLElement).dataset.visible = String(entry.isIntersecting);
      }
    });
    art.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
  return (
    <main ref={pageRef} className="pricing-page">
      <section className="wrap pricing-hero">
        <span className="pricing-eyebrow">Pricing</span>
        <h1 className="vp-type-hero">Big ideas.<br /><mark className="vp-type-marker">Clear pricing.</mark></h1>
        <p>From your first website to advanced AI-powered business solutions. Choose what fits your goals, and we'll build it around your business.</p>
      </section>
      <section className="wrap pricing-packages" aria-labelledby="website-packages">
        <div className="pricing-section-label"><h2 className="vp-type-card" id="website-packages">Website development</h2><span>Choose your package</span></div>
        <MobileCarousel className="pricing-package-grid" label="Website packages">{packages.map((item, index) => <PackageCard key={item.id} item={item} index={index} />)}</MobileCarousel>
      </section>
      <section className="wrap pricing-section">
        <h2 className="vp-type-section pricing-heading">More than <mark className="vp-type-marker">just websites.</mark></h2>
        <div className="pricing-service-grid">{services.map((item, index) => <ServiceCard key={item.id} item={item} index={index} />)}</div>
      </section>
      <section className="wrap pricing-section">
        <h2 className="vp-type-section pricing-heading">Find the <mark className="vp-type-marker">right fit.</mark></h2>
        <div className="pricing-table-scroll" tabIndex={0} role="region" aria-label="Website package comparison">
          <table className="pricing-table">
            <thead><tr>{["Feature", "Essential", "Growth", "Signature"].map((name) => <th key={name} scope="col">{name}</th>)}</tr></thead>
            <tbody>{comparison.map(([feature, ...values]) => <tr key={feature}>
              <th scope="row">{feature}</th>
              {values.map((value, index) => <td key={index}>{value === "Yes" ? <><Check aria-hidden="true" /><span className="pricing-sr">Yes</span></> : value === "No" ? <><X aria-hidden="true" /><span className="pricing-sr">No</span></> : value}</td>)}
            </tr>)}</tbody>
          </table>
        </div>
        <p className="pricing-footnote">*Unlimited pages are subject to the agreed project scope.</p>
      </section>
      <section className="wrap pricing-section">
        <div className="pricing-transparency">
          <h2 className="vp-type-section"><mark className="vp-type-marker">Transparent pricing</mark></h2>
          <ul>{pricingNotes.map((note) => <li key={note}><Check aria-hidden="true" />{note}</li>)}</ul>
        </div>
      </section>
      <section className="wrap pricing-section">
        <h2 className="vp-type-section pricing-heading">Frequently <mark className="vp-type-marker">asked questions.</mark></h2>
        <div className="pricing-faq">{faqs.map(([question, answer], index) => (
          <div className="pricing-faq-item" key={question}>
            <h3 className="vp-type-card"><button type="button" aria-expanded={openFaq === index} aria-controls={"pricing-answer-" + index}
              onClick={() => setOpenFaq(openFaq === index ? null : index)}>
              {question}<ChevronDown aria-hidden="true" />
            </button></h3>
            <div id={"pricing-answer-" + index} className={"pricing-answer" + (openFaq === index ? " is-open" : "")} inert={openFaq !== index}>
              <div><p>{answer}</p></div>
            </div>
          </div>
        ))}</div>
      </section>
      <section className="pricing-final dark-section">
        <div className="wrap pricing-final-inner">
          <div>
            <h2 className="vp-type-section">Need something built just for you?</h2>
            <p>Tell us what your business needs. We'll recommend the right solution, define the scope and provide a clear quotation.</p>
          </div>
          <div className="pricing-final-actions">
            <Link to="/contact" className="pricing-action pricing-action-lime">Start a project <ArrowRight aria-hidden="true" /></Link>
            <a href={whatsappLink()} target="_blank" rel="noreferrer" className="pricing-action pricing-action-light">Chat on WhatsApp <ArrowUpRight aria-hidden="true" /></a>
          </div>
        </div>
      </section>
    </main>
  );
}
