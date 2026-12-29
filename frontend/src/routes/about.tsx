import { brand } from "@/lib/brand";
import { createFileRoute } from "@tanstack/react-router";
import { useRef } from "react";
import { MagneticLink } from "@/components/vpvm/MagneticLink";
import { FounderCard } from "@/components/vpvm/FounderCard";
import { FOUNDING_YEAR, founders } from "@/lib/site";
import { useReveal } from "@/hooks/use-reveal";
import { usePrefersReducedMotion } from "@/hooks/use-viewport";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: `About — ${brand.name}` },
      {
        name: "description",
        content:
          "VPVM is a founder-led digital growth studio building websites, AI agents and automations.",
      },
      { property: "og:title", content: `About — ${brand.name}` },
      {
        property: "og:description",
        content: "Small team. Big ideas. Serious execution.",
      },
    ],
  }),
  component: About,
});

/** Both founders hold the same title. */
const FOUNDER_LABEL = "Founder";

const why = [
  {
    n: "01",
    title: "End-to-End Delivery",
    text: "Strategy, design, build and launch handled by one team. No handoffs to an unseen agency, no gaps between the plan and what ships.",
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 12.5l2.6 2.6L16.5 9" />
      </>
    ),
  },
  {
    n: "02",
    title: "Tech + Automation",
    text: "Modern web foundations wired to AI agents and automations, so enquiries are answered and leads keep moving after the site goes live.",
    icon: (
      <>
        <rect x="7" y="7" width="10" height="10" rx="2.5" />
        <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
      </>
    ),
  },
  {
    n: "03",
    title: "Founder-Led",
    text: "The people who scope your project are the people who build it. One point of contact from the first call to launch and beyond.",
    icon: (
      <>
        <circle cx="12" cy="8" r="3.4" />
        <path d="M5.5 19.5c.9-3.2 3.4-5 6.5-5s5.6 1.8 6.5 5" />
      </>
    ),
  },
  {
    n: "04",
    title: "Growth Focused",
    text: "Every decision is measured against a business outcome: more enquiries, more bookings, less time spent on manual follow-up.",
    icon: (
      <>
        <path d="M4 17l5-5 3.5 3.5L20 8" />
        <path d="M15 8h5v5" />
      </>
    ),
  },
];

function About() {
  const pageRef = useRef<HTMLDivElement>(null);
  useReveal(pageRef);
  const reduced = usePrefersReducedMotion();

  return (
    <div className="vpvm-page about" ref={pageRef}>
      <main>
        <section className="about-hero" id="founders">
          <div className="blob a1" />
          <div className="blob a2" />
          <div className="wrap about-hero-grid">
            <div className="about-hero-copy">
              <span className="eyebrow">About {brand.name}</span>
              <h1 className="h1 about-h1">
                <span className="ln">
                  <span>Small team.</span>
                </span>
                <span className="ln">
                  <span>Big ideas.</span>
                </span>
                <span className="ln">
                  <span>
                    <mark>Serious execution.</mark>
                  </span>
                </span>
              </h1>
              <p className="lede">
                {brand.name} is a founder-led digital growth studio. We design and build websites, AI agents
                and automations for businesses that would rather have the work done properly than
                quickly.
              </p>
            </div>

            <div className="about-hero-founders">
              <div className="fp-deco" aria-hidden="true">
                <span className="fp-disc fp-disc-lime" />
                <span className="fp-disc fp-disc-violet" />
                <span className="fp-ring" />
              </div>
              <div className="fp-row">
                {founders.map((f, i) => (
                  <FounderCard key={f.name} founder={f} index={i} label={FOUNDER_LABEL} />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* OUR STORY */}
        <section className="sec story" id="story">
          <div className="wrap story-grid">
            <div className="story-media-wrap rv">
              <div className={`story-media${reduced ? " still" : ""}`} aria-hidden="true">
                <span className="sm-shape sm-lime" />
                <span className="sm-shape sm-lav" />
                <div className="sm-screen">
                  <span className="sm-bar" />
                  <span className="sm-line" />
                  <span className="sm-block" />
                  <span className="sm-block sm-block-2" />
                  <span className="sm-cursor" />
                </div>
                <div className="sm-desk" />
              </div>
              <p className="story-caption">Design · Build · Automate</p>
            </div>
            <div className="story-copy">
              <div className="rv">
                <span className="eyebrow">Our story</span>
                <h2 className="h2">
                  How <span className="violet">{brand.name}</span> started.
                </h2>
                <p className="lede">
                  {brand.name} began as a two-person practice: one designing, one building, both talking to
                  the client. That has not changed.
                </p>
              </div>

              {FOUNDING_YEAR && (
                <p className="rv story-year">
                  Founded in <strong>{FOUNDING_YEAR}</strong>.
                </p>
              )}

              <article className="rv story-block">
                <h3>Our background</h3>
                <p>
                  We came to this through building products rather than pitching them. The studio
                  exists because businesses kept asking for the website, the booking flow and the
                  follow-up automation as one job, and finding them in three places was harder than
                  it should be.
                </p>
              </article>
              <article className="rv story-block">
                <h3>Our vision</h3>
                <p>
                  A small studio that a business can actually talk to. The same two people decide
                  what gets built and then build it, so the plan survives contact with the work.
                </p>
              </article>
              <article className="rv story-block">
                <h3>Our mission</h3>
                <p>
                  Give growing businesses the kind of digital foundation usually reserved for
                  companies with an in-house team: a site that performs, AI that answers, and
                  systems that keep the leads moving.
                </p>
              </article>
            </div>
          </div>
        </section>
        {/* WHY VPVM */}
        <section className="sec why" id="why-vpvm">
          <div className="wrap">
            <div className="why-card">
              <div className="why-head rv">
                <span className="eyebrow">Why {brand.name}</span>
                <h2 className="h2">Why businesses work with us.</h2>
                <p className="sub">
                  Four things that stay true on every project, whatever the scope.
                </p>
              </div>
              <div className="why-grid">
                {why.map((w, i) => (
                  <article
                    key={w.n}
                    className="why-tile rv"
                    style={{ "--i": i } as React.CSSProperties}
                  >
                    <div className="why-tile-top">
                      <span className="why-icon" aria-hidden="true">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          {w.icon}
                        </svg>
                      </span>
                      <span className="why-n">{w.n}</span>
                    </div>
                    <h3>{w.title}</h3>
                    <p>{w.text}</p>
                  </article>
                ))}
              </div>
              <p className="why-foot-note rv">
                No invented statistics, no borrowed testimonials. The case studies show the work
                itself.
              </p>
            </div>
          </div>
        </section>

        {/* CLOSING CTA */}
        <section className="about-cta dark-section rv">
          <div className="wrap about-cta-in">
            <span className="eyebrow eyebrow-o">Start a project</span>
            <h2 className="h2">Let's build something together.</h2>
            <p className="sub">
              Tell us the problem. You will hear back from a founder, not a sales team.
            </p>
            <MagneticLink to="/contact" variant="l">
              Start a Project <span className="ar">→</span>
            </MagneticLink>
          </div>
        </section>
      </main>
    </div>
  );
}
