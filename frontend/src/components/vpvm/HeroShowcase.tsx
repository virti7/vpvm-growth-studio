import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { gsap } from "gsap";
import {
  AudioLines, BrainCircuit, CalendarCheck, CalendarSearch, Check, Database,
  Mail, MessageCircle, Send, UserRound, UserRoundCheck, Volume2, VolumeX,
} from "lucide-react";
import "./hero-ecosystem.css";
import { WebsiteCard } from "./HeroWebsitePreview";

const nodes = [
  { id: "intake", label: "Intake", icon: Mail, desktop: [42, 294], mobile: [42, 203], time: 6.2 },
  { id: "analysis", label: "AI analysis", icon: BrainCircuit, desktop: [148, 294], mobile: [154, 203], time: 7.3 },
  { id: "qualify", label: "Qualify", icon: UserRoundCheck, desktop: [254, 294], mobile: [266, 203], time: 8.4 },
  { id: "check", label: "Check slots", icon: CalendarSearch, desktop: [360, 294], mobile: [318, 355], time: 10.7 },
  { id: "book", label: "Book", icon: CalendarCheck, desktop: [466, 294], mobile: [226, 355], time: 11.8 },
  { id: "notify", label: "Notify", icon: Send, desktop: [572, 294], mobile: [134, 355], time: 12.9 },
  { id: "sync", label: "CRM sync", icon: Database, desktop: [678, 294], mobile: [42, 355], time: 14 },
  { id: "follow", label: "Follow-up", icon: MessageCircle, desktop: [334, 410], mobile: [266, 285], time: 9.5 },
] as const;

const routes = [
  { desktop: "M382 120 H480", mobile: "M221 78 H240", time: 0.7, duration: 1.4 },
  { desktop: "M596 204 V236 Q596 254 578 254 H60 Q42 254 42 272 V294", mobile: "M298 136 V155 Q298 165 288 165 H52 Q42 165 42 175 V203", time: 4.8, duration: 1.5 },
  { desktop: "M68 320 H122", mobile: "M60 221 H136", time: 6.35, duration: 0.85 },
  { desktop: "M174 320 H228", mobile: "M172 221 H248", time: 7.45, duration: 0.85 },
  { desktop: "M254 369 V414 Q254 430 270 430 H278", mobile: "M266 267 V285", time: 8.65, duration: 0.8 },
  { desktop: "M280 320 H334", mobile: "M284 221 H307 Q318 221 318 232 V355", time: 9.8, duration: 0.85 },
  { desktop: "M386 320 H440", mobile: "M300 373 H244", time: 10.9, duration: 0.85 },
  { desktop: "M492 320 H546", mobile: "M208 373 H152", time: 12, duration: 0.85 },
  { desktop: "M598 320 H652", mobile: "M116 373 H60", time: 13.1, duration: 0.85 },
  { desktop: "M678 369 V430 Q678 448 660 448 H582 Q564 448 564 466 V477", mobile: "M42 427 V490", time: 14.2, duration: 1.3 },
] as const;

const wave = [20, 38, 26, 54, 75, 42, 91, 61, 35, 79, 49, 96, 65, 39, 75, 46, 28, 53, 33, 19];
const languages = ["hinglish", "en", "hi"] as const;
const previewDuration = 8;
const voiceArrival = previewDuration + routes[0].time + routes[0].duration * 0.7;
const workflowDeparture = previewDuration + routes[1].time;
const cycleDuration = previewDuration + 19.7;
type Language = typeof languages[number];
const languageNames = { en: "English", hi: "Hindi", hinglish: "Hinglish" };
type Position = { desktop: readonly number[]; mobile: readonly number[] };
function nodePosition({ desktop, mobile }: Position): CSSProperties {
  return {
    "--node-x": desktop[0] / 720 * 100 + "%",
    "--node-y": desktop[1] / 600 * 100 + "%",
    "--node-mobile-x": mobile[0] / 360 * 100 + "%",
    "--node-mobile-y": mobile[1] / 600 * 100 + "%",
  } as CSSProperties;
}

function DataPaths({ layout, id }: { layout: "desktop" | "mobile"; id: string }) {
  const marker = id + "-" + layout;
  return (
    <svg className={"eco-paths eco-paths-" + layout}
      viewBox={layout === "desktop" ? "0 0 720 600" : "0 0 360 600"}
      preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <marker id={marker} viewBox="0 0 10 10" refX="8.5" refY="5"
          markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1 L9 5 L1 9" fill="none" stroke="var(--eco-path)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      </defs>
      {routes.map((route, index) => (
        <g key={index}>
          <path className={"eco-wire" + (index === 4 ? " eco-wire-branch" : "")}
            d={route[layout]} markerEnd={"url(#" + marker + ")"} />
        </g>
      ))}
      {[0, 1, 2, 3].map((n) => <circle key={n} className="eco-particle" cx="0" cy="0" r="2.5" />)}
      <g className="eco-route-notes">
        {layout === "desktop" ? <>
          <text x="307" y="309" textAnchor="middle">Qualified</text>
          <text x="264" y="394">Unqualified</text>
        </> : <text x="256" y="279" textAnchor="end">Unqualified</text>}
      </g>
    </svg>
  );
}

function VoiceCard({ sound, language, active, onSound, onLanguage }: {
  sound: boolean; language: Language; active: boolean; onSound: () => void; onLanguage: (value: Language) => void;
}) {
  return (
    <div className="eco-window eco-voice" data-eco="voice">
      <div className="eco-title"><AudioLines /> <strong>AI voice agent</strong>
        <button className="eco-sound" type="button" onClick={onSound} aria-label={sound ? "Mute voice demo" : "Enable voice demo sound"} aria-pressed={sound}>
          {sound ? <Volume2 /> : <VolumeX />}
        </button>
      </div>
      <div className="eco-wave">
        {wave.map((height, index) => <i key={index} style={{ height: height + "%" }} />)}
      </div>
      <div className="eco-voice-footer">
        <span className="eco-call"><AudioLines /> {active ? "Call connected" : "Voice ready"}</span>
        <select aria-label="Voice demo language" value={language} onChange={(event) => onLanguage(event.target.value as Language)}>
          {languages.map((code) => <option key={code} value={code}>{languageNames[code]}</option>)}
        </select>
      </div>
    </div>
  );
}

function CrmCard() {
  return (
    <div className="eco-window eco-crm" data-eco="crm" aria-hidden="true">
      <div className="eco-title"><Database /> <strong>CRM</strong><span className="eco-crm-check"><Check /> Synced</span></div>
      <div className="eco-crm-table">
        <div className="eco-crm-head"><span>Lead</span><span>Status</span></div>
        <div className="eco-crm-row">
          <span><UserRound /> New lead</span>
          <span className="eco-crm-status">
            <span className="eco-pending">Awaiting booking</span>
            <span className="eco-confirmed">Appointment confirmed</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export function HeroShowcase() {
  const root = useRef<HTMLDivElement>(null);
  const [sound, setSound] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [language, setLanguage] = useState<Language>("hinglish");
  const preferences = useRef<{ sound: boolean; selected: Language | null; language: Language }>({ sound: false, selected: null, language: "hinglish" });
  const audio = useRef<HTMLAudioElement | null>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  const toggleSound = () => {
    const enabled = !preferences.current.sound;
    preferences.current.sound = enabled;
    setSound(enabled);
    if (!enabled) {
      audio.current?.pause();
      root.current?.dispatchEvent(new Event("eco-mute"));
      return;
    }
    const player = audio.current;
    if (!player) return;
    try {
      if (!audioContext.current && typeof AudioContext !== "undefined") {
        const context = new AudioContext();
        const node = context.createAnalyser();
        node.fftSize = 64;
        context.createMediaElementSource(player).connect(node);
        node.connect(context.destination);
        audioContext.current = context;
        analyser.current = node;
      }
      void audioContext.current?.resume().catch(() => {});
    } catch { /* Native audio remains available when Web Audio is unsupported. */ }
  };

  const selectLanguage = (value: Language) => {
    preferences.current.selected = value;
    preferences.current.language = value;
    setLanguage(value);
  };

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const player = element.querySelector("audio")!;
    player.preload = "none";
    audio.current = player;
    let disposed = false;
    let frame = 0;
    let waiting = false;
    let inView = false;
    let cycle = 0;
    const unavailable = new Set<Language>();
    const visible = () => inView && !document.hidden;
    const bars = [...element.querySelectorAll<HTMLElement>(".eco-wave i")];
    const frequency = new Uint8Array(32);
    const drawAudio = () => {
      if (!waiting || !visible() || player.paused) return;
      analyser.current?.getByteFrequencyData(frequency);
      bars.forEach((bar, index) => {
        const level = analyser.current ? frequency[index % frequency.length] / 255 : 0.3 + 0.25 * Math.sin(performance.now() / 120 + index);
        bar.style.transform = "scaleY(" + Math.max(0.18, level) + ")";
      });
      frame = requestAnimationFrame(drawAudio);
    };
    const media = gsap.matchMedia();
    media.add("all", () => {
      const context = gsap.context(() => {
        const windows = [...element.querySelectorAll<HTMLElement>(".eco-window")];
        const tiles = [...element.querySelectorAll<HTMLElement>(".eco-node")];
        const pending = element.querySelector<HTMLElement>(".eco-pending");
        const confirmed = element.querySelector<HTMLElement>(".eco-confirmed");
        const check = element.querySelector<HTMLElement>(".eco-crm-check");
        const particles = [...element.querySelectorAll<SVGCircleElement>(".eco-particle")];
        gsap.set([...windows, ...tiles], { "--signal": 0 });
        gsap.set(particles, { autoAlpha: 0 });
        gsap.set(bars, { scaleY: 0.4, transformOrigin: "center" });
        gsap.set([confirmed, check], { autoAlpha: 0 });
        gsap.set(pending, { autoAlpha: 1 });

        const master = gsap.timeline({ repeat: -1, paused: true });
        const finishAudio = (completed: boolean) => {
          if (!waiting) return;
          waiting = false;
          cancelAnimationFrame(frame);
          player.pause();
          bars.forEach((bar) => { bar.style.transform = ""; });
          if (completed) {
            setVoiceActive(false);
            particles.forEach((dot) => { dot.style.opacity = "0"; dot.style.visibility = "hidden"; });
            master.time(workflowDeparture, true);
          }
          if (visible()) master.resume();
        };
        const playVoice = () => {
          setVoiceActive(true);
          const currentLanguage = preferences.current.language;
          if (!preferences.current.sound || !visible() || unavailable.has(currentLanguage)) return;
          waiting = true;
          player.src = "/audio/voice-demo-" + currentLanguage + ".mp3";
          void player.play().then(() => {
            if (!waiting || disposed || !visible()) { player.pause(); return; }
            cancelAnimationFrame(frame);
            drawAudio();
          }).catch(() => {
            if (!visible()) return;
            unavailable.add(currentLanguage);
            finishAudio(false);
          });
          master.pause();
        };
        const ended = () => finishAudio(true);
        const failed = () => finishAudio(false);
        const muted = () => finishAudio(false);
        const syncVisibility = () => {
          if (!visible()) {
            master.pause();
            player.pause();
            cancelAnimationFrame(frame);
          } else if (waiting) {
            void player.play().then(() => { cancelAnimationFrame(frame); drawAudio(); }).catch(failed);
          } else master.resume();
        };
        const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; syncVisibility(); });
        observer.observe(element);
        document.addEventListener("visibilitychange", syncVisibility);
        element.addEventListener("eco-mute", muted);
        player.addEventListener("ended", ended);
        player.addEventListener("error", failed);

        const journey = (qualified: boolean) => {
        const timeline = gsap.timeline();
        const scroll = element.querySelector<HTMLElement>(".eco-mini-scroll");
        const sections = [...element.querySelectorAll<HTMLElement>(".eco-mini-section")];
        const fields = [...element.querySelectorAll<HTMLElement>(".eco-mini-field")];
        const notice = element.querySelector<HTMLElement>(".eco-enquiry");
        const submit = element.querySelector<HTMLElement>(".eco-mini-submit");
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const preview = { position: 0 };
        const updatePreview = () => {
          if (!scroll || sections.length !== 4) return;
          if (reducedMotion.matches) { scroll.scrollTop = 0; return; }
          const index = Math.min(2, Math.floor(preview.position));
          const fraction = preview.position - index;
          const max = scroll.scrollHeight - scroll.clientHeight;
          const from = Math.min(max, sections[index].offsetTop);
          const to = Math.min(max, sections[index + 1].offsetTop);
          scroll.scrollTop = from + (to - from) * fraction;
        };
        timeline.set(preview, { position: 0 }, 0);
        timeline.set(scroll, { scrollTop: 0 }, 0);
        timeline.set(fields, { attr: { "data-filled": "false" } }, 0);
        timeline.set(fields.map((field) => field.querySelector(".eco-mini-value")), { clipPath: "inset(0 100% 0 0)" }, 0);
        timeline.set(notice, { autoAlpha: 0 }, 0);
        timeline.set(submit, { scale: 1 }, 0);
        [1.7, 3.3, 4.9].forEach((time, index) => {
          timeline.to(preview, {
            position: index + 1, duration: 1.5, ease: "sine.inOut", onUpdate: updatePreview,
          }, time);
        });
        fields.forEach((field, index) => {
          const time = 6.5 + index * 0.32;
          timeline.set(field, { attr: { "data-filled": "true" } }, time);
          timeline.to(field.querySelector(".eco-mini-value"), {
            clipPath: "inset(0 0% 0 0)", duration: 0.3, ease: "steps(12)",
          }, time);
        });
        timeline.to(submit, { scale: 0.94, duration: 0.12, yoyo: true, repeat: 1 }, 7.5);
        timeline.to(notice, { autoAlpha: 1, duration: 0.25 }, 7.75);
        timeline.call(() => {
          const next = preferences.current.selected ?? languages[cycle++ % languages.length];
          preferences.current.language = next;
          setLanguage(next);
        }, [], 0);
        timeline.call(playVoice, [], voiceArrival);
        timeline.call(() => setVoiceActive(false), [], workflowDeparture);
        const highlight = (target: Element | null, time: number) => {
          if (!target) return;
          timeline.to(target, { "--signal": 1, duration: 0.28, ease: "power2.out" }, time)
            .to(target, { "--signal": 0, duration: 0.5, ease: "power2.inOut" }, cycleDuration - 0.5);
        };
        highlight(element.querySelector('[data-eco="website"]'), 0);
        highlight(element.querySelector('[data-eco="voice"]'), voiceArrival);
        timeline.to(element.querySelector('[data-eco="voice"]'), { "--signal": 0, duration: 0.35 }, workflowDeparture);
        nodes.filter((node) => qualified ? node.id !== "follow" : ["intake", "analysis", "qualify", "follow"].includes(node.id))
          .forEach((node) => highlight(element.querySelector('[data-node="' + node.id + '"]'), node.time + previewDuration));
        if (qualified) highlight(element.querySelector('[data-eco="crm"]'), 15.4 + previewDuration);

        routes.forEach((route, index) => {
          if (qualified ? index === 4 : index > 4) return;
          (["desktop", "mobile"] as const).forEach((layout) => {
            const svg = element.querySelector<SVGSVGElement>(".eco-paths-" + layout);
            const path = svg?.querySelectorAll<SVGPathElement>(".eco-wire")[index];
            const dots = [...(svg?.querySelectorAll<SVGCircleElement>(".eco-particle") ?? [])];
            if (!path || !dots.length) return;
            const travel = { progress: 0 };
            timeline.to(travel, {
              progress: 1, duration: route.duration, ease: "none",
              onUpdate: () => {
                // Both the wire and particle use the same SVG user coordinates.
                const length = path.getTotalLength();
                dots.forEach((dot, particleIndex) => {
                  const progress = (travel.progress - particleIndex * 0.1) / 0.7;
                  const point = path.getPointAtLength(length * Math.max(0, Math.min(1, progress)));
                  dot.setAttribute("r", String(Math.min(2.5, length * 0.06)));
                  dot.setAttribute("cx", String(point.x));
                  dot.setAttribute("cy", String(point.y));
                  const arrivalFade = index === 0 && preferences.current.sound
                    ? Math.max(0, (0.7 - travel.progress) * 30) : 1;
                  const opacity = Math.max(0, Math.min(1, progress * 12, (1 - progress) * 12, arrivalFade));
                  dot.style.opacity = String(opacity);
                  dot.style.visibility = opacity > 0 ? "visible" : "hidden";
                });
              },
              onComplete: () => dots.forEach((dot) => { dot.style.opacity = "0"; dot.style.visibility = "hidden"; }),
            }, route.time + previewDuration);
          });
        });
        bars.forEach((bar, index) => {
          timeline.to(bar, { scaleY: 1, duration: 0.26, repeat: 9, yoyo: true, ease: "sine.inOut" }, voiceArrival + index * 0.025);
        });
        if (qualified) {
          timeline.to(pending, { autoAlpha: 0, duration: 0.25 }, 15.5 + previewDuration)
            .to([confirmed, check], { autoAlpha: 1, duration: 0.4 }, 15.75 + previewDuration)
            .to([confirmed, check], { autoAlpha: 0, duration: 0.5 }, cycleDuration - 0.5)
            .to(pending, { autoAlpha: 1, duration: 0.5 }, cycleDuration - 0.5);
        }
        timeline.to({}, { duration: 0.01 }, cycleDuration - 0.01);
        return timeline;
        };
        master.add(journey(true), 0);
        return () => {
          observer.disconnect();
          document.removeEventListener("visibilitychange", syncVisibility);
          element.removeEventListener("eco-mute", muted);
          player.removeEventListener("ended", ended);
          player.removeEventListener("error", failed);
          cancelAnimationFrame(frame);
        };
      }, element);
      return () => context.revert();
    });
    return () => {
      disposed = true;
      waiting = false;
      media.revert();
      player.pause();
      player.removeAttribute("src");
      player.load();
      audio.current = null;
      void audioContext.current?.close();
      audioContext.current = null;
      analyser.current = null;
    };
  }, []);

  return (
    <div ref={root} className="home-showcase eco">
      <audio preload="none" />
      <div className="eco-canvas">
        <DataPaths layout="desktop" id={id} />
        <DataPaths layout="mobile" id={id} />
        <WebsiteCard />
        <VoiceCard sound={sound} language={language} active={voiceActive} onSound={toggleSound} onLanguage={selectLanguage} />
        {nodes.map(({ id: nodeId, label, icon: Icon, desktop, mobile }) => (
          <div key={nodeId} className={"eco-node eco-node-" + nodeId} data-node={nodeId} aria-hidden="true"
            style={nodePosition({ desktop, mobile })}>
            <span className="eco-tile"><Icon /></span>
            <span className="eco-node-label">{label}</span>
          </div>
        ))}
        <CrmCard />
      </div>
    </div>
  );
}
