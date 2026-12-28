import { useEffect, useState, type KeyboardEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { HeroShowcase } from "./HeroShowcase";
import "./home-hero.css";

const stats = [
  ["15+", "Projects delivered"],
  ["8+", "Clients worked with"],
  ["100%", "Project ownership"],
  ["48hr", "Avg. reply time"],
] as const;
const tabs = ["Websites", "AI Agents", "Automation", "Software"] as const;
const TAB_DURATION = 4000;

export function Hero() {
  const [selection, setSelection] = useState({ index: 0, revision: 0 });

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSelection((current) => ({ ...current, index: (current.index + 1) % tabs.length }));
    }, TAB_DURATION);
    return () => window.clearInterval(timer);
  }, [selection.revision]);

  const select = (index: number) => {
    setSelection((current) => ({ index, revision: current.revision + 1 }));
  };
  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next = event.key === "ArrowRight" ? (index + 1) % tabs.length
      : event.key === "ArrowLeft" ? (index + tabs.length - 1) % tabs.length
      : event.key === "Home" ? 0
      : event.key === "End" ? tabs.length - 1 : null;
    if (next === null) return;
    event.preventDefault();
    select(next);
    document.getElementById(`hero-tab-${next}`)?.focus();
  };

  return (
    <section className="home-hero" id="hero">
      <div className="wrap home-hero-grid">
        <div className="home-hero-copy">
          <p className="home-hero-availability"><span aria-hidden="true" />Taking on new projects</p>
          <h1><span>We build.</span><span>We automate.</span><span><mark>We grow.</mark></span></h1>
          <p className="home-hero-description">
            We build websites, custom software, AI agents and business automations that help your business work smarter and grow faster.
          </p>
          <div className="home-hero-actions">
            <Link to="/work" className="home-hero-primary">Explore our work <ArrowRight aria-hidden="true" /></Link>
            <Link to="/contact" className="home-hero-secondary">Start a project</Link>
          </div>
          <dl className="home-hero-stats">
            {stats.map(([value, label]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </div>
        <div className="home-showcase">
          <div id="hero-showcase-panel" role="tabpanel" aria-labelledby={`hero-tab-${selection.index}`}
            className="home-showcase-panel" key={selection.index}>
            <HeroShowcase index={selection.index} />
          </div>
          <div className="home-showcase-tabs" role="tablist" aria-label="Explore our services">
            {tabs.map((label, index) => (
              <button type="button" key={label} id={`hero-tab-${index}`} role="tab"
                aria-selected={selection.index === index} aria-controls="hero-showcase-panel"
                tabIndex={selection.index === index ? 0 : -1}
                onClick={() => select(index)} onKeyDown={(event) => onTabKeyDown(event, index)}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
