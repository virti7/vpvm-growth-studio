import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

const links = [
  { to: "/", label: "Home" },
  { to: "/work", label: "Work" },
  { to: "/services", label: "Services" },
  { to: "/pricing", label: "Pricing" },
  { to: "/contact", label: "Contact" },
] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? "backdrop-blur-xl bg-paper/70 border-b border-line" : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="h-2.5 w-2.5 rounded-full bg-lime animate-pulse-dot" />
          <span className="font-display text-2xl font-bold tracking-tight">
            <span className="text-ink">VP</span>
            <span className="text-violet">VM</span>
          </span>
        </Link>

        <ul className="hidden md:flex items-center gap-9 text-sm font-medium">
          {links.map((l) => (
            <li key={l.to}>
              <Link to={l.to} className="nav-link text-ink/80 hover:text-ink transition-colors" activeOptions={{ exact: l.to === "/" }}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <Link
          to="/contact"
          className="hidden md:inline-flex items-center gap-2 rounded-full bg-ink text-white px-5 py-2.5 text-sm font-medium transition-all duration-300 hover:bg-violet hover:-translate-y-0.5 hover:shadow-soft"
        >
          Start a project <span aria-hidden>→</span>
        </Link>

        <button
          onClick={() => setOpen((v) => !v)}
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-line"
          aria-label="Toggle menu"
        >
          <span className="relative block w-5 h-3">
            <span className={`absolute left-0 top-0 h-0.5 w-5 bg-ink transition-transform ${open ? "translate-y-1.5 rotate-45" : ""}`} />
            <span className={`absolute left-0 bottom-0 h-0.5 w-5 bg-ink transition-transform ${open ? "-translate-y-1 -rotate-45" : ""}`} />
          </span>
        </button>
      </nav>

      {open && (
        <div className="md:hidden border-t border-line bg-paper/95 backdrop-blur-xl">
          <ul className="flex flex-col px-6 py-4 gap-3">
            {links.map((l) => (
              <li key={l.to}>
                <Link to={l.to} onClick={() => setOpen(false)} className="block py-2 text-base font-medium">
                  {l.label}
                </Link>
              </li>
            ))}
            <Link
              to="/contact"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex justify-center rounded-full bg-ink text-white px-5 py-3 text-sm font-medium"
            >
              Start a project →
            </Link>
          </ul>
        </div>
      )}
    </header>
  );
}
