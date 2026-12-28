import { ArrowRight, BarChart3, Check, Layers3, MousePointer2, MoveUpRight, Sparkles } from "lucide-react";
import "./hero-website-preview.css";

const services = [
  { icon: Layers3, title: "Strategy", detail: "A clear path forward." },
  { icon: Sparkles, title: "Solutions", detail: "Built around your needs." },
  { icon: BarChart3, title: "Growth", detail: "Measurable progress." },
];

const fields = [
  { label: "Your name", value: "Alex Morgan" },
  { label: "Email address", value: "alex@example.com" },
  { label: "Your message", value: "I'd like to discuss a project." },
];

function MiniNavigation() {
  return (
    <div className="eco-mini-nav">
      <span className="eco-mini-brand"><span><Layers3 /></span> Vellora Works</span>
      <span className="eco-mini-nav-links">Services <span>About</span></span>
      <span className="eco-mini-nav-cta">Enquire</span>
    </div>
  );
}

function MiniWebsite() {
  return (
    <div className="eco-mini-scroll">
      <section className="eco-mini-section eco-mini-home">
        <MiniNavigation />
        <div className="eco-mini-hero">
          <div className="eco-mini-hero-copy">
            <span className="eco-mini-eyebrow">BUSINESS PARTNERS</span>
            <strong>Ideas that move business forward.</strong>
            <span className="eco-mini-intro">Practical solutions for your next stage of growth.</span>
            <span className="eco-mini-cta">Explore services <ArrowRight /></span>
          </div>
          <img src="/hero-business-studio.webp" alt="" draggable="false" />
        </div>
      </section>
      <section className="eco-mini-section eco-mini-services">
        <span className="eco-mini-eyebrow">WHAT WE DO</span>
        <strong>Our services</strong>
        <div className="eco-mini-service-grid">
          {services.map(({ icon: Icon, title, detail }) => (
            <div key={title}><Icon /><b>{title}</b><span>{detail}</span></div>
          ))}
        </div>
      </section>
      <section className="eco-mini-section eco-mini-about">
        <div>
          <span className="eco-mini-eyebrow">ABOUT US</span>
          <strong>Built for better business.</strong>
          <span>We bring clarity, creativity and practical expertise to every partnership.</span>
        </div>
        <img src="/hero-business-studio.webp" alt="" draggable="false" />
      </section>
      <section className="eco-mini-section eco-mini-form">
        <span className="eco-mini-eyebrow">GET IN TOUCH</span>
        <strong>Start an enquiry</strong>
        <div className="eco-mini-fields">
          {fields.map(({ label, value }) => (
            <div className="eco-mini-field" key={label} data-filled="false">
              <span className="eco-mini-placeholder">{label}</span>
              <span className="eco-mini-value">{value}</span>
            </div>
          ))}
        </div>
        <span className="eco-mini-cta eco-mini-submit" data-sent="false">
          <span className="eco-submit-ready">Send enquiry <MoveUpRight /></span>
          <span className="eco-submit-sent">Enquiry sent <Check /></span>
          <MousePointer2 className="eco-mini-cursor" />
        </span>
      </section>
    </div>
  );
}

export function WebsiteCard() {
  return (
    <div className="eco-window eco-website" data-eco="website" aria-hidden="true">
      <div className="eco-browser-bar">
        <span className="eco-browser-dots"><i /><i /><i /></span>
        <span className="eco-address">yourbusiness.com</span>
      </div>
      <div className="eco-web-screen">
        <MiniWebsite />
      </div>
    </div>
  );
}
