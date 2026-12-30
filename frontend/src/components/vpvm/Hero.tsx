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
export function Hero() {
  return (
    <section className="home-hero" id="hero">
      <div className="wrap home-hero-grid">
        <div className="home-hero-copy">
          <p className="home-hero-availability"><span aria-hidden="true" />Taking on new projects</p>
          <h1 className="vp-type-hero"><span>We build.</span><span>We automate.</span><span><mark className="vp-type-marker">We grow.</mark></span></h1>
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
        <HeroShowcase />
      </div>
    </section>
  );
}
