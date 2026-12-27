import { brand } from "@/lib/brand";
import { createFileRoute } from "@tanstack/react-router";
import { useRef } from "react";
import { MagneticLink } from "@/components/vpvm/MagneticLink";
import { useRailProgress } from "@/hooks/use-scroll-effects";
import { usePrefersReducedMotion } from "@/hooks/use-viewport";

export const Route = createFileRoute("/process")({
  head: () => ({
    meta: [
      { title: `Process — ${brand.name}` },
      {
        name: "description",
        content:
          "A clear path from idea to impact: discover, design, develop, then launch and grow.",
      },
      { property: "og:title", content: `Process — ${brand.name}` },
      {
        property: "og:description",
        content: "A clear path from idea to impact.",
      },
    ],
  }),
  component: Process,
});

type IconName = "discover" | "design" | "develop" | "grow";

const stages: {
  num: string;
  title: string;
  icon: IconName;
  duration: string;
  text: string;
  deliverables: string[];
}[] = [
  {
    num: "01",
    title: "Discover",
    icon: "discover",
    duration: "1–2 weeks",
    text: "We start with the business, not the brief. What are you trying to win, who needs convincing, and what is currently in the way?",
    deliverables: [
      "Discovery call and written brief",
      "Audience and competitor review",
      "Scope, timeline and fixed quote",
    ],
  },
  {
    num: "02",
    title: "Design",
    icon: "design",
    duration: "2–4 weeks",
    text: "Structure first, then surface. We map the journey, agree the content, and design a direction you can react to before anything is built.",
    deliverables: [
      "Sitemap and user journey",
      "Wireframes for key screens",
      "Visual direction and UI concepts",
    ],
  },
  {
    num: "03",
    title: "Develop",
    icon: "develop",
    duration: "4–8 weeks",
    text: "Build in the open. You get a live staging link from the first week, and integrations — booking, CRM, payments, AI — are connected and tested as they land.",
    deliverables: [
      "Responsive, accessible build",
      "CMS and backend integrations",
      "QA on devices, browsers, forms",
    ],
  },
  {
    num: "04",
    title: "Launch & Grow",
    icon: "grow",
    duration: "Ongoing",
    text: "Going live is the start. We ship, watch, and tune — analytics, search visibility and the automations that keep enquiries moving after the handover.",
    deliverables: [
      "Deployment and go-live checklist",
      "Analytics and search set-up",
      "Post-launch support window",
    ],
  },
];

function StageIcon({ name }: { name: IconName }) {
  const common = {
    viewBox: "0 0 48 48",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (name) {
    case "discover":
      return (
        <svg {...common}>
          <circle cx="21" cy="21" r="11" />
          <path d="M29.5 29.5 38 38" />
          <path d="M17 21h8M21 17v8" />
        </svg>
      );
    case "design":
      return (
        <svg {...common}>
          <rect x="8" y="10" width="32" height="28" rx="3" />
          <path d="M8 18h32M16 10v-4M32 10v-4" />
          <path d="m18 30 6-6 4 4 5-5" />
        </svg>
      );
    case "develop":
      return (
        <svg {...common}>
          <path d="m17 16-9 8 9 8M31 16l9 8-9 8" />
          <path d="m27 12-6 24" />
        </svg>
      );
    case "grow":
      return (
        <svg {...common}>
          <path d="M10 38V26M20 38V18M30 38V22M40 38V10" />
          <path d="M9 14 20 6l9 6 10-6" />
          <path d="M34 6h5v5" />
        </svg>
      );
  }
}

function Process() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  useRailProgress(timelineRef, reduced);

  return (
    <div className="vpvm-page process">
      <main>
        <section className="proc-hero">
          <div className="blob p1" />
          <div className="blob p2" />
          <div className="wrap proc-hero-in">
            <div>
              <span className="eyebrow">How we work</span>
              <h1 className="h1 proc-h1">
                A clear path from <mark>idea to impact.</mark>
              </h1>
            </div>
            <div className="proc-hero-side">
              <p className="lede">
                Four stages, no mystery. You always know what is happening this week, what is
                waiting on you, and what comes next.
              </p>
              <ol className="proc-index" aria-label="Stages at a glance">
                {stages.map((s, i) => (
                  <li key={s.num} className={`tone-${i % 2 === 0 ? "lime" : "lavender"}`}>
                    <a href={`#stage-${s.num}`}>
                      <span className="pi-dot" aria-hidden="true" />
                      <span className="pi-num">{s.num}</span>
                      {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="sec proc-sec" aria-label="The four stages">
          <div className="wrap">
            <div className="timeline" ref={timelineRef}>
              <div className="tl-rail" aria-hidden="true">
                <i />
              </div>
              {stages.map((s, i) => (
                <article
                  key={s.num}
                  id={`stage-${s.num}`}
                  className={`tl-stage tone-${i % 2 === 0 ? "lime" : "lavender"}`}
                  style={{ "--i": i } as React.CSSProperties}
                >
                  <div className="tl-top">
                    <span className="tl-icon">
                      <StageIcon name={s.icon} />
                    </span>
                    <span className="tl-node">
                      <span className="tl-num">{s.num}</span>
                    </span>
                  </div>
                  <div className="tl-body">
                    <div className="tl-meta">
                      <span className="tl-dur">{s.duration}</span>
                    </div>
                    <h2 className="tl-title">{s.title}</h2>
                    <p className="tl-text">{s.text}</p>
                    <h3 className="tl-deliv-title">Deliverables</h3>
                    <ul className="tl-deliv">
                      {s.deliverables.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>

            <div className="proc-cta">
              <div>
                <span className="eyebrow">Ready when you are</span>
                <h2 className="h2">
                  Step one is a <em>conversation.</em>
                </h2>
                <p className="sub">
                  Tell us what you are trying to build. We will come back with scope, timeline and a
                  fixed quote.
                </p>
              </div>
              <div className="proc-actions">
                <MagneticLink to="/contact" variant="k">
                  Start a project
                </MagneticLink>
                <MagneticLink to="/services" variant="g">
                  See our services <span className="ar">→</span>
                </MagneticLink>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
