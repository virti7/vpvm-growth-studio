import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Eye, Layers3, MousePointer2, X } from "lucide-react";
import { usePrefersReducedMotion } from "@/hooks/use-viewport";

// A fictional architecture studio, rendered entirely as part of the demo.
function ArchitectureIllustration() {
  return (
    <svg className="proc-building" viewBox="0 0 360 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="proc-sky" x2="0" y2="1"><stop stopColor="#b9d1ee" /><stop offset="1" stopColor="#e1e9f3" /></linearGradient>
        <linearGradient id="proc-glass" x2="1" y2="1"><stop stopColor="#6e93ab" /><stop offset=".5" stopColor="#35566c" /><stop offset="1" stopColor="#9ab4c5" /></linearGradient>
        <linearGradient id="proc-stone" x2=".8" y2="1"><stop stopColor="#f0e9df" /><stop offset="1" stopColor="#aaa9a6" /></linearGradient>
      </defs>
      <path fill="url(#proc-sky)" d="M0 0h360v180H0z" />
      <path fill="url(#proc-stone)" d="M116 180 268 18 360 67 360 180z" />
      <path fill="#b8b4af" d="m268 18 92 49v14l-92-48z" />
      <path fill="url(#proc-glass)" d="m153 180 115-127 92 47v80z" />
      <path fill="#e5ddd2" d="m116 180 152-162v35L153 180z" />
      <path fill="#c7c1b8" d="m268 18 92 49v14l-92-48z" />
      <g fill="none" stroke="#b8cad4" strokeWidth="1.5" opacity=".85">
        {[0, 1, 2, 3, 4, 5, 6].map((n) => <path key={n} d={`M${268 + n * 15} ${53 + n * 7.7} V180`} />)}
        {[0, 1, 2, 3, 4].map((n) => <path key={n} d={`M${158 + n * 21} ${175 - n * 23} V180`} />)}
        <path d="m193 137 75-59 92 43M174 158l94-56 92 40M157 179l111-51 92 37" />
      </g>
      <g fill="none" stroke="#aaa69f" strokeWidth="1" opacity=".6"><path d="m143 151 24 5m1-33 23 6m1-33 24 8m0-35 24 8m3-36 24 9" /></g>
    </svg>
  );
}

function FictionalWebsite() {
  return (
    <div className="proc-mini-site">
      <div className="proc-mini-nav"><b>Forma Studio</b><span>Projects&nbsp; About</span><i /></div>
      <div className="proc-mini-hero">
        <ArchitectureIllustration />
        <div><strong>Modern<br />Architecture</strong><i /></div>
      </div>
      <div className="proc-mini-projects"><b>Spaces with purpose</b><p>Thoughtful architecture for modern businesses.</p><div><i /><i /><i /></div></div>
    </div>
  );
}

const durations = [1600, 1600, 4200, 2600, 2600];

export function ProcessProjectUpdate() {
  const panel = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [manual, setManual] = useState(false);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); }, { threshold: .15 });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, []);

  useEffect(() => {
    if (!visible || hovered || focused || manual || reduced) return;
    const timer = window.setTimeout(() => setPhase((current) => (current + 1) % durations.length), durations[phase]);
    return () => window.clearTimeout(timer);
  }, [visible, hovered, focused, manual, reduced, phase]);

  const togglePreview = () => {
    setManual(!manual);
    if (!manual) setPhase(2);
    else setPhase(0);
    if (screen.current) screen.current.scrollTop = 0;
  };
  const approved = !manual && phase >= 3;
  const complete = !manual && phase === 4;

  return (
    <div ref={panel} className="proc-update" data-visible={visible} data-phase={phase} data-manual={manual}
      data-paused={!visible || hovered || focused || manual || reduced}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => { if (event.target.matches(":focus-visible")) setFocused(true); }}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <div className="proc-update-header">
        <h2>Example project update</h2>
        <span className="proc-update-status"><i /> In progress</span>
      </div>
      <div className="proc-update-week">
        <div className="proc-browser">
          <div className="proc-browser-bar" aria-hidden="true"><i /><i /><i /><span>forma.example</span></div>
          <div className="proc-browser-screen" id="process-website-preview" ref={screen} tabIndex={manual ? 0 : undefined}
            role={manual ? "region" : undefined} aria-hidden={!manual || undefined}
            aria-label={manual ? "Scrollable fictional website preview" : undefined}>
            <FictionalWebsite />
          </div>
        </div>
        <div className="proc-week-copy"><span>This week</span><strong>Homepage ready for review.</strong></div>
      </div>
      <div className="proc-update-row">
        <span className="proc-update-icon"><Eye aria-hidden="true" /></span>
        <div><h3>Your feedback</h3><p>{approved ? <><Check className="proc-approved-check" aria-hidden="true" /> Approved</> : "Review the homepage."}</p></div>
        <div className="proc-preview-control">
          <button type="button" onClick={togglePreview} aria-expanded={manual} aria-controls="process-website-preview">
            {manual ? <>Close preview <X aria-hidden="true" /></> : <>Preview <ArrowRight aria-hidden="true" /></>}
          </button>
          <MousePointer2 className="proc-demo-pointer" aria-hidden="true" />
        </div>
      </div>
      <div className="proc-update-row proc-next-row">
        <span className="proc-update-icon"><Layers3 aria-hidden="true" /></span>
        <div><h3>Next up</h3><p>Refine and test the experience.</p><small className={complete ? "" : "proc-next-pending"}>Testing in progress</small></div>
      </div>
      <div className="proc-update-bubble">{complete ? "Approved. Testing is next." : "Ready when you are."}</div>
      <span className="proc-update-disclaimer">Illustrative project showcase</span>
    </div>
  );
}
