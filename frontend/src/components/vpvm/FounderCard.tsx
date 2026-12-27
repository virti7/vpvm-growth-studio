import { initials, type Founder } from "@/lib/site";

export function FounderCard({ founder, index, label }: { founder: Founder; index: number; label: string }) {
  return (
    <article className="fp-card rv" style={{ "--i": index } as React.CSSProperties}>
      <div className="fp-figure">
        {founder.photo ? (
          <div className={`fp-trim${founder.portrait ? ` fp-fig-${founder.portrait}` : ""}`}>
            <img className="fp-photo" src={founder.photo} alt={`${founder.name}, founder of VPVM Agency`}
              loading={index === 0 ? "eager" : "lazy"} decoding="async" draggable={false} />
          </div>
        ) : (
          <span className="fp-photo fp-photo-ini" aria-hidden="true">{initials(founder.name)}</span>
        )}
      </div>
      <div className="fp-info">
        <span className="eyebrow">Founder</span>
        <h3 className="fp-name">{founder.name}</h3>
        <p className="fp-title">{label}</p>
      </div>
    </article>
  );
}
