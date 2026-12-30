import { brand } from "@/lib/brand";
import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { ArrowRight, CalendarDays, ClipboardCheck, Tag } from "lucide-react";
import { MagneticLink } from "@/components/vpvm/MagneticLink";
import { ProcessProjectUpdate } from "@/components/vpvm/ProcessProjectUpdate";
import { useRailProgress } from "@/hooks/use-scroll-effects";
import { useReveal } from "@/hooks/use-reveal";
import { usePrefersReducedMotion } from "@/hooks/use-viewport";
import "@/components/vpvm/process-cta.css";
import "@/components/vpvm/process-hero.css";

export const Route = createFileRoute("/process")({
  head: () => ({
    meta: [
      { title: `Process - ${brand.name}` },
      {
        name: "description",
        content:
          "A clear path from idea to impact: discover, design, develop, then launch and grow.",
      },
      { property: "og:title", content: `Process - ${brand.name}` },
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

function MobileStages() {
  const [active, setActive] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const stage = stages[active];
  return (
    <div className="mobile-process">
      <div className="mobile-process-tabs" aria-label="Process stages">
        {stages.map((item, index) => (
          <button type="button" key={item.num} aria-pressed={index === active} onClick={() => setActive(index)}>
            {item.num} {item.title}
          </button>
        ))}
      </div>
      <article className={`tl-stage tone-${active % 2 === 0 ? "lime" : "lavender"}`}
        onTouchStart={(event) => { touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchEnd={(event) => {
          const start = touch.current;
          touch.current = null;
          if (!start) return;
          const dx = event.changedTouches[0].clientX - start.x;
          const dy = event.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5)
            setActive(Math.max(0, Math.min(stages.length - 1, active + (dx < 0 ? 1 : -1))));
        }}>
        <div className="tl-top"><span className="tl-icon"><StageIcon name={stage.icon} /></span></div>
        <div className="tl-body">
          <span className="tl-dur">{stage.duration}</span>
          <h2 className="vp-type-card tl-title">{stage.title}</h2>
          <p className="tl-text">{stage.text}</p>
          <h3 className="vp-type-card tl-deliv-title">Deliverables</h3>
          <ul className="tl-deliv">{stage.deliverables.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
      </article>
    </div>
  );
}

function Process() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  useRailProgress(timelineRef, reduced);
  useReveal(ctaRef);

  return (
    <div className="vpvm-page process">
      <main>
        <section className="proc-hero proc-hero-showcase">
          <div className="wrap proc-hero-in">
            <div className="proc-hero-copy">
              <span className="eyebrow">How we work</span>
              <h1 className="vp-type-hero h1 proc-h1">
                <span>A clear path from</span> <mark className="vp-type-marker">idea to impact.</mark>
              </h1>
              <p className="lede">
                Four stages, no mystery. You always know what is happening this week, what is
                waiting on you, and what comes next.
              </p>
              <div className="proc-hero-actions">
                <a className="btn btn-p" href="#process-stages" onClick={(event) => {
                  event.preventDefault();
                  document.getElementById("process-stages")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
                }}>Explore our process <ArrowRight className="ar" aria-hidden="true" /></a>
                <MagneticLink to="/contact" variant="g">Start a project <ArrowRight className="ar" aria-hidden="true" /></MagneticLink>
              </div>
            </div>
            <ProcessProjectUpdate />
          </div>
        </section>

        <section className="sec proc-sec" id="process-stages" aria-label="The four stages">
          <div className="wrap">
            <MobileStages />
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
                    <h2 className="vp-type-card tl-title">{s.title}</h2>
                    <p className="tl-text">{s.text}</p>
                    <h3 className="vp-type-card tl-deliv-title">Deliverables</h3>
                    <ul className="tl-deliv">
                      {s.deliverables.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>

          </div>
        </section>

        <section className="proc-closing" aria-labelledby="process-cta-heading">
          <div className="wrap">
            <div className="proc-cta dark-section" ref={ctaRef}>
              <div>
                <span className="eyebrow">Ready when you are</span>
                <h2 className="vp-type-section h2" id="process-cta-heading">
                  <span>Step one is</span> a <mark className="vp-type-marker">conversation.</mark>
                </h2>
                <p className="sub">
                  Tell us what you are trying to build. We will come back with scope, timeline and a
                  fixed quote.
                </p>
                <div className="proc-actions">
                  <MagneticLink to="/contact" variant="l">
                    Start a project <ArrowRight className="ar" aria-hidden="true" />
                  </MagneticLink>
                  <MagneticLink to="/services" variant="o">
                    See our services <ArrowRight className="ar" aria-hidden="true" />
                  </MagneticLink>
                </div>
              </div>
              <div className="proc-receive">
                <h3 className="vp-type-card">What you’ll receive</h3>
                <ul>
                  {[
                    { title: "Project scope", text: "A clear plan for your requirements.", Icon: ClipboardCheck },
                    { title: "Timeline", text: "A realistic delivery schedule.", Icon: CalendarDays },
                    { title: "Fixed quote", text: "Transparent pricing before we start.", Icon: Tag },
                  ].map(({ title, text, Icon }, index) => (
                    <li className="proc-receive-row rv" key={title} style={{ "--i": index } as React.CSSProperties}>
                      <span className="proc-receive-icon"><Icon aria-hidden="true" /></span>
                      <div><h4>{title}</h4><p>{text}</p></div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
