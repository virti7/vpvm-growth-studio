import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUp } from "lucide-react";
import { usePrefersReducedMotion } from "@/hooks/use-viewport";
import { brand } from "@/lib/brand";
import { AgencyContactLinks } from "./AgencyContactLinks";
import { BrandLogo } from "./BrandLogo";
import { navLinks } from "./SiteNav";

const serviceLinks = [
  { label: "Website Development", href: "/services#web-development" },
  { label: "Business Automation", href: "/services#business-automation" },
  { label: "AI Voice Agents", href: "/services#ai-voice-agents" },
  { label: "AI Chatbots", href: "/services#ai-chatbots" },
  { label: "Custom Software Development", href: "/contact?service=custom-software#project-brief" },
  { label: "AI Solutions", href: "/services" },
];

export function FooterBand() {
  const reduced = usePrefersReducedMotion();
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <div className="foot-brand">
          <Link className="logo" to="/" aria-label={`${brand.name} home`}><BrandLogo /></Link>
          <p>We build websites, custom software, intelligent AI agents and business automations that help businesses grow.</p>
          <Link className="foot-start" to="/contact">Start a project <ArrowRight aria-hidden="true" /></Link>
        </div>
        <nav aria-label="Quick links">
          <h2>Quick Links</h2>
          <ul>{navLinks.map((link) => <li key={link.to}><Link to={link.to}>{link.label}</Link></li>)}</ul>
        </nav>
        <nav aria-label="Services">
          <h2>Services</h2>
          <ul>{serviceLinks.map((link) => <li key={link.label}><a href={link.href}>{link.label}</a></li>)}</ul>
        </nav>
        <div>
          <h2>Get in Touch</h2>
          <AgencyContactLinks />
        </div>
      </div>
      <div className="wrap">
        <div className="foot-base">
          <p>© {new Date().getFullYear()} {brand.name}. All rights reserved.</p>
          <div className="foot-base-links">
            <button type="button" className="foot-top" onClick={() => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })}>
              Back to top <ArrowUp aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
