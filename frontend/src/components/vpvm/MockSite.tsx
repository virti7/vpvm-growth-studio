export type MockKind = "pump" | "zip" | "emp" | "skill" | "glam";

const nav = (count: number) => (
  <div className="mk-nav">
    <i />
    {Array.from({ length: count }, (_, i) => (
      <s key={i} />
    ))}
  </div>
);

function Art({ kind }: { kind: MockKind }) {
  if (kind === "pump") return <div className="pump-art" />;
  if (kind === "zip") {
    return (
      <div className="codes">
        <i>4</i>
        <i>8</i>
        <i>2</i>
        <i>9</i>
      </div>
    );
  }
  if (kind === "emp") {
    return (
      <div className="emp-art">
        <svg
          viewBox="0 0 24 24"
          width="60%"
          fill="none"
          stroke="#fff"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="4.5" r="1.7" fill="#fff" />
          <path d="M12 8v5h4.5l2 5M12 11H8.5M8.6 14.2a4.6 4.6 0 1 0 6.4 5.6" />
        </svg>
      </div>
    );
  }
  if (kind === "skill") {
    return (
      <div className="code-art">
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
    );
  }
  return (
    <div className="stories">
      <i />
      <i />
      <i />
    </div>
  );
}

const copy: Record<MockKind, { small: string; title: string; cta: string; nav: number }> = {
  pump: {
    small: "Industrial",
    title: "Pumping solutions for every need",
    cta: "Get a quote",
    nav: 3,
  },
  zip: { small: "ZipDrop", title: "Share files instantly, anywhere.", cta: "Send a file", nav: 2 },
  emp: {
    small: "EmpowerAbles",
    title: "Technology for a more inclusive world.",
    cta: "Learn more",
    nav: 3,
  },
  skill: { small: "SkillLab", title: "Code. Test. Prove it.", cta: "Start a test", nav: 3 },
  glam: { small: "GlamSpot", title: "Find your next look.", cta: "Explore salons", nav: 3 },
};

export function MockSite({ kind }: { kind: MockKind }) {
  const c = copy[kind];
  return (
    <div className={`mk mk-${kind}`}>
      {nav(c.nav)}
      <div className="mk-body">
        <div className="mk-t">
          <small>{c.small}</small>
          <b>{c.title}</b>
          <u>{c.cta}</u>
        </div>
        <Art kind={kind} />
      </div>
    </div>
  );
}

export function MockWindow({
  kind,
  still = false,
  delay,
}: {
  kind: MockKind;
  still?: boolean;
  delay?: string;
}) {
  return (
    <div
      className={still ? "win still" : "win"}
      style={delay ? ({ "--fd": delay } as React.CSSProperties) : undefined}
    >
      <div className="bar">
        <i />
        <i />
        <i />
      </div>
      <MockSite kind={kind} />
    </div>
  );
}
