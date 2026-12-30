import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import { AgentPreview, AutomationPreview, SoftwarePreview, WebsitePreview } from "./ServiceBentoArt";
import "./services-bento.css";

const services = [
  {
    title: "Website Development",
    description: "Digital experiences built to convert.",
    slug: "web-development",
    art: WebsitePreview,
    tone: "web",
  },
  {
    title: "AI Agents",
    description: "Intelligent chat and voice that work around the clock.",
    slug: "ai-chatbots",
    art: AgentPreview,
    tone: "agent",
  },
  {
    title: "Business Automation",
    description: "Connect your tools. Eliminate repetitive work.",
    slug: "business-automation",
    art: AutomationPreview,
    tone: "automation",
  },
  {
    title: "Custom Software",
    description: "Tools designed around how you operate.",
    slug: "custom-software",
    art: SoftwarePreview,
    tone: "software",
  },
] as const;

export function Services({ anchorRef }: { anchorRef?: RefObject<HTMLElement | null> }) {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cards = gridRef.current?.querySelectorAll<HTMLElement>(".bento-card");
    if (!cards) return;
    if (!("IntersectionObserver" in window)) {
      cards.forEach((card) => { card.dataset.active = "true"; });
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        (entry.target as HTMLElement).dataset.active = String(entry.isIntersecting);
      });
    }, { threshold: 0.1 });
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  return (
    <section className="sec bento-services" id="services" ref={anchorRef}>
      <div className="wrap">
        <div className="bento-heading rv">
          <h2 className="vp-type-section h2">Technology that works for <mark className="vp-type-marker">your business.</mark></h2>
          <div className="bento-intro">
            <p>From your first website to the systems that run your business.</p>
            <Link to="/services">Explore all services <ArrowUpRight aria-hidden="true" /></Link>
          </div>
        </div>
        <div className="bento-grid" ref={gridRef}>
          {services.map(({ title, description, slug, art: Art, tone }, index) => (
            <Link
              key={slug}
              to="/services"
              hash={slug}
              className={`bento-card bento-${tone} rv`}
              style={{ "--i": index } as CSSProperties}
            >
              <div className="bento-copy">
                <h3 className="vp-type-card">{title}</h3>
                <p>{description}</p>
              </div>
              <div className="bento-art" aria-hidden="true"><Art /></div>
              <ArrowUpRight className="bento-arrow" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
