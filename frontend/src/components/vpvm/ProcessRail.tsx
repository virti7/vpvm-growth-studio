import { useRef, type RefObject } from "react";
import { useRailProgress, useStepObserver } from "@/hooks/use-scroll-effects";
import { usePrefersReducedMotion } from "@/hooks/use-viewport";

const steps = [
  { num: "01", title: "Discover", text: "Understand your goals and requirements." },
  { num: "02", title: "Design", text: "Plan the experience and visual direction." },
  { num: "03", title: "Develop", text: "Build, integrate and test the solution." },
  { num: "04", title: "Launch", text: "Deploy, optimize and provide support." },
];

export function ProcessRail({ anchorRef }: { anchorRef?: RefObject<HTMLElement | null> }) {
  const stepsRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  useRailProgress(stepsRef, reduced);
  useStepObserver(stepsRef);

  return (
    <section className="sec" id="process" style={{ paddingTop: 0 }} ref={anchorRef}>
      <div className="wrap">
        <div className="rv">
          <span className="eyebrow">Our process</span>
          <h2 className="h2">
            From idea to launch, <em>structured and simple.</em>
          </h2>
          <p className="sub">
            A clear, collaborative process that takes your idea from concept to a successful
            product.
          </p>
        </div>
        <div className="steps" ref={stepsRef}>
          <div className="rail" aria-hidden="true">
            <i />
          </div>
          {steps.map((s, i) => (
            <div className="stp rv" key={s.num} style={{ "--i": i } as React.CSSProperties}>
              <div className="stp-i">{s.num}</div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
