const projects = ["PumpSquare", "ZipDrop", "SkillLab", "GlamSpot", "EmpowerAbles", "TeamMap"];

export function Marquee() {
  return (
    <section className="band" aria-label="Projects we have built">
      <div className="marquee">
        {[false, true].map((hidden) => (
          <div className="set" key={String(hidden)} aria-hidden={hidden || undefined}>
            {projects.map((p) => (
              <span key={p}>{p}</span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
