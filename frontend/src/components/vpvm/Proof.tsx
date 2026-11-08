import type { RefObject } from "react";

const pillars = [
  {
    small: "Ownership",
    title: "The project is yours",
    text: "100% project ownership. What we build for you stays with you.",
  },
  {
    small: "People",
    title: "Founders on every project",
    text: "You talk to the two people who design and build your product.",
  },
  {
    small: "Response",
    title: "A reply within 48 hours",
    text: "Tell us about your business and get a clear, no-pressure plan.",
  },
  {
    small: "Foundation",
    title: "Built to be found",
    text: "SEO-friendly structure, fast pages and mobile-first layouts as standard.",
  },
];

export function Proof({ anchorRef }: { anchorRef?: RefObject<HTMLElement | null> }) {
  return (
    <section className="sec proof" id="proof" ref={anchorRef}>
      <div className="wrap">
        <div className="rv">
          <span className="eyebrow">Why VPVM</span>
          <h2 className="h2">
            Trusted by businesses <em>we build for.</em>
          </h2>
        </div>
        <div className="pillars">
          {pillars.map((p, i) => (
            <div className="pil rv" key={p.small} style={{ "--i": i } as React.CSSProperties}>
              <small>{p.small}</small>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </div>
        {/* Keep this quote only if the client approved it. Replace with a real, current testimonial. */}
        <figure className="quote rv" style={{ marginInline: 0 }}>
          <div className="qm" aria-hidden="true">
            &ldquo;
          </div>
          <div>
            <blockquote>
              The VPVM team delivered our website exactly as we envisioned. They were proactive,
              detail-oriented and made the entire process effortless.
            </blockquote>
            <figcaption className="who">
              <span className="avatar">P</span>
              <span>
                <b>PumpSquare Team</b>
                <span>Industrial Solutions</span>
              </span>
            </figcaption>
          </div>
        </figure>
      </div>
    </section>
  );
}
