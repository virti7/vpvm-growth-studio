import type { RefObject } from "react";
import { useSpotlight } from "@/hooks/use-scroll-effects";

const services = [
  {
    hot: false,
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="4" width="18" height="12" rx="2" />
        <path d="M8 20h8M12 16v4" />
      </svg>
    ),
    title: "Digital experiences",
    description:
      "Fast, mobile-first websites built to convert. Not just good looking, they bring in enquiries.",
    items: ["Custom websites", "Landing pages", "E-commerce", "Hosting and deployment"],
  },
  {
    hot: true,
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
        <path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />
      </svg>
    ),
    title: "AI and automation",
    description:
      "Chatbots, voice agents and workflows that answer, qualify and book around the clock.",
    items: [
      "Website chatbot",
      "WhatsApp bot",
      "AI voice agents",
      "Workflow automation",
      "Predictive models",
      "AI strategy",
    ],
  },
  {
    hot: false,
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 17l6-6 4 4 8-8" />
        <path d="M15 7h6v6" />
      </svg>
    ),
    title: "Digital growth",
    description:
      "Structure and tooling that help the right people find you, and help you see what is working.",
    items: ["SEO and performance", "Analytics", "Integrations", "Conversion fixes"],
  },
];

function ServiceCard({ service, index }: { service: (typeof services)[number]; index: number }) {
  const ref = useSpotlight<HTMLElement>();
  return (
    <article
      ref={ref}
      className={`svc rv${service.hot ? " hot" : ""}`}
      style={{ "--i": index } as React.CSSProperties}
    >
      <span className="ic">{service.icon}</span>
      <h3>{service.title}</h3>
      <p>{service.description}</p>
      <ul>
        {service.items.map((it) => (
          <li key={it}>{it}</li>
        ))}
      </ul>
    </article>
  );
}

export function Services({ anchorRef }: { anchorRef?: RefObject<HTMLElement | null> }) {
  return (
    <section className="sec" id="services" style={{ paddingTop: 0 }} ref={anchorRef}>
      <div className="wrap">
        <div className="rv">
          <span className="eyebrow">What we do</span>
          <h2 className="h2">
            Technology solutions for <em>modern businesses.</em>
          </h2>
        </div>
        <div className="svc-grid">
          {services.map((s, i) => (
            <ServiceCard service={s} index={i} key={s.title} />
          ))}
        </div>
      </div>
    </section>
  );
}
