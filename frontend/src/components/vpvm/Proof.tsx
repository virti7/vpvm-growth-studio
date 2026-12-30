import { useState, type CSSProperties, type RefObject } from "react";
import { ArrowUpRight } from "lucide-react";
import "./proof.css";

const pillars = [
  {
    title: "Your project. Your ownership.",
    description: "100% project ownership.",
    detail: "What we build for you stays with you. Your project belongs to your business.",
    art: "ownership",
  },
  {
    title: "Built by the founders.",
    description: "Direct access to the people building it.",
    detail: "You talk to the two people who design and build your product.",
    art: "founders",
  },
  {
    title: "Quick, clear replies.",
    description: "Reply within 48 hours.",
    detail: "Tell us about your business and get a clear, no-pressure plan.",
    art: "replies",
  },
  {
    title: "Built to perform.",
    description: "Fast, mobile-first, SEO-ready.",
    detail: "SEO-friendly structure, fast pages and mobile-first layouts are standard.",
    art: "performance",
  },
] as const;

function PillarArt({ art }: { art: (typeof pillars)[number]["art"] }) {
  return (
    <svg className={`proof-art proof-art-${art}`} viewBox="0 0 280 154" fill="none" aria-hidden="true">
      {art === "ownership" && <>
        <g className="proof-document">
          <path d="M66 12h78l27 27v96a9 9 0 0 1-9 9H66a10 10 0 0 1-10-10V22a10 10 0 0 1 10-10Z" fill="#fff" />
          <path d="M144 12v22a5 5 0 0 0 5 5h22" />
          <path className="proof-muted-stroke" d="M78 51h43M78 69h66M78 86h55M78 103h44M78 119h30" />
        </g>
        <g className="proof-key">
          <path d="M174 101a22 22 0 1 1 17 17l-11 11h-10l-6 9h-9l-8 7-10-3-2-8 35-34Z" fill="var(--lime)" />
          <circle cx="192" cy="95" r="6" fill="var(--lime)" />
          <path d="m139 135 31-30" />
        </g>
      </>}
      {art === "founders" && <>
        <g className="proof-people" fill="var(--proof-card)">
          <circle cx="76" cy="45" r="20" /><path d="M31 124c0-34 18-54 45-54s45 20 45 54Z" />
          <circle cx="205" cy="45" r="20" /><path d="M160 124c0-34 18-54 45-54s45 20 45 54Z" />
        </g>
        <g className="proof-sparks" stroke="#7138d9"><path d="m125 65-6-10m19 7V48m13 18 7-10" /></g>
        <g className="proof-laptop"><path d="M102 93h79a5 5 0 0 1 5 7l-15 39H88l10-41a5 5 0 0 1 4-5Z" fill="var(--proof-card)" />
          <rect x="132" y="110" width="14" height="14" rx="2" fill="var(--lime)" stroke="none" /></g>
      </>}
      {art === "replies" && <>
        <g className="proof-message-one">
          <path d="M35 25h130a14 14 0 0 1 14 14v29a14 14 0 0 1-14 14H52l-15 13c-4 3-8 1-8-4V39a14 14 0 0 1 6-14Z" fill="#eee5ff" />
          <path d="M50 44h96M50 60h65" stroke="#7138d9" />
        </g>
        <g className="proof-message-two">
          <path d="M70 94h91a12 12 0 0 1 12 12v22a12 12 0 0 1-12 12H70a12 12 0 0 1-12-12v-22a12 12 0 0 1 12-12Z" fill="var(--proof-card)" />
          <path className="proof-muted-stroke" d="M77 111h61m-61 13h47" />
        </g>
        <circle cx="221" cy="103" r="41" fill="var(--proof-card)" />
        <g className="proof-clock-hand" stroke="#7138d9"><path d="M221 75v28h18" /></g>
        <text x="221" y="130" textAnchor="middle" fill="currentColor" stroke="none" fontSize="19" fontWeight="700">48h</text>
      </>}
      {art === "performance" && <>
        <g className="proof-browser">
          <rect x="25" y="19" width="184" height="112" rx="12" fill="var(--proof-card)" />
          <path d="M26 44h182" />
          <g fill="currentColor" stroke="none"><circle cx="41" cy="32" r="3" /><circle cx="53" cy="32" r="3" /><circle cx="65" cy="32" r="3" /></g>
          <g className="proof-browser-content">
            <rect x="43" y="61" width="61" height="48" rx="4" fill="#d8d8dc" stroke="none" />
            <path d="m48 101 17-19 11 11 10-15 14 23Z" fill="#a5a5aa" stroke="none" />
            <path className="proof-muted-stroke" d="M120 65h67m-67 15h53m-53 15h42" />
          </g>
        </g>
        <g className="proof-gauge">
          <path d="M153 138a52 52 0 0 1 104 0" fill="var(--proof-card)" />
          <path d="M164 127a42 42 0 0 1 82 0" stroke="var(--lime)" strokeWidth="9" />
          <path d="m166 133 5-1m9-23 4 4m27-17v5m27 8-4 4" strokeWidth="3" />
          <g className="proof-needle" stroke="#7138d9" strokeWidth="5"><path d="m205 137 24-23" /><circle cx="205" cy="137" r="5" fill="#7138d9" /></g>
        </g>
      </>}
    </svg>
  );
}

export function Proof({ anchorRef }: { anchorRef?: RefObject<HTMLElement | null> }) {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <section className="sec proof proof-redesign" id="proof" ref={anchorRef}>
      <div className="wrap">
        <div className="proof-heading rv">
          <div>
            <span className="proof-eyebrow">WHY VPVM</span>
            <h2 className="vp-type-section">Good work.<br /><mark className="vp-type-marker">Better partnerships.</mark></h2>
          </div>
          <p>Real people. Clear communication.<br className="proof-heading-break" /> Technology you own.</p>
        </div>
        <div className="proof-grid">
          {pillars.map((pillar, index) => (
            <div className="proof-card-wrap rv" key={pillar.art} style={{ "--i": index } as CSSProperties}>
              <button type="button" className="proof-card" aria-expanded={selected === index}
                aria-controls={`proof-detail-${index}`}
                onClick={() => setSelected(selected === index ? null : index)}>
                <ArrowUpRight className="proof-arrow" aria-hidden="true" />
                <span className="proof-card-title">{pillar.title}</span>
                <span className="proof-card-description">{pillar.description}</span>
                <PillarArt art={pillar.art} />
              </button>
            </div>
          ))}
        </div>
        {pillars.map((pillar, index) => (
          <div key={pillar.art} className="proof-detail" id={`proof-detail-${index}`} hidden={selected !== index}>
            <strong>{pillar.title}</strong> {pillar.detail}
          </div>
        ))}
        <figure className="proof-testimonial rv">
          <div className="proof-client">
            <span className="proof-quote-mark" aria-hidden="true">“</span>
            <div className="proof-laptop-figure">
              <div className="proof-laptop-screen">
                <img src="/proof/pumpsquare-preview.png" alt="PumpSquare website preview" width="356" height="188" loading="lazy" />
              </div>
              <div className="proof-laptop-base" aria-hidden="true" />
              <div className="proof-client-caption"><strong>PumpSquare</strong> / Industrial solutions</div>
            </div>
          </div>
          <figcaption className="proof-testimonial-copy">
            <blockquote>“The VPVM team delivered our website exactly as we envisioned. They were proactive, detail-oriented and made the entire process effortless.”</blockquote>
            <div className="proof-attribution"><strong>PumpSquare Team</strong><span>Industrial Solutions</span></div>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
