import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useScrollProgress, useScrolled, useTheme } from "@/hooks/use-scroll-effects";
import { MagneticLink } from "./MagneticLink";
import { BrandLogo } from "./BrandLogo";
import { brand } from "@/lib/brand";
import "./mobile-ux.css";

export const navLinks = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/work", label: "Work" },
  { to: "/process", label: "Process" },
  { to: "/pricing", label: "Pricing" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

function ThemeIcon({ theme }: { theme: "light" | "dark" | null }) {
  if (theme === "dark") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    );
  }
  if (theme === "light") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
    );
  }
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor" />
    </svg>
  );
}

export function SiteNav() {
  const progressRef = useRef<HTMLDivElement>(null);
  useScrollProgress(progressRef);
  const scrolled = useScrolled();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const mobile = window.matchMedia("(max-width: 860px)");
    const resize = () => { if (!mobile.matches) setOpen(false); };
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); menuButton.current?.focus(); }
    };
    mobile.addEventListener("change", resize);
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = previous;
      mobile.removeEventListener("change", resize);
      window.removeEventListener("keydown", key);
    };
  }, [open]);

  // Case studies and insights highlight their parent item.
  const isActive = (to: string) =>
    to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);

  return (
    <>
      <div className="progress" ref={progressRef} aria-hidden="true" />
      <header className={`nav${scrolled ? " scrolled" : ""}`} id="top">
        <div className="wrap nav-in">
          <Link className="logo" to="/" aria-label={`${brand.name} home`} onClick={() => setOpen(false)}>
            <BrandLogo />
          </Link>
          <nav className="links" aria-label="Main">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={isActive(l.to) ? "act" : undefined}
                aria-current={isActive(l.to) ? "page" : undefined}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="nav-act">
            <button
              className="tgl"
              type="button"
              aria-label="Switch light and dark theme"
              aria-pressed={theme === "dark"}
              onClick={toggle}
            >
              <ThemeIcon theme={theme} />
            </button>
            <MagneticLink
              to="/contact"
              variant="k"
              onClick={() => setOpen(false)}
              className="nav-cta"
            >
              Start a project <span className="ar">→</span>
            </MagneticLink>
            <button
              ref={menuButton}
              className="tgl burger"
              type="button"
              aria-label="Toggle menu"
              aria-expanded={open}
              aria-controls="mobile-navigation"
              onClick={() => setOpen((v) => !v)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </div>
          <nav id="mobile-navigation" className="mobile-links" data-open={open} inert={!open} aria-label="Mobile main">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className={isActive(l.to) ? "act" : undefined}
              >
                {l.label}
              </Link>
            ))}
            <Link to="/contact" className="mobile-nav-cta" onClick={() => setOpen(false)}>Start a project →</Link>
          </nav>
      </header>
    </>
  );
}
