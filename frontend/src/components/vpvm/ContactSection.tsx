import { useRef, useState, type RefObject } from "react";
import { useMagnetic } from "@/hooks/use-scroll-effects";
import { useFinePointer, usePrefersReducedMotion } from "@/hooks/use-viewport";
import { focusProjectBrief } from "@/components/vpvm/ProjectBriefForm";
import { brand, mailtoAgency } from "@/lib/brand";

const options = [
  "Website",
  "AI chatbot",
  "Voice agent",
  "WhatsApp automation",
  "E-commerce",
  "Not sure yet",
] as const;

type CopyTarget = "brief" | "addr" | "manual";

export function ContactSection({ anchorRef }: { anchorRef?: RefObject<HTMLElement | null> }) {
  const [picks, setPicks] = useState<string[]>(["Website"]);
  const [name, setName] = useState("");
  const [biz, setBiz] = useState("");
  const [details, setDetails] = useState("");
  const [copied, setCopied] = useState<CopyTarget | null>(null);
  const copyTimer = useRef<number | null>(null);
  const briefRef = useRef<HTMLTextAreaElement>(null);
  const addrRef = useRef<HTMLElement>(null);

  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const magnetRef = useMagnetic<HTMLButtonElement>(fine && !reduced);

  const who = name.trim();
  const company = biz.trim();
  const det = details.trim();
  const brief =
    "Hi VPVM team,\n\nI am " +
    (who || "[your name]") +
    (company ? ` from ${company}` : "") +
    ".\nI am looking for: " +
    (picks.length ? picks.join(", ") : "[pick what you need]") +
    ".\n\n" +
    (det || "[A few lines about the business and what you want to achieve]") +
    "\n\nThanks,\n" +
    who;

  const mailto = mailtoAgency(`New project: ${picks.join(", ") || "enquiry"}`, brief);
  const emails = [brand.email];

  const togglePick = (o: string) =>
    setPicks((p) => (p.includes(o) ? p.filter((x) => x !== o) : [...p, o]));

  const selectAll = (el: HTMLElement) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  };

  const copy = async (text: string, target: CopyTarget) => {
    const done = (state: CopyTarget) => {
      setCopied(state);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(null), 1600);
    };
    try {
      await navigator.clipboard.writeText(text);
      done(target);
    } catch {
      if (target === "brief" && briefRef.current) briefRef.current.select();
      else if (addrRef.current) selectAll(addrRef.current);
      done("manual");
    }
  };

  const briefLabel =
    copied === "brief" ? "Copied" : copied === "manual" ? "Press Ctrl+C" : "Copy brief";
  const addrLabel =
    copied === "addr" ? "Copied" : copied === "manual" ? "Press Ctrl+C" : "Copy email";

  return (
    <section className="sec contact" id="contact" ref={anchorRef}>
      <div className="blob c1" />
      <div className="blob c2" />
      <div className="wrap ct-grid">
        <div className="rv">
          <span className="eyebrow">Contact</span>
          <h2 className="ct-h">
            Have a project in mind? <span>Let us build it together.</span>
          </h2>
          <p className="ct-p">
            Pick what you need on the right and copy a ready-to-send brief, or fill the full project
            brief. We reply within 48 hours with a clear plan.
          </p>
          <div className="row ct-actions">
            <button
              type="button"
              className="btn btn-l"
              onClick={() => window.location.assign("/contact#project-brief")}
            >
              Fill the project brief <span className="ar">→</span>
            </button>
            <button type="button" className="btn btn-o" onClick={focusProjectBrief}>
              Open the form on this page
            </button>
          </div>
          <div className="mail">
            <code id="addr" ref={addrRef}>
              <a href={`mailto:${brand.email}`}>{brand.email}</a>
            </code>
            <button
              className="btn btn-o"
              type="button"
              onClick={() => void copy(emails.join(", "), "addr")}
            >
              {addrLabel}
            </button>
          </div>
        </div>
        <form
          className="panel rv"
          style={{ "--i": 2 } as React.CSSProperties}
          onSubmit={(e) => e.preventDefault()}
        >
          <h3>Build your brief</h3>
          <div className="opts" role="group" aria-label="What do you need">
            {options.map((o) => (
              <button
                key={o}
                type="button"
                className="opt"
                aria-pressed={picks.includes(o)}
                onClick={() => togglePick(o)}
              >
                {o}
              </button>
            ))}
          </div>
          <div className="fld">
            <label>
              Your name
              <input
                type="text"
                placeholder="Riya Shah"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              Business
              <input
                type="text"
                placeholder="Studio or company"
                autoComplete="organization"
                value={biz}
                onChange={(e) => setBiz(e.target.value)}
              />
            </label>
          </div>
          <label>
            What should we know
            <textarea
              rows={2}
              placeholder="What the business does and what you want to achieve"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
            />
          </label>
          <label>
            Your brief
            <textarea className="brief" readOnly value={brief} ref={briefRef} />
          </label>
          <div className="row">
            <button
              ref={magnetRef}
              className="btn btn-l"
              type="button"
              onClick={() => void copy(brief, "brief")}
            >
              {briefLabel} <span className="ar">→</span>
            </button>
            <a className="btn btn-o" href={mailto}>
              Open in email app
            </a>
          </div>
          <p className="copy-note">
            Paste the brief into an email to our agency. Nothing is sent from this page.
          </p>
        </form>
      </div>
    </section>
  );
}
