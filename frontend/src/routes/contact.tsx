import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import {
  BRIEF_FORM_ID,
  focusProjectBrief,
  ProjectBriefForm,
} from "@/components/vpvm/ProjectBriefForm";
import { FounderActions, FounderPortrait } from "@/components/vpvm/FounderCard";
import { founders, REPLY_TIME } from "@/lib/site";
import { useReveal } from "@/hooks/use-reveal";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — VPVM" },
      { name: "description", content: "Tell us about your project. We reply within 48 hours." },
      { property: "og:title", content: "Contact — VPVM" },
      {
        property: "og:description",
        content: "Start a conversation about your website or AI automation project.",
      },
    ],
  }),
  component: Contact,
});

function Contact() {
  const pageRef = useRef<HTMLDivElement>(null);
  useReveal(pageRef);

  useEffect(() => {
    if (window.location.hash !== `#${BRIEF_FORM_ID}`) return;
    const id = window.setTimeout(focusProjectBrief, 150);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div className="vpvm-page contact-page" ref={pageRef}>
      <main>
        <section className="contact-page-sec midnight">
          <div className="blob a1" />
          <div className="wrap contact-page-grid">
            <div className="contact-page-intro">
              <span className="eyebrow">Contact</span>
              <h1 className="h1 contact-h1">
                Tell us what you are <mark>building.</mark>
              </h1>
              <p className="lede">
                Share the details below and you will get a reply within 48 hours with next steps, a
                timeline and an honest view of scope.
              </p>
              <ul className="contact-meta">
                <li>
                  <span>Reply time</span>
                  <p>{REPLY_TIME}</p>
                </li>
                <li>
                  <span>Where we are</span>
                  <p>Remote-first, working with businesses in India and abroad</p>
                </li>
              </ul>
            </div>

            <div className="contact-page-side">
              <ProjectBriefForm />

              <div className="contact-founders">
                <span className="eyebrow eyebrow-o">Or message a founder directly</span>
                <ul className="cf-list">
                  {founders.map((f) => (
                    <li key={f.email}>
                      <span className="cf-face">
                        <FounderPortrait founder={f} size="sm" />
                      </span>
                      <div>
                        <strong>{f.name}</strong>
                        <FounderActions founder={f} compact />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
