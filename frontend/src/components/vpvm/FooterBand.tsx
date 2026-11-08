import { Link } from "@tanstack/react-router";
import { founders, mailtoAll, prettyPhone, socials, whatsappLink, type Social } from "@/lib/site";
import { usePrefersReducedMotion } from "@/hooks/use-viewport";

const explore = [
  { to: "/work", label: "Work" },
  { to: "/services", label: "Services" },
  { to: "/about", label: "About" },
  { to: "/process", label: "Process" },
  { to: "/contact", label: "Contact" },
] as const;

const waMessage = "Hi, I would like to discuss a project with VPVM.";

function SocialIcon({ icon }: { icon: Social["icon"] }) {
  switch (icon) {
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3zM9 9h3.8v1.7h.05A4.2 4.2 0 0 1 16.6 8.7c3 0 4.4 2 4.4 5.1V21h-4v-6.3c0-1.5-.5-2.5-1.9-2.5-1.1 0-1.8.8-2.1 1.5-.1.3-.1.6-.1 1V21H9z" />
        </svg>
      );
    case "instagram":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "github":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7 3.6 3.6 0 0 1 .1-2.6s.9-.3 2.8 1a9.5 9.5 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1a3.6 3.6 0 0 1 .1 2.6 3.9 3.9 0 0 1 1 2.7c0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 12 2Z" />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M17.7 3H21l-7.2 8.2L22 21h-6.6l-5.2-6.7L4.3 21H1l7.7-8.8L1.5 3h6.8l4.7 6.2L17.7 3Zm-1.2 16h1.8L7.6 4.7H5.7L16.5 19Z" />
        </svg>
      );
  }
}

export function FooterBand() {
  const reduced = usePrefersReducedMotion();

  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <div className="foot-brand">
          <Link className="logo" to="/">
            <i className="dot" />
            VP<b>VM</b>
          </Link>
          <p>A digital growth studio building websites, automations and AI solutions.</p>
          <a className="foot-mail" href={mailtoAll("New project enquiry")}>
            {founders.map((f) => f.email).join(" · ")}
          </a>
        </div>

        <div>
          <h4>Explore</h4>
          <ul>
            {explore.map((l) => (
              <li key={l.to}>
                <Link to={l.to}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4>Founders</h4>
          <ul className="foot-people">
            {founders.map((f) => (
              <li key={f.email}>
                <span>{f.name}</span>
                <a href={`mailto:${f.email}`}>{f.email}</a>
                <a
                  href={whatsappLink(f.whatsapp, waMessage)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`WhatsApp ${f.name} at ${prettyPhone(f.whatsapp)}`}
                >
                  WhatsApp {prettyPhone(f.whatsapp)}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {socials.length > 0 && (
          <div>
            <h4>Social</h4>
            <ul className="foot-social">
              {socials.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noreferrer">
                    <SocialIcon icon={s.icon} />
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="wrap foot-base">
        <p>© {new Date().getFullYear()} VPVM. All rights reserved.</p>
        <div className="foot-base-links">
          <Link className="foot-start" to="/contact">
            Start a Project <span className="ar">→</span>
          </Link>
          <button
            type="button"
            className="foot-top"
            onClick={() => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })}
          >
            Back to top ↑
          </button>
        </div>
      </div>

      <div className="wrap">
        <p className="giant" aria-hidden="true">
          VPVM
        </p>
      </div>
    </footer>
  );
}
