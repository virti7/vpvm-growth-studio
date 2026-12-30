import { brand } from "@/lib/brand";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef } from "react";
import { Insights } from "@/components/vpvm/Insights";
import { WorkShowcase } from "@/components/vpvm/WorkShowcase";
import { ShotWindow } from "@/components/vpvm/ShotWindow";
import { useReveal } from "@/hooks/use-reveal";
import { kindLabel, projects } from "@/lib/work";

export const Route = createFileRoute("/work/")({
  head: () => ({
    meta: [
      { title: `Work - ${brand.name}` },
      {
        name: "description",
        content:
          "Client websites, our own products and the AI features behind them. Case studies from VPVM.",
      },
      { property: "og:title", content: `Work - ${brand.name}` },
      {
        property: "og:description",
        content: "Websites, products and AI features built and shipped by VPVM.",
      },
    ],
  }),
  component: Work,
});

function Work() {
  const pageRef = useRef<HTMLDivElement>(null);
  useReveal(pageRef);

  return (
    <div className="vpvm-page" ref={pageRef}>
      <main>
        <WorkShowcase pageHero />

        <section className="sec work-index" id="projects">
          <div className="wrap">
            <div className="rv proj-intro">
              <span className="eyebrow">The work</span>
              <h2 className="vp-type-section h2">
                {projects.length} projects, <mark className="vp-type-marker">published in detail.</mark>
              </h2>
              <p className="sub">
                Each one has a full case study: the problem, what we built and what we could verify.
              </p>
            </div>

            <div className="proj-grid">
              {projects.map((p, n) => (
                <Link
                  key={p.slug}
                  to="/work/$slug"
                  params={{ slug: p.slug }}
                  className="pcard rv"
                  style={{ "--i": n, "--accent": p.accent } as React.CSSProperties}
                >
                  <div className="pcard-shot">
                    <ShotWindow src={p.cover.src} alt={p.cover.alt} />
                  </div>
                  <div className="pcard-body">
                    <span className={`k kind-${p.kind}`}>
                      {kindLabel[p.kind]} · {p.category}
                    </span>
                    <h3 className="vp-type-card">{p.name}</h3>
                    <p>{p.summary}</p>
                    <ul className="tags">
                      {p.tags.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                    <span className="case-link">
                      {p.kind === "demo" ? "View Demo" : "View case study"} <span className="ar">→</span>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <Insights />
      </main>
    </div>
  );
}
