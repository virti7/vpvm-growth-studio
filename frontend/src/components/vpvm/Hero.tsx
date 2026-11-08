import { useEffect, useRef } from "react";
import { useCounters, useRotatingWord } from "@/hooks/use-scroll-effects";
import { useFinePointer, usePrefersReducedMotion } from "@/hooks/use-viewport";
import { MagneticLink } from "./MagneticLink";
import { MockWindow } from "./MockSite";

const words = ["websites", "AI chatbots", "voice agents", "automations", "websites"];

const stats = [
  { to: 15, suffix: "+", label: "Projects delivered" },
  { to: 8, suffix: "+", label: "Clients worked with" },
  { to: 100, suffix: "%", label: "Project ownership" },
  { to: 48, suffix: "hr", label: "Avg. reply time" },
];

export function Hero() {
  const reduced = usePrefersReducedMotion();
  const fine = useFinePointer();
  const wordIndex = useRotatingWord(words.length, !reduced);
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDListElement>(null);

  useCounters(statsRef, reduced);

  useEffect(() => {
    const hero = heroRef.current;
    const stage = stageRef.current;
    if (!hero || !stage || !fine || reduced) return;

    const onMove = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      stage.style.setProperty("--mx", String(((e.clientX - r.left) / r.width - 0.5) * 2));
      stage.style.setProperty("--my", String(((e.clientY - r.top) / r.height - 0.5) * 2));
    };
    const onLeave = () => {
      stage.style.setProperty("--mx", "0");
      stage.style.setProperty("--my", "0");
    };
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    return () => {
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, [fine, reduced]);

  return (
    <section className="hero" id="hero" ref={heroRef}>
      <div className="blob b1" />
      <div className="blob b2" />
      <div className="wrap hero-grid">
        <div>
          <p className="pill">
            <i className="dot" />
            Taking on new projects
          </p>
          <h1 className="h1" aria-label="We build. We automate. We grow.">
            <span className="ln" aria-hidden="true">
              <span style={{ "--d": 80 } as React.CSSProperties}>We build.</span>
            </span>
            <span className="ln" aria-hidden="true">
              <span style={{ "--d": 220 } as React.CSSProperties}>We automate.</span>
            </span>
            <span className="ln" aria-hidden="true">
              <span style={{ "--d": 360 } as React.CSSProperties}>
                <mark>We grow.</mark>
              </span>
            </span>
          </h1>
          <p className="lede">
            VPVM is a two-founder studio. We design and build websites, add AI chat and voice
            agents, and automate the busywork, so your business captures leads while you sleep.
          </p>
          <p className="ticker">
            Right now we ship
            <span className="slot" aria-live="off">
              <span
                className="slot-in"
                style={{
                  transform: `translateY(${(-wordIndex / words.length) * 100}%)`,
                  transition: wordIndex === 0 ? "none" : undefined,
                }}
              >
                {words.map((w, i) => (
                  <b key={i}>{w}</b>
                ))}
              </span>
            </span>
          </p>
          <div className="cta-row">
            <MagneticLink to="/work" variant="p">
              Explore our work <span className="ar">→</span>
            </MagneticLink>
            <MagneticLink to="/contact" variant="g">
              Start a project
            </MagneticLink>
          </div>
          <dl className="stats" ref={statsRef}>
            {stats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>
                  <span data-to={s.to} data-suf={s.suffix}>
                    {s.to}
                    {s.suffix}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="stage" ref={stageRef} aria-hidden="true">
          <div className="fchip one">
            <i className="dot" />
            AI chat live
          </div>
          <div className="fchip two">Lead captured ↗</div>
          <div className="ww a">
            <MockWindow kind="pump" delay="0s" />
          </div>
          <div className="ww b">
            <MockWindow kind="zip" delay="-2.4s" />
          </div>
          <div className="ww c">
            <MockWindow kind="emp" delay="-4.6s" />
          </div>
        </div>
      </div>
    </section>
  );
}
