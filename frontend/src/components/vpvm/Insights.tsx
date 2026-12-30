import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { insightCategories, insights, type InsightCategory } from "@/lib/insights";

type Filter = InsightCategory | "All";

function fmt(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function Insights() {
  const [active, setActive] = useState<Filter>("All");
  const filtered = useMemo(
    () => (active === "All" ? insights : insights.filter((i) => i.category === active)),
    [active],
  );
  const featured = filtered.find((i) => i.featured) ?? filtered[0];
  const rest = filtered.filter((i) => i !== featured);

  return (
    <section className="sec insights" id="insights">
      <div className="wrap">
        <div className="ins-head">
          <div className="rv">
            <span className="eyebrow">Insights</span>
            <h2 className="vp-type-section h2">
              Ideas, learnings and technology <mark className="vp-type-marker">that matters.</mark>
            </h2>
          </div>
          <p className="ins-lede">
            Notes from the builds: what we tried, what worked and what we would do differently.
          </p>
        </div>

        <div className="ins-filters" role="group" aria-label="Filter articles by topic">
          {(["All", ...insightCategories] as Filter[]).map((c) => (
            <button
              key={c}
              type="button"
              className={`chip${active === c ? " on" : ""}`}
              aria-pressed={active === c}
              onClick={() => setActive(c)}
            >
              {c}
            </button>
          ))}
        </div>

        {featured ? (
          <div className="ins-grid">
            <Link
              className="ins-feature rv"
              to="/work/insights/$slug"
              params={{ slug: featured.slug }}
            >
              <span className="ins-cat">{featured.category}</span>
              <h3 className="vp-type-card">{featured.title}</h3>
              <p>{featured.excerpt}</p>
              <span className="ins-meta">
                {fmt(featured.published)} · {featured.readingMinutes} min read · {featured.author}
              </span>
              <span className="case-link">
                Read article <span className="ar">→</span>
              </span>
            </Link>
            <div className="ins-list">
              {rest.map((i, n) => (
                <Link
                  key={i.slug}
                  className="ins-card rv"
                  style={{ "--i": n } as React.CSSProperties}
                  to="/work/insights/$slug"
                  params={{ slug: i.slug }}
                >
                  <span className="ins-cat">{i.category}</span>
                  <h4>{i.title}</h4>
                  <p>{i.excerpt}</p>
                  <span className="ins-meta">
                    {fmt(i.published)} · {i.readingMinutes} min read
                  </span>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="ins-empty rv">
            <span className="ins-empty-mark" aria-hidden="true">
              ✦
            </span>
            <div>
              <h3 className="vp-type-card">
                {active === "All"
                  ? "The first articles are in progress."
                  : `Nothing under ${active} yet.`}
              </h3>
              <p>
                We publish build notes only once they are worth your time. In the meantime, the case
                studies show the work itself.
              </p>
              <Link className="btn btn-g" to="/work">
                See the case studies <span className="ar">→</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
