import { Link } from "@tanstack/react-router";
import { useEffect, useRef, type RefObject } from "react";
import { useFinePointer, usePrefersReducedMotion } from "@/hooks/use-viewport";
import { kindLabel, projects, type Project } from "@/lib/work";
import { ShotWindow } from "./ShotWindow";
import { MobileCarousel } from "./MobileInteractions";

function TiltWindow({ project, priority }: { project: Project; priority: boolean }) {
  const visRef = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const vis = visRef.current;
    const win = vis?.querySelector<HTMLElement>(".win");
    if (!vis || !win || !fine || reduced) return;
    const onMove = (e: PointerEvent) => {
      const r = vis.getBoundingClientRect();
      win.style.setProperty("--ty", `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`);
      win.style.setProperty("--tx", `${-((e.clientY - r.top) / r.height - 0.5) * 6}deg`);
    };
    const onLeave = () => {
      win.style.setProperty("--tx", "0deg");
      win.style.setProperty("--ty", "0deg");
    };
    vis.addEventListener("pointermove", onMove);
    vis.addEventListener("pointerleave", onLeave);
    return () => {
      vis.removeEventListener("pointermove", onMove);
      vis.removeEventListener("pointerleave", onLeave);
    };
  }, [fine, reduced]);

  return (
    <div className="vis shot-vis" ref={visRef}>
      <ShotWindow src={project.cover.src} alt={project.cover.alt} priority={priority} />
    </div>
  );
}

export function WorkShowcase({ anchorRef, pageHero = false }: {
  anchorRef?: RefObject<HTMLElement | null>;
  pageHero?: boolean;
}) {
  const Heading = pageHero ? "h1" : "h2";
  return (
    <section className={pageHero ? "sec work-page-hero" : "sec"} id="work" ref={anchorRef}>
      <div className="wrap">
        <div className="rv">
          <span className="eyebrow">Selected work</span>
          <Heading className={pageHero ? "vp-type-hero" : "vp-type-section h2"}>
            Things we have <mark className="vp-type-marker">built and shipped.</mark>
          </Heading>
          <p className="sub">Client websites, products and website demos. Scroll and the cards stack.</p>
        </div>
        <MobileCarousel className="stack" label="Projects" projectAutoplay>
          {projects.map((p, n) => (
            <article
              className="proj linked"
              key={p.slug}
              style={{ "--n": n, "--accent": p.accent } as React.CSSProperties}
            >
              <TiltWindow project={p} priority={pageHero && n === 0} />
              <div className="txt">
                <span className={`k kind-${p.kind}`}>
                  {kindLabel[p.kind]} · {p.category}
                </span>
                <h3 className="vp-type-card">
                  <Link to="/work/$slug" params={{ slug: p.slug }}>
                    {p.name}
                  </Link>
                </h3>
                <p>{p.description}</p>
                <ul className="tags">
                  {p.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <Link
                  className="case-link"
                  to="/work/$slug"
                  params={{ slug: p.slug }}
                  aria-label={p.kind === "demo" ? `View ${p.name} demo` : `View the ${p.name} case study`}
                >
                  {p.kind === "demo" ? "View Demo" : "View case study"} <span className="ar">→</span>
                </Link>
              </div>
            </article>
          ))}
        </MobileCarousel>
      </div>
    </section>
  );
}
