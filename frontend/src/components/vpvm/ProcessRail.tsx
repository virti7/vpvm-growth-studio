import { useCallback, useEffect, useRef, type KeyboardEvent, type RefObject } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { DiscoverVisual, DesignVisual, DevelopVisual, LaunchVisual } from "./ProcessVisuals";
import { useProcessAutoplay } from "./useProcessAutoplay";
import "./process-rail.css";

const stages = [
  {
    title: "Discover",
    heading: "Understand your business.",
    description: "We understand your goals, challenges and requirements before planning the right solution.",
    deliverables: ["Business and requirement analysis", "Strategy and project scope", "Project roadmap"],
    visual: DiscoverVisual,
  },
  {
    title: "Design",
    heading: "Design with purpose.",
    description: "We map the experience and bring your idea to life before development begins.",
    deliverables: ["User journeys & wireframes", "Visual direction & UI design", "Client review & approval"],
    visual: DesignVisual,
  },
  {
    title: "Develop",
    heading: "Bring your vision to life.",
    description: "We build, integrate and thoroughly test your solution.",
    deliverables: ["Frontend and backend development", "AI and automation integrations", "Testing and quality assurance"],
    visual: DevelopVisual,
  },
  {
    title: "Launch & Grow",
    heading: "Ready for the real world.",
    description: "We deploy your solution, monitor its performance and provide ongoing support.",
    deliverables: ["Production deployment", "Performance optimization", "Post-launch support"],
    visual: LaunchVisual,
  },
] as const;

const stageNumber = (index: number) => String(index + 1).padStart(2, "0");

export function ProcessRail({ anchorRef }: { anchorRef?: RefObject<HTMLElement | null> }) {
  const sectionRef = useRef<HTMLElement>(null);
  const { stage, progress, selectStage } = useProcessAutoplay(sectionRef);
  const setSectionRef = useCallback((element: HTMLElement | null) => {
    sectionRef.current = element;
    if (anchorRef) anchorRef.current = element;
  }, [anchorRef]);
  const active = stage.index;
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const focusPanel = useRef(false);
  const visualRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!focusPanel.current) return;
    focusPanel.current = false;
    panels.current[active]?.focus({ preventScroll: true });
  }, [active]);

  useEffect(() => {
    const visual = visualRef.current;
    if (!visual) return;
    if (!("IntersectionObserver" in window)) {
      visual.dataset.inView = "true";
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      visual.dataset.inView = String(entry.isIntersecting);
    }, { threshold: 0.1 });
    observer.observe(visual);
    return () => observer.disconnect();
  }, []);

  const onStageKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next = event.key === "ArrowRight" ? (index + 1) % stages.length
      : event.key === "ArrowLeft" ? (index + stages.length - 1) % stages.length
      : event.key === "Home" ? 0
      : event.key === "End" ? stages.length - 1
      : null;
    if (next === null) return;
    event.preventDefault();
    selectStage(next);
    buttons.current[next]?.focus({ preventScroll: true });
  };

  const moveStage = (direction: -1 | 1) => {
    const next = active + direction;
    if (next < 0 || next >= stages.length) return;
    focusPanel.current = true;
    selectStage(next);
  };

  return (
    <section
      className="sec process-showcase"
      id="process"
      ref={setSectionRef}
      data-direction={stage.direction}
    >
      <div className="wrap">
        <div className="process-heading rv">
          <h2 className="vp-type-section h2">From idea to <mark className="vp-type-marker">impact.</mark></h2>
          <p>A clear, collaborative process. You know what’s happening at every step.</p>
        </div>

        <div className="process-timeline" role="tablist" aria-label="Process stages">
          <div className="process-track" aria-hidden="true"><motion.span style={{ scaleX: progress }} /></div>
          {stages.map((stage, index) => (
            <button
              key={stage.title}
              ref={(element) => { buttons.current[index] = element; }}
              type="button"
              role="tab"
              id={`process-tab-${index}`}
              aria-controls={`process-panel-${index}`}
              aria-selected={index === active}
              tabIndex={index === active ? 0 : -1}
              className={`process-stage${index === active ? " is-active" : ""}${index < active ? " is-complete" : ""}`}
              onClick={() => selectStage(index)}
              onKeyDown={(event) => onStageKeyDown(event, index)}
            >
              <span className="process-stage-number" aria-hidden="true">
                {index < active ? <Check /> : stageNumber(index)}
              </span>
              <span>{stage.title}</span>
              <span className="sr-only">{index < active ? ", completed" : `, stage ${stageNumber(index)}`}</span>
            </button>
          ))}
        </div>

        <div className="process-panel"
          onTouchStart={(event) => { touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }}
          onTouchCancel={() => { touchStart.current = null; }}
          onTouchEnd={(event) => {
            const start = touchStart.current;
            touchStart.current = null;
            if (!start || !window.matchMedia("(max-width: 760px)").matches) return;
            const dx = event.changedTouches[0].clientX - start.x;
            const dy = event.changedTouches[0].clientY - start.y;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) moveStage(dx < 0 ? 1 : -1);
          }}>
          <div className="process-panel-left">
            <div className="process-copy-stack">
              {stages.map((stage, index) => (
                <div
                  key={stage.title}
                  ref={(element) => { panels.current[index] = element; }}
                  id={`process-panel-${index}`}
                  role="tabpanel"
                  aria-labelledby={`process-tab-${index}`}
                  aria-hidden={index !== active}
                  tabIndex={index === active ? -1 : undefined}
                  className={`process-copy${index === active ? " is-active" : ""}`}
                >
                  <span className="process-kicker">Stage {stageNumber(index)} · {stage.title}</span>
                  <h3 className="vp-type-sub">{stage.heading}</h3>
                  <p>{stage.description}</p>
                  <ul>
                    {stage.deliverables.map((item) => <li key={item}><Check aria-hidden="true" />{item}</li>)}
                  </ul>
                </div>
              ))}
            </div>
            <div className="process-controls">
              <button type="button" disabled={active === 0} onClick={() => moveStage(-1)}>
                <ArrowLeft aria-hidden="true" /> Previous
              </button>
              <button type="button" className="process-next" disabled={active === stages.length - 1}
                onClick={() => moveStage(1)}>
                Next <ArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="process-visual" ref={visualRef} aria-hidden="true">
            {stages.map(({ title, visual: Visual }, index) => (
              <div className={`process-illustration${index === active ? " is-active" : ""}`} key={title}>
                <Visual />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
