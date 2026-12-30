import { brand } from "@/lib/brand";
import { metadataText } from "@/lib/metadata";
import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { useRef } from "react";
import { ShotWindow, useShotLightbox } from "@/components/vpvm/ShotWindow";
import { MagneticLink } from "@/components/vpvm/MagneticLink";
import { useReveal } from "@/hooks/use-reveal";
import { getProject, kindLabel, nextProject, productionHost, projects } from "@/lib/work";

export const Route = createFileRoute("/work/$slug")({
  loader: ({ params }) => {
    if (params.slug === "ozone-vets") {
      throw redirect({ to: "/work/$slug", params: { slug: "pet-clinic" }, replace: true });
    }
    const project = getProject(params.slug);
    if (!project) throw notFound();
    return { project };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.project;
    if (!p) return {};
    const pageType = p.kind === "demo" ? "Website demo" : "Case study";
    return {
      meta: [
        { title: metadataText(`${p.name} - ${pageType} - ${brand.name}`) },
        { name: "description", content: metadataText(p.summary) },
        { property: "og:title", content: metadataText(`${p.name} - ${brand.name} · ${pageType}`) },
        { property: "og:description", content: metadataText(p.summary) },
      ],
    };
  },
  component: CaseStudy,
  notFoundComponent: CaseNotFound,
});

function CaseNotFound() {
  return (
    <div className="vpvm-page">
      <main className="sec notfound">
        <div className="wrap">
          <span className="eyebrow">Case study</span>
          <h1 className="vp-type-hero h2">
            We do not have a case study <mark className="vp-type-marker">at this address.</mark>
          </h1>
          <Link className="btn btn-p" to="/work">
            Back to all work <span className="ar">→</span>
          </Link>
        </div>
      </main>
    </div>
  );
}

function CaseStudy() {
  const { project } = Route.useLoaderData();
  const pageRef = useRef<HTMLDivElement>(null);
  useReveal(pageRef);
  const { openAt, element: lightbox } = useShotLightbox(project.shots);
  const next = nextProject(project.slug);
  const host = productionHost(project) ?? undefined;

  return (
    <div
      className="vpvm-page case"
      ref={pageRef}
      style={{ "--accent": project.accent } as React.CSSProperties}
    >
      <main>
        <section className="case-hero">
          <div className="case-glow" aria-hidden="true" />
          <div className="wrap">
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link to="/work">Work</Link>
              <span aria-hidden="true">/</span>
              <span>{project.name}</span>
            </nav>
            <div className="case-head">
              <div>
                <span className={`k kind-${project.kind}`}>
                  {kindLabel[project.kind]} · {project.category}
                </span>
                <h1 className="vp-type-hero">{project.name}</h1>
                <p className="case-summary">{project.summary}</p>
                {project.demoUrl && <a className="btn btn-p" href={project.demoUrl}>Open website demo <span className="ar">→</span></a>}
              </div>
              <dl className="case-facts">
                <div>
                  <dt>Type</dt>
                  <dd>{project.demoType ?? kindLabel[project.kind]}</dd>
                </div>
                <div>
                  <dt>Sector</dt>
                  <dd>{project.category}</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>{project.status}</dd>
                </div>
                {project.productionUrl && (
                  <div>
                    <dt>Live site</dt>
                    <dd>
                      <a href={project.productionUrl} target="_blank" rel="noreferrer">
                        Visit site ↗
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            </div>
            <div className="case-cover rv">
              <ShotWindow src={project.cover.src} alt={project.cover.alt} title={host} priority />
            </div>
          </div>
        </section>

        <section className="sec case-body">
          <div className="wrap case-grid">
            <article className="case-main">
              <div className="rv">
                <h2 className="vp-type-section">Project overview</h2>
                <p>{project.overview}</p>
              </div>
              <div className="rv">
                <h2 className="vp-type-section">The problem</h2>
                <p>{project.problem}</p>
              </div>
              <div className="rv">
                <h2 className="vp-type-section">Our solution</h2>
                <p>{project.solution}</p>
              </div>
              <div className="rv">
                <h2 className="vp-type-section">Key features</h2>
                <ul className="case-features">
                  {project.features.map((f, i) => (
                    <li key={f} style={{ "--i": i } as React.CSSProperties}>
                      <span className="num">{String(i + 1).padStart(2, "0")}</span>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </article>

            <aside className="case-side">
              <div className="side-card rv">
                <h3 className="vp-type-card">Technology</h3>
                <ul className="tags">
                  {project.stack.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                {project.kind !== "demo" && <p className="side-note">
                  Referenced from the running product where available; anything unverified is marked
                  as such.
                </p>}
              </div>
              <div className="side-card rv" style={{ "--i": 1 } as React.CSSProperties}>
                <h3 className="vp-type-card">Our contribution</h3>
                <ul className="side-list">
                  {project.contribution.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
              {project.kind !== "demo" && <div className="side-card rv" style={{ "--i": 2 } as React.CSSProperties}>
                <h3 className="vp-type-card">Results</h3>
                <p className="side-note">{project.result}</p>
              </div>}
              {project.notes.length > 0 && (
                <div className="side-card rv" style={{ "--i": 3 } as React.CSSProperties}>
                  <h3 className="vp-type-card">Please note</h3>
                  <ul className="side-list">
                    {project.notes.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        </section>

        <section className="sec case-shots">
          <div className="wrap">
            <div className="rv">
              <span className="eyebrow">Screens</span>
              <h2 className="vp-type-section h2">
                {project.kind === "demo" ? <>Inside the <mark className="vp-type-marker">demo.</mark></> : <>The product, <mark className="vp-type-marker">as built.</mark></>}
              </h2>
              <p className="sub">Select any screen to view it full size.</p>
            </div>
            <div className="shot-grid">
              {project.shots.map((s, i) => (
                <figure
                  key={s.src}
                  className="shot-fig rv"
                  style={{ "--i": i } as React.CSSProperties}
                >
                  <button
                    type="button"
                    className="shot-btn"
                    onClick={openAt(i)}
                    aria-label={`Enlarge: ${s.caption}`}
                  >
                    <ShotWindow src={s.src} alt={s.alt} title={host} />
                    <span className="shot-zoom" aria-hidden="true">
                      ⤢
                    </span>
                  </button>
                  <figcaption>{s.caption}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className="sec case-cta-band dark-section">
          <div className="wrap case-cta">
            <div>
              <span className="eyebrow">Next project</span>
              <Link to="/work/$slug" params={{ slug: next.slug }} className="next-link">
                {next.name} <span className="ar">→</span>
              </Link>
            </div>
            <div className="case-cta-actions">
              <MagneticLink to="/work" variant="o">
                All projects
              </MagneticLink>
              <MagneticLink to="/contact" variant="l">
                Start a project <span className="ar">→</span>
              </MagneticLink>
            </div>
          </div>
          <p className="wrap case-count">
            {projects.findIndex((p) => p.slug === project.slug) + 1} of {projects.length}
          </p>
        </section>
      </main>
      {lightbox}
    </div>
  );
}
