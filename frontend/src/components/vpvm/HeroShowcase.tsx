import { Activity, ArrowRight, Check, ClipboardList, Database, Headphones, Mic, PhoneCall, Sparkles } from "lucide-react";

const websitePages = [
  "/work/labbdhis-academy/01-hero.png",
  "/work/labbdhis-academy/03-courses.png",
  "/work/labbdhis-academy/04-faculty.png",
];
const wave = [16, 27, 19, 39, 48, 29, 42, 58, 34, 46, 24, 39, 51, 31, 20, 37, 27, 15];

function WebsiteScreen() {
  return (
    <div className="hero-web-scroll">
      {[0, 1].map((copy) => (
        <div key={copy}>
          {websitePages.map((src) => <img key={src} src={src} alt="" draggable="false" />)}
        </div>
      ))}
    </div>
  );
}

function AssistantScreen() {
  return (
    <div className="hero-ai-screen">
      <div className="hero-ui-header"><Headphones /> AI receptionist <span>Live call</span></div>
      <div className="hero-wave" aria-hidden="true">
        {wave.map((height, index) => <i key={index} style={{ height: `${height}%`, animationDelay: `${index * -0.08}s` }} />)}
      </div>
      <div className="hero-chat-line">Hi, can I book an appointment?</div>
      <div className="hero-chat-line reply">Of course. What time works for you?</div>
      <div className="hero-flow-result"><Check /> Appointment confirmed</div>
    </div>
  );
}

function AutomationScreen() {
  const steps = [
    { label: "Enquiry", icon: ClipboardList },
    { label: "AI Agent", icon: Sparkles },
    { label: "CRM", icon: Database },
  ];
  return (
    <div className="hero-flow-screen">
      <div className="hero-ui-header"><Activity /> Connected workflow</div>
      <div className="hero-flow-steps">
        {steps.map(({ label, icon: Icon }, index) => (
          <div key={label} className="hero-flow-step" style={{ animationDelay: `${index * 0.55}s` }}>
            <Icon /><strong>{label}</strong><Check className="hero-flow-check" />
            {index < steps.length - 1 && <ArrowRight className="hero-flow-arrow" />}
          </div>
        ))}
      </div>
      <div className="hero-flow-result"><Check /> Workflow completed</div>
    </div>
  );
}

function PhoneScreen({ index }: { index: number }) {
  if (index === 0) return (
    <div className="hero-phone-website">
      <strong>Labbdhi’s Academy</strong>
      <div className="hero-phone-site-photo" />
      <b>Expert Coaching for Std 8th, 9th &amp; 10th Students</b>
      <span>Enquire Now</span>
    </div>
  );
  if (index === 1) return (
    <div className="hero-phone-ui">
      <PhoneCall /><strong>Call active</strong>
      <div className="hero-phone-mic"><Mic /></div>
      <small>AI receptionist</small>
    </div>
  );
  if (index === 2) return (
    <div className="hero-phone-ui">
      <Check /><strong>Complete</strong><small>Enquiry synced to CRM</small>
    </div>
  );
  return (
    <div className="hero-phone-ui hero-phone-tasks">
      <strong>Task status</strong>
      <span><Check /> Reviewed</span>
      <span><Activity /> In progress</span>
    </div>
  );
}

export function HeroShowcase({ index }: { index: number }) {
  const notification = ["Website preview", "Appointment booked", "Workflow completed", "Dashboard updated"][index];
  return (
    <div className="hero-device-scene" aria-hidden="true">
      <div className="hero-laptop">
        <div className="hero-laptop-lid">
          <div className="hero-laptop-camera" />
          <div className="hero-laptop-screen">
            {index === 0 && <WebsiteScreen />}
            {index === 1 && <AssistantScreen />}
            {index === 2 && <AutomationScreen />}
            {index === 3 && <>
              <img className="hero-dashboard-image" src="/work/skilllab/04-admin-dashboard.png" alt="" draggable="false" />
              <div className="hero-chart-card">
                <strong>Performance trend</strong>
                <svg viewBox="0 0 120 36" fill="none">
                  <path d="M2 29h116M2 17h116M2 5h116" stroke="#ded9e8" />
                  <path className="hero-chart-line" d="m2 29 18-7 16 3 18-13 18 5 18-9 13 3 15-9"
                    stroke="#7138d9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" pathLength="1" />
                </svg>
              </div>
            </>}
          </div>
        </div>
        <div className="hero-laptop-base"><span /></div>
      </div>
      <div className="hero-phone">
        <div className="hero-phone-screen"><PhoneScreen index={index} /></div>
        <div className="hero-phone-camera" />
      </div>
      <div className="hero-device-notification"><Check />{notification}</div>
    </div>
  );
}
