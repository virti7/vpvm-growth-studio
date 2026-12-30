import { brand } from "@/lib/brand";
import { metadataText } from "@/lib/metadata";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useRef } from "react";
import { MagneticLink } from "@/components/vpvm/MagneticLink";
import { useReveal } from "@/hooks/use-reveal";
import { getInsight } from "@/lib/insights";

export const Route = createFileRoute("/work/insights/$slug")({
  loader: ({ params }) => {
    const insight = getInsight(params.slug);
    if (!insight) throw notFound();
    return { insight };
  },
  head: ({ loaderData }) => {
    const i = loaderData?.insight;
    if (!i) return {};
    return {
      meta: [
        { title: metadataText(`${i.title} - Insights - ${brand.name}`) },
        { name: "description", content: metadataText(i.excerpt) },
        { property: "og:title", content: metadataText(i.title) },
        { property: "og:description", content: metadataText(i.excerpt) },
      ],
    };
  },
  component: Article,
  notFoundComponent: ArticleMissing,
});

function ArticleMissing() {
  return (
    <div className="vpvm-page">
      <main className="sec notfound">
        <div className="wrap">
          <span className="eyebrow">Insights</span>
          <h1 className="vp-type-hero h2">
            That article is not published <mark className="vp-type-marker">yet.</mark>
          </h1>
          <p className="sub">
            We only publish notes once they are ready. The work itself is already documented.
          </p>
          <MagneticLink to="/work" variant="p">
            See the case studies <span className="ar">→</span>
          </MagneticLink>
        </div>
      </main>
    </div>
  );
}

function Article() {
  const { insight } = Route.useLoaderData();
  const pageRef = useRef<HTMLDivElement>(null);
  useReveal(pageRef);

  return (
    <div className="vpvm-page case" ref={pageRef}>
      <main>
        <article className="article">
          <header className="wrap article-head">
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link to="/work">Work</Link>
              <span aria-hidden="true">/</span>
              <span>Insights</span>
            </nav>
            <span className="ins-cat">{insight.category}</span>
            <h1 className="vp-type-hero">{insight.title}</h1>
            <p className="article-meta">
              {new Date(insight.published).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}{" "}
              · {insight.readingMinutes} min read · {insight.author}
            </p>
          </header>
          <div className="wrap article-body">
            {insight.body.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </article>
        <section className="sec case-cta-band dark-section">
          <div className="wrap case-cta">
            <div>
              <span className="eyebrow">Next</span>
              <p className="next-link">More insights soon</p>
            </div>
            <div className="case-cta-actions">
              <MagneticLink to="/work" variant="o">
                Back to Work
              </MagneticLink>
              <MagneticLink to="/contact" variant="l">
                Start a project <span className="ar">→</span>
              </MagneticLink>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
