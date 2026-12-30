import type { CSSProperties, ReactNode } from "react";

const ink = "var(--process-art-ink, #29262d)";
const purple = "var(--process-art-purple, #7138d9)";
const muted = "var(--process-art-muted, #686371)";
const border = "var(--process-art-border, #d7d2c9)";
const lime = "var(--lime)";
const surface = "var(--process-art-surface, #fffdf8)";

function Frame({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 560 370" fill="none" focusable="false">{children}</svg>;
}

function Window({ x, y, width, height, title }: {
  x: number; y: number; width: number; height: number; title: string;
}) {
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx="11" fill="#fff" stroke={ink} strokeWidth="1.2" />
      <path d={`M${x} ${y + 29}h${width}`} stroke={border} />
      {[0, 1, 2].map((i) => <circle key={i} cx={x + 13 + i * 9} cy={y + 15} r="2.8" fill={i === 0 ? lime : "#b5aeb9"} />)}
      <text x={x + 45} y={y + 19} fontSize="10" fontWeight="600" fill={muted}>{title}</text>
    </g>
  );
}

function CheckMark({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="8" fill="#e0f2e6" />
      <path d={`m${x - 4} ${y} 3 3 5-6`} stroke="#267047" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

export function DiscoverVisual() {
  return (
    <Frame>
      <Window x={10} y={12} width={540} height={346} title="Project workspace / Discovery" />
      <text x="27" y="62" fontSize="19" fontWeight="700" fill={ink}>Project brief</text>
      <rect x="455" y="43" width="77" height="23" rx="11.5" fill="color-mix(in srgb, var(--lime) 40%, white)" stroke="color-mix(in srgb, var(--lime) 80%, black)" />
      <text x="493" y="58" textAnchor="middle" fontSize="10" fontWeight="700" fill={ink}>Planning</text>
      <g className="process-build-part" style={{ "--step": 0 } as CSSProperties}>
        <rect x="26" y="76" width="247" height="115" rx="8" fill={surface} stroke={border} />
        <text x="38" y="95" fontSize="12" fontWeight="700" fill={ink}>Requirements</text>
        {["Increase qualified enquiries", "Connect website to CRM", "Track lead performance"].map((text, i) => (
          <g key={text}>
            <CheckMark x={45} y={113 + i * 26} />
            <text x="59" y={117 + i * 26} fontSize="11" fill={ink}>{text}</text>
          </g>
        ))}
      </g>
      <g className="process-build-part" style={{ "--step": 1 } as CSSProperties}>
        <rect x="285" y="76" width="247" height="115" rx="8" fill={surface} stroke={border} />
        <text x="297" y="95" fontSize="12" fontWeight="700" fill={ink}>Strategy notes</text>
        <path d="M297 105h222" stroke={border} />
        <text x="297" y="122" fontSize="11" fill={muted}>Audience</text>
        <text x="370" y="122" fontSize="11" fontWeight="600" fill={ink}>Business teams</text>
        <text x="297" y="144" fontSize="11" fill={muted}>Approach</text>
        <text x="370" y="144" fontSize="11" fontWeight="600" fill={ink}>Phased delivery</text>
        <rect x="297" y="157" width="105" height="21" rx="5" fill="#eee6fc" />
        <text x="309" y="171" fontSize="10" fontWeight="600" fill={purple}>Scope agreed</text>
      </g>
      <g className="process-build-part" style={{ "--step": 2 } as CSSProperties}>
        <rect x="26" y="203" width="506" height="139" rx="8" fill="#fff" stroke={border} />
        <text x="38" y="222" fontSize="12" fontWeight="700" fill={ink}>Project roadmap</text>
        <text x="274" y="222" fontSize="9" fill={muted}>W1</text>
        <text x="339" y="222" fontSize="9" fill={muted}>W2</text>
        <text x="404" y="222" fontSize="9" fill={muted}>W3</text>
        <text x="469" y="222" fontSize="9" fill={muted}>W4</text>
        <path d="M263 229v104m65-104v104m65-104v104m65-104v104m65-104v104" stroke="#e5e1db" />
        {["Discovery", "Design", "Build & review"].map((text, i) => (
          <g key={text}>
            <text x="39" y={248 + i * 31} fontSize="11" fill={ink}>{text}</text>
            <rect x={267 + i * 54} y={235 + i * 31} width={i === 2 ? 145 : 103} height="18" rx="6"
              fill={i === 1 ? lime : "#e4d6ff"} stroke={i === 1 ? "color-mix(in srgb, var(--lime) 75%, black)" : "#c4a8f2"} />
          </g>
        ))}
      </g>
    </Frame>
  );
}

export function DesignVisual() {
  return (
    <Frame>
      <text x="17" y="49" fontSize="13" fontWeight="700" fill={ink}>Wireframe</text>
      <text x="310" y="49" fontSize="13" fontWeight="700" fill={ink}>Finished design</text>
      <Window x={10} y={60} width={242} height={264} title="Layout" />
      <g stroke="#aaa5a1" fill="#f1efec">
        <rect x="22" y="100" width="31" height="8" rx="2" />
        <path d="M133 104h22m7 0h22m7 0h22" strokeWidth="3" strokeLinecap="round" />
        <rect x="22" y="117" width="218" height="94" rx="4" />
        <path d="m139 117 101 94m0-94-101 94" />
        <path d="M30 139h91m-91 8h74m-74 12h84m-84 7h65" strokeWidth="3" strokeLinecap="round" />
        <rect x="30" y="181" width="53" height="17" rx="3" />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x={22 + i * 74} y="225" width="67" height="76" rx="4" />
            <path d={`m${25 + i * 74} 230 61 42m0-42-61 42m0 12h42m-42 7h51`} strokeWidth="1.5" />
          </g>
        ))}
      </g>
      <g className="process-design-arrow">
        <circle cx="280" cy="191" r="17" fill={lime} stroke={ink} />
        <path d="M272 191h16m-6-6 6 6-6 6" stroke={ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g className="process-design-finish">
        <Window x={308} y={60} width={242} height={264} title="Pet Clinic" />
        <text x="320" y="105" fontSize="10" fontWeight="700" fill="#124e40">PET CLINIC</text>
        <text x="473" y="105" fontSize="8" fill="#725c47">Services   About</text>
        <rect x="320" y="114" width="218" height="111" rx="5" fill="#f3eadc" />
        <clipPath id="process-clinic-photo"><rect x="425" y="114" width="113" height="111" rx="5" /></clipPath>
        <image href="/process/pet-clinic-hero.webp" x="425" y="114" width="113" height="111"
          preserveAspectRatio="xMidYMid slice" clipPath="url(#process-clinic-photo)" />
        <text x="328" y="143" fontFamily="Georgia, serif" fontSize="15" fontWeight="700" fill="#68492f">Care for your</text>
        <text x="328" y="161" fontFamily="Georgia, serif" fontSize="15" fontWeight="700" fill="#68492f">beloved pets.</text>
        <rect x="328" y="181" width="77" height="19" rx="5" fill="#a87848" />
        <text x="366" y="194" textAnchor="middle" fontSize="8" fontWeight="700" fill="#fff">Book a visit</text>
        <text x="320" y="244" fontSize="11" fontWeight="700" fill="#68492f">Our services</text>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x={320 + i * 74} y="253" width="66" height="55" rx="5" fill="#f6eee4" stroke="#e0d2c2" />
            <circle cx={333 + i * 74} cy="266" r="5" fill="#b98b5e" />
            <text x={325 + i * 74} y="286" fontSize="8" fontWeight="600" fill="#68492f">
              {["Consults", "Diagnostics", "Grooming"][i]}
            </text>
          </g>
        ))}
      </g>
    </Frame>
  );
}

export function DevelopVisual() {
  const code = [
    ["import", " { createApp } from './app'"],
    ["const", " app = createApp();"],
    ["", ""],
    ["await", " app.connect('crm');"],
    ["await", " app.test();"],
    ["", ""],
    ["export", " default app;"],
  ];
  return (
    <Frame>
      <g className="process-build-part" style={{ "--step": 0 } as CSSProperties}>
        <rect x="10" y="14" width="264" height="251" rx="11" fill="#28252f" stroke={ink} />
        <path d="M10 43h264" stroke="#57515e" />
        {[0, 1, 2].map((i) => <circle key={i} cx={23 + i * 9} cy="29" r="2.8" fill={i === 0 ? lime : "#a69eb0"} />)}
        <text x="60" y="33" fontSize="10" fill="#e9e2f2">app.ts</text>
        {code.map(([keyword, rest], i) => (
          <g className="process-code-line" key={i} style={{ "--step": i } as CSSProperties}>
            <text x="23" y={64 + i * 22} fontSize="10" fontFamily="monospace" fill="#a69eb0">{i + 1}</text>
            <text x="40" y={64 + i * 22} fontSize="10.5" fontFamily="monospace" fill="#c8aaff">{keyword}
              <tspan fill="#f5f1fa">{rest}</tspan>
            </text>
          </g>
        ))}
        <path className="process-code-cursor" d="M123 200v13" stroke={lime} strokeWidth="2" />
        <path d="M10 235h264" stroke="#57515e" />
        <circle cx="23" cy="249" r="4" fill="#76c997" />
        <text x="32" y="253" fontSize="9" fill="#e9e2f2">Build passing</text>
      </g>
      <path className="process-draw" pathLength="100" d="M275 128h13" stroke={purple} strokeWidth="2" />
      <g className="process-build-part" style={{ "--step": 1 } as CSSProperties}>
        <Window x={289} y={14} width={261} height={251} title="Application preview" />
        <rect x="301" y="54" width="237" height="199" rx="5" fill="#f6f4f8" />
        <rect x="301" y="54" width="52" height="199" rx="5" fill="#e9e3f3" />
        <rect x="309" y="64" width="13" height="13" rx="4" fill={purple} />
        {[0, 1, 2, 3].map((i) => <rect key={i} x="309" y={91 + i * 17} width={i === 0 ? 36 : 28} height="5" rx="2.5" fill={i === 0 ? purple : "#b6adc1"} />)}
        <text x="363" y="76" fontSize="13" fontWeight="700" fill={ink}>Overview</text>
        {[0, 1].map((i) => (
          <g key={i}>
            <rect x={363 + i * 85} y="85" width="79" height="39" rx="5" fill="#fff" stroke={border} />
            <text x={370 + i * 85} y="98" fontSize="8" fill={muted}>{i ? "Bookings" : "New leads"}</text>
            <text x={370 + i * 85} y="115" fontSize="14" fontWeight="700" fill={ink}>{i ? "24" : "128"}</text>
          </g>
        ))}
        <rect x="363" y="132" width="165" height="72" rx="5" fill="#fff" stroke={border} />
        <path d="M371 149h148m-148 16h148m-148 16h148m-148 16h148" stroke="#e7e3eb" />
        <path className="process-draw" pathLength="100" d="m372 190 22-12 18 5 23-20 22 7 25-18 17 5 20-12"
          stroke={purple} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <text x="364" y="221" fontSize="9" fontWeight="700" fill={ink}>Recent activity</text>
        <path d="M364 232h100m-100 8h132" stroke="#bcb4c4" strokeWidth="3" strokeLinecap="round" />
      </g>
      <g className="process-build-part" style={{ "--step": 2 } as CSSProperties}>
        <rect x="10" y="279" width="540" height="76" rx="10" fill="#fff" stroke={border} />
        <text x="23" y="300" fontSize="11" fontWeight="700" fill={ink}>Connected services</text>
        {["CRM API", "Database", "Test suite"].map((label, i) => (
          <g key={label}>
            <rect x={23 + i * 174} y="310" width="162" height="31" rx="7" fill={surface} stroke={border} />
            <CheckMark x={37 + i * 174} y={325} />
            <text x={50 + i * 174} y="329" fontSize="10" fontWeight="600" fill={ink}>{label}</text>
          </g>
        ))}
      </g>
    </Frame>
  );
}

export function LaunchVisual() {
  return (
    <Frame>
      <g className="process-build-part" style={{ "--step": 0 } as CSSProperties}>
        <Window x={10} y={12} width={540} height={101} title="Production deployment" />
        <text x="25" y="61" fontSize="12" fontWeight="700" fill={ink}>Release v1.0</text>
        <rect x="25" y="73" width="370" height="10" rx="5" fill="#e9e3db" />
        <rect className="process-deploy-bar" x="25" y="73" width="370" height="10" rx="5" fill={purple} />
        <g className="process-success">
          <CheckMark x={424} y={77} />
          <text x="438" y="81" fontSize="10" fontWeight="700" fill="#267047">Live</text>
          <text x="424" y="99" fontSize="10" fontWeight="700" fill="#267047">Launch successful</text>
        </g>
        <text x="25" y="99" fontSize="10" fill={muted}>Build · Test · Deploy</text>
      </g>
      <g className="process-build-part" style={{ "--step": 1 } as CSSProperties}>
        <Window x={10} y={126} width={540} height={230} title="Performance monitoring" />
        {[["Uptime", "99.98%"], ["Response", "142 ms"], ["Requests", "12.4k"]].map(([label, value], i) => (
          <g key={label}>
            <rect x={24 + i * 173} y="165" width="163" height="43" rx="6" fill={surface} stroke={border} />
            <text x={33 + i * 173} y="180" fontSize="9" fill={muted}>{label}</text>
            <text x={33 + i * 173} y="198" fontSize="15" fontWeight="700" fill={ink}>{value}</text>
          </g>
        ))}
        <text x="25" y="227" fontSize="11" fontWeight="700" fill={ink}>Traffic overview</text>
        <circle cx="510" cy="223" r="4" fill="#26945c" />
        <text x="519" y="227" fontSize="9" fill="#267047">Live</text>
        <path d="M27 241h506m-506 22h506m-506 22h506m-506 22h506m-506 22h506" stroke="#e5e0d8" />
        <path className="process-draw" pathLength="100"
          d="m28 315 34-13 30 5 35-22 36 8 36-25 35 10 36-21 35 8 38-19 34 8 35-16 33 6 38-12 28 4"
          stroke={purple} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <text x="27" y="345" fontSize="8" fill={muted}>09:00</text>
        <text x="270" y="345" fontSize="8" fill={muted}>12:00</text>
        <text x="500" y="345" fontSize="8" fill={muted}>15:00</text>
      </g>
    </Frame>
  );
}
