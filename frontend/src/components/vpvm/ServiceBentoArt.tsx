import type { CSSProperties } from "react";

const screenshots = [
  "/bento/pet-clinic-home.webp",
  "/bento/pet-clinic-services.webp",
  "/bento/gym-fitness-home.webp",
];

function ScreenTrack() {
  return (
    <div className="bento-screen-track">
      {[...screenshots, ...screenshots].map((src, index) => (
        <img src={src} alt="" key={index} loading="lazy" decoding="async" />
      ))}
    </div>
  );
}

export function WebsitePreview() {
  return (
    <div className="bento-devices">
      <div className="bento-laptop">
        <div className="bento-browser-bar"><i /><i /><i /><span /></div>
        <div className="bento-laptop-screen"><ScreenTrack /></div>
      </div>
      <div className="bento-mobile">
        <div className="bento-mobile-screen"><ScreenTrack /></div>
      </div>
    </div>
  );
}

const waveHeights = [8, 15, 24, 12, 32, 19, 39, 26, 13, 34, 42, 22, 31, 15, 36, 23, 12, 26, 17, 8];

export function AgentPreview() {
  return (
    <svg className="bento-illustration" viewBox="0 0 280 184" fill="none">
      <rect x="8" y="9" width="264" height="166" rx="14" fill="#fff" stroke="#d8ccec" />
      <circle cx="28" cy="29" r="11" fill="#7138d9" />
      <path d="M24 24h3l1.3 3-1.7 1.2a8 8 0 0 0 3.5 3.5l1.2-1.7 3 1.3v2c-5.5 1-11-4.5-10.3-9.3Z" fill="#fff" />
      <text x="45" y="28" fontSize="11" fontWeight="700" fill="#26232d">AI voice call</text>
      <circle cx="49" cy="38" r="3" fill="#29a56a" />
      <text x="56" y="41" fontSize="8" fill="#625b70">Live</text>
      <rect x="19" y="48" width="242" height="52" rx="9" fill="#f1eafa" />
      {waveHeights.map((height, i) => (
        <rect key={i} className="bento-wave" x={29 + i * 11.2} y={74 - height / 2}
          width="4.5" height={height} rx="2.25" fill="#7138d9"
          style={{ "--step": i } as CSSProperties} />
      ))}
      <g className="bento-chat-line" style={{ "--step": 0 } as CSSProperties}>
        <rect x="23" y="109" width="132" height="23" rx="8" fill="#ede8f4" />
        <text x="32" y="124" fontSize="9" fill="#322940">Can I book a demo?</text>
      </g>
      <g className="bento-chat-line" style={{ "--step": 1 } as CSSProperties}>
        <rect x="104" y="139" width="151" height="25" rx="8" fill="#7138d9" />
        <text x="114" y="155" fontSize="9" fill="#fff">Of course, you're booked.</text>
      </g>
    </svg>
  );
}

const workflow = [
  { label: "Enquiry", icon: "mail" },
  { label: "AI Agent", icon: "spark" },
  { label: "CRM", icon: "database" },
] as const;

export function AutomationPreview() {
  return (
    <svg className="bento-illustration" viewBox="0 0 280 184" fill="none">
      <path d="M79 81h26m-6-5 6 5-6 5M175 81h26m-6-5 6 5-6 5"
        stroke="#5b4619" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {workflow.map(({ label, icon }, i) => {
        const x = 14 + i * 96;
        return (
          <g key={label} style={{ "--step": i } as CSSProperties}>
            <rect className="bento-flow-node" x={x} y="48" width="64" height="64" rx="15"
              fill="color-mix(in srgb, var(--lime) 18%, white)" stroke="color-mix(in srgb, var(--lime) 60%, black)" strokeWidth="1.5" />
            <g transform={`translate(${x + 20} 66)`} stroke="#3a3030" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round">
              {icon === "mail" && <><rect x="1" y="4" width="22" height="16" rx="3" /><path d="m2 6 10 8 10-8" /></>}
              {icon === "spark" && <><path d="m12 1 2.5 8.5L23 12l-8.5 2.5L12 23l-2.5-8.5L1 12l8.5-2.5z" /></>}
              {icon === "database" && <><ellipse cx="12" cy="5" rx="9" ry="4" /><path d="M3 5v14c0 5 18 5 18 0V5M3 12c0 5 18 5 18 0" /></>}
            </g>
            <g className="bento-flow-check">
              <circle cx={x + 60} cy="50" r="10" fill="#27734b" stroke="var(--lime)" strokeWidth="2" />
              <path d={`m${x + 55} 50 3 3 6-6`} stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <text x={x + 32} y="133" textAnchor="middle" fontSize="11" fontWeight="700" fill="#342b18">{label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function SoftwarePreview() {
  return (
    <svg className="bento-illustration" viewBox="0 0 280 184" fill="none">
      <rect x="5" y="10" width="270" height="164" rx="12" fill="#fff" stroke="#d8ccec" />
      <path d="M17 10h51v164H17a12 12 0 0 1-12-12V22a12 12 0 0 1 12-12Z" fill="#eee8f8" />
      <rect x="15" y="22" width="13" height="13" rx="4" fill="#7138d9" />
      <path d="M19 26h5v5h-5z" fill="#fff" />
      {[49, 64, 79, 94].map((y, i) => (
        <g key={y}>
          <rect x="15" y={y - 5} width="8" height="8" rx="2" fill={i === 0 ? "#7138d9" : "#a398b8"} />
          <rect x="28" y={y - 3} width={i === 0 ? 29 : 23} height="3" rx="1.5" fill={i === 0 ? "#7138d9" : "#a398b8"} />
        </g>
      ))}
      <text x="80" y="29" fontSize="11" fontWeight="700" fill="#292331">Overview</text>
      <rect x="80" y="37" width="183" height="72" rx="7" fill="#f7f4fc" stroke="#e6dff1" />
      <path d="M88 53h166M88 70h166M88 87h166M88 101h166" stroke="#e0d9eb" />
      <path d="m89 94 22-12 19 5 23-22 19 8 22-19 20 8 19-15 19 5"
        stroke="#7138d9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
        pathLength="100" className="bento-chart-line" />
      <text x="81" y="124" fontSize="9" fontWeight="700" fill="#292331">Tasks</text>
      {[134, 151].map((y) => (
        <g key={y}>
          <rect x="81" y={y} width="7" height="7" rx="2" fill="#d9c9f4" />
          <rect x="94" y={y + 2} width="69" height="3" rx="1.5" fill="#c5bdd1" />
        </g>
      ))}
      <g className="bento-status-a">
        <rect x="212" y="130" width="49" height="13" rx="6.5" fill="#e1f4e9" />
        <text x="236.5" y="139" textAnchor="middle" fontSize="7" fill="#246747">Done</text>
      </g>
      <g className="bento-status-b">
        <rect x="212" y="130" width="49" height="13" rx="6.5" fill="color-mix(in srgb, var(--lime) 25%, white)" />
        <text x="236.5" y="139" textAnchor="middle" fontSize="7" fill="#745710">Active</text>
      </g>
      <rect x="212" y="147" width="49" height="13" rx="6.5" fill="#ede5fa" />
      <text x="236.5" y="156" textAnchor="middle" fontSize="7" fill="#57339a">In review</text>
    </svg>
  );
}
