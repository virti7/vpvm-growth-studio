import { useEffect, useRef, useState } from "react";
import { Check, Folder } from "lucide-react";
import { usePrefersReducedMotion } from "@/hooks/use-viewport";
import "./story-workspace.css";

const stages = [
  { label: "Design approved", time: 1600, screen: 0 },
  { label: "Website built", time: 5400, screen: 1 },
  { label: "Enquiries connected", time: 12000, screen: 3 },
];

// The holds let each part of the miniature site remain readable.
const stops = [
  [0, 0], [1800, 0], [4000, 1], [5500, 1], [7400, 2],
  [8700, 2], [10800, 3], [12500, 3],
] as const;
const cycle = 13400;

function ArchitectureSite() {
  return (
    <div className="story-mini-site">
      <div className="story-mini-hero" data-story-screen>
        <div className="story-mini-hero-copy">
          <small>Architecture studio</small>
          <strong>Spaces built for life.</strong>
          <span>Considered spaces, designed around people.</span>
          <b>Explore projects ↗</b>
        </div>
        <img src="/story-architecture.webp" alt="" />
      </div>
      <div className="story-mini-projects" data-story-screen>
        <small>Selected work</small>
        <strong>Project showcase</strong>
        <img src="/story-architecture.webp" alt="" />
        <span>Courtyard residence · Residential</span>
      </div>
      <div className="story-mini-about" data-story-screen>
        <small>Our approach</small>
        <strong>About the studio</strong>
        <p>Architecture shaped by light, material and the way people live.</p>
      </div>
      <div className="story-mini-contact" data-story-screen>
        <small>Get in touch</small>
        <strong>Start an enquiry</strong>
        <span>Your name</span><span>Email address</span><b>Send enquiry ↗</b>
      </div>
    </div>
  );
}

export function StoryWorkspace() {
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const elapsed = useRef(0);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [manual, setManual] = useState(false);
  const [stage, setStage] = useState(-1);
  const [complete, setComplete] = useState(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => () => clearTimeout(resumeTimer.current), []);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .15 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const viewport = scroller.current;
    if (!viewport || reduced || !visible || hovered || focused || manual) return;
    let frame = 0;
    let previous: number | undefined;
    let lastStage = -2;
    let lastComplete: boolean | undefined;
    const screens = Array.from(viewport.querySelectorAll<HTMLElement>("[data-story-screen]"));
    const positions = () => screens.map((screen) => Math.min(
      viewport.scrollHeight - viewport.clientHeight,
      screen.getBoundingClientRect().top - viewport.getBoundingClientRect().top + viewport.scrollTop,
    ));
    let offsets = positions();
    const resize = new ResizeObserver(() => { offsets = positions(); });
    resize.observe(viewport);
    const tick = (now: number) => {
      if (document.hidden) { previous = undefined; frame = requestAnimationFrame(tick); return; }
      if (previous !== undefined) elapsed.current += Math.min(now - previous, 50);
      previous = now;
      if (elapsed.current >= cycle) elapsed.current = 0;
      const time = elapsed.current;
      const current = time >= 10900 ? 2 : time >= 5500 ? 1 : time >= 1200 ? 0 : -1;
      if (current !== lastStage) { setStage(current); lastStage = current; }
      const finished = time >= 12000;
      if (finished !== lastComplete) { setComplete(finished); lastComplete = finished; }
      // Fade only the browser content at the loop boundary, keeping its frame stable.
      viewport.style.opacity = time > 12500 ? String(Math.max(0, (12800 - time) / 300)) : time < 300 ? String(time / 300) : "1";
      let top = offsets[0] || 0;
      for (let i = 1; i < stops.length; i++) {
        const [end, to] = stops[i];
        const [start, from] = stops[i - 1];
        if (time <= end) {
          const t = Math.max(0, Math.min(1, (time - start) / (end - start)));
          const eased = t * t * (3 - 2 * t);
          top = (offsets[from] || 0) + ((offsets[to] || 0) - (offsets[from] || 0)) * eased;
          break;
        }
        top = offsets[to] || 0;
      }
      viewport.scrollTop = top;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); resize.disconnect(); viewport.style.opacity = "1"; };
  }, [reduced, visible, hovered, focused, manual]);

  const selectStage = (index: number) => {
    const selected = stages[index];
    const viewport = scroller.current;
    clearTimeout(resumeTimer.current);
    setManual(true);
    resumeTimer.current = setTimeout(() => setManual(false), 3500);
    elapsed.current = selected.time;
    setStage(index);
    setComplete(index === 2);
    if (!viewport) return;
    const screen = viewport.querySelectorAll<HTMLElement>("[data-story-screen]")[selected.screen];
    if (screen) viewport.scrollTo({
      top: screen.getBoundingClientRect().top - viewport.getBoundingClientRect().top + viewport.scrollTop,
      behavior: reduced ? "instant" : "smooth",
    });
  };

  return (
    <div className="story-workspace" ref={root}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={(e) => { if ((e.target as HTMLElement).matches(":focus-visible")) setFocused(true); }}
      onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
      <div className="story-workspace-header">
        <span className="story-folder"><Folder aria-hidden="true" /></span>
        <div><strong>Project workspace</strong><small>Illustrative demonstration</small></div>
        <span className="story-status"><i />{complete ? "Complete" : "In progress"}</span>
      </div>
      <div className="story-browser" aria-hidden="true">
        <div className="story-browser-bar"><i /><i /><i /><span>architecture-studio.example</span></div>
        <div className="story-mini-nav"><b>Form / Studio</b><span>Projects</span><span>About</span><span>Contact</span></div>
        <div className="story-browser-scroll" ref={scroller}><ArchitectureSite /></div>
      </div>
      <div className="story-checklist" aria-label="Preview project stages">
        {stages.map((item, index) => (
          <button type="button" key={item.label} onClick={() => selectStage(index)} aria-pressed={stage === index}>
            <span className={`story-check${stage >= index ? " is-done" : ""}`}><Check aria-hidden="true" /></span>
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
