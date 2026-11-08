import { initials, prettyPhone, whatsappLink, type Founder } from "@/lib/site";

const waMessage = "Hi, I would like to discuss a project with VPVM.";

export function FounderPortrait({ founder, size }: { founder: Founder; size?: "sm" }) {
  if (founder.photo) {
    return (
      <img
        className={`fc-portrait${size ? ` fc-portrait-${size}` : ""}`}
        src={founder.photo}
        alt={founder.name}
        loading="lazy"
      />
    );
  }
  return (
    <span
      className={`fc-portrait fc-portrait-ini${size ? ` fc-portrait-${size}` : ""}`}
      aria-hidden="true"
    >
      {initials(founder.name)}
    </span>
  );
}

export function FounderActions({ founder, compact }: { founder: Founder; compact?: boolean }) {
  return (
    <ul className={`fc-actions${compact ? " compact" : ""}`}>
      <li>
        <a
          href={whatsappLink(founder.whatsapp, waMessage)}
          target="_blank"
          rel="noreferrer"
          aria-label={`Message ${founder.name} on WhatsApp`}
        >
          <span className="fc-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path
                d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.2-5.4A8.5 8.5 0 1 1 21 11.5Z"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          {compact ? "WhatsApp" : `WhatsApp ${prettyPhone(founder.whatsapp)}`}
        </a>
      </li>
      <li>
        <a href={`tel:+${founder.whatsapp}`} aria-label={`Call ${founder.name}`}>
          <span className="fc-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path
                d="M5 4h3.5l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5L15 13l4 1.5V18a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 4 7.2 2 2 0 0 1 5 4Z"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          {founder.phone}
        </a>
      </li>
      <li>
        <a href={`mailto:${founder.email}`} aria-label={`Email ${founder.name}`}>
          <span className="fc-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
            </svg>
          </span>
          {founder.email}
        </a>
      </li>
    </ul>
  );
}

export function FounderCard({
  founder,
  index,
  label,
}: {
  founder: Founder;
  index: number;
  /** Title shown under the founder's name. */
  label: string;
}) {
  return (
    <article className="fp-card rv" style={{ "--i": index } as React.CSSProperties}>
      <div className="fp-figure">
        {founder.photo ? (
          <div className={`fp-trim${founder.portrait ? ` fp-fig-${founder.portrait}` : ""}`}>
            <img
              className="fp-photo"
              src={founder.photo}
              alt={`${founder.name}, founder of VPVM`}
              loading={index === 0 ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
            />
          </div>
        ) : (
          <span className="fp-photo fp-photo-ini" aria-hidden="true">
            {initials(founder.name)}
          </span>
        )}
      </div>
      <div className="fp-info">
        <span className="eyebrow">Founder</span>
        <h3 className="fp-name">{founder.name}</h3>
        <p className="fp-title">{label}</p>
        <FounderActions founder={founder} compact />
      </div>
    </article>
  );
}
