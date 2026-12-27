import { brand } from "@/lib/brand";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef } from "react";
import { MagneticLink } from "@/components/vpvm/MagneticLink";
import { useReveal } from "@/hooks/use-reveal";
import { useSpotlight } from "@/hooks/use-scroll-effects";
import { services, type Service } from "@/lib/services";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: `Services — ${brand.name}` },
      {
        name: "description",
        content:
          "AI chatbots, voice agents, web development, predictive models, business automation and AI strategy.",
      },
      { property: "og:title", content: `Services — ${brand.name}` },
      {
        property: "og:description",
        content: "Seven ways we help businesses build, automate and grow.",
      },
    ],
  }),
  component: ServicesPage,
});

function Art({ kind }: { kind: Service["art"] }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (kind) {
    case "chat":
      return (
        <svg viewBox="0 0 120 90" {...common}>
          <rect x="10" y="12" width="62" height="34" rx="10" />
          <path d="M22 46v9l10-9" />
          <path d="M24 26h20M24 34h34" />
          <rect x="58" y="44" width="52" height="30" rx="9" />
          <path d="M64 56h30M64 64h18" />
          <circle cx="98" cy="22" r="7" />
          <path d="M95 22h6M98 19v6" />
        </svg>
      );
    case "voice":
      return (
        <svg viewBox="0 0 120 90" {...common}>
          <path d="M18 46c0-22 18-36 42-36s42 14 42 36" />
          <path d="M12 52v10a6 6 0 0 0 6 6h4V46h-4a6 6 0 0 0-6 6z" />
          <path d="M108 52v10a6 6 0 0 1-6 6h-4V46h4a6 6 0 0 1 6 6z" />
          <path d="M46 46v-8M54 46v-16M62 46v-10M70 46v-14" />
          <path d="M50 64c4 4 16 4 20 0" />
        </svg>
      );
    case "web":
      return (
        <svg viewBox="0 0 120 90" {...common}>
          <rect x="10" y="14" width="100" height="62" rx="8" />
          <path d="M10 30h100" />
          <circle cx="20" cy="22" r="2" />
          <circle cx="28" cy="22" r="2" />
          <circle cx="36" cy="22" r="2" />
          <path d="M22 42h30v22H22zM62 42h36M62 50h28M62 58h32" />
        </svg>
      );
    case "model":
      return (
        <svg viewBox="0 0 120 90" {...common}>
          <path d="M16 74h88M16 74V16" />
          <path d="M24 64l14-16 12 8 14-22 12 10 14-24" />
          <circle cx="38" cy="48" r="3" />
          <circle cx="50" cy="56" r="3" />
          <circle cx="64" cy="34" r="3" />
          <circle cx="76" cy="44" r="3" />
          <circle cx="90" cy="20" r="3" />
        </svg>
      );
    case "automation":
      return (
        <svg viewBox="0 0 120 90" {...common}>
          <circle cx="30" cy="45" r="14" />
          <circle cx="90" cy="45" r="14" />
          <path d="M56 45h8" />
          <path d="M64 40l5 5-5 5" />
          <path d="M30 39v-4h8M30 51v4h8" />
          <path d="M90 39v-4h-8M90 51v4h-8" />
          <path d="M30 45l4-4M82 45l-4-4" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 90" {...common}>
          <circle cx="60" cy="45" r="26" />
          <circle cx="60" cy="45" r="10" />
          <path d="M60 12v10M60 68v10M27 45h10M83 45h10M37 22l7 7M76 61l7 7M83 22l-7 7M44 61l-7 7" />
        </svg>
      );
  }
}

function ServiceCard({ service, index }: { service: Service; index: number }) {
  const ref = useSpotlight<HTMLElement>();
  return (
    <article
      ref={ref}
      id={service.slug}
      className={`sv6 rv tone-${service.tone}`}
      style={{ "--i": index } as React.CSSProperties}
    >
      <header className="sv6-top">
        <span className="sv6-num">{service.num}</span>
        <span className="sv6-art">
          <Art kind={service.art} />
        </span>
      </header>
      <h2 className="sv6-title">{service.title}</h2>
      <p className="sv6-outcome">{service.outcome}</p>
      <p className="sv6-desc">{service.description}</p>
      <ul className="sv6-deliv">
        {service.deliverables.map((d) => (
          <li key={d}>
            <i aria-hidden="true" />
            {d}
          </li>
        ))}
      </ul>
      <Link to="/contact" className="sv6-arrow" aria-label={`Start a project for ${service.title}`}>
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12h13M12 5l7 7-7 7" />
        </svg>
      </Link>
    </article>
  );
}

function ServicesPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  useReveal(pageRef);

  return (
    <div className="vpvm-page" ref={pageRef}>
      <main>
        <section className="svc-hero">
          <div className="blob s1" />
          <div className="blob s2" />
          <div className="wrap">
            <span className="eyebrow">What we do</span>
            <h1 className="h1 svc-h1">
              <span className="ln">
                <span>Seven things we do</span>
              </span>
              <span className="ln">
                <span>
                  <mark>really well.</mark>
                </span>
              </span>
            </h1>
            <p className="lede">
              Each service is a deliverable, not a pitch. Pick the one that matches where you are,
              or tell us the problem and we will point at the right one.
            </p>
          </div>
        </section>

        <section className="sec svc-section">
          <div className="wrap">
            <div className="sv6-grid">
              {services.map((s, i) => (
                <ServiceCard key={s.slug} service={s} index={i} />
              ))}
            </div>
          </div>
        </section>

        <section className="sec svc-cta-wrap">
          <div className="wrap">
            <div className="svc-cta rv">
              <div>
                <span className="eyebrow">Not sure where to start?</span>
                <h2 className="h2">
                  Tell us the problem. <em>We will name the service.</em>
                </h2>
              </div>
              <div className="svc-cta-actions">
                <MagneticLink to="/contact" variant="l">
                  Start a project <span className="ar">→</span>
                </MagneticLink>
                <MagneticLink to="/process" variant="o">
                  See how we work
                </MagneticLink>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
