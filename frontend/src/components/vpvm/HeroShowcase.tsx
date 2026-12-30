import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { gsap } from "gsap";
import {
  AudioLines, CalendarCheck, Check, Database, Mail, Send, UserRoundCheck, Volume2, VolumeX,
} from "lucide-react";
import { WebsiteCard } from "./HeroWebsitePreview";
import { voiceCaptions } from "./hero-voice-captions";
import "./hero-ecosystem.css";

const languages = ["hinglish", "en", "hi"] as const;
type Language = typeof languages[number];
type VoiceState = "ready" | "live" | "done";
const languageNames = { en: "English", hi: "Hindi", hinglish: "Hinglish" };
const voiceFiles: Record<Language, string> = {
  en: "/audio/voice-demo-en.mp3",
  hi: "/audio/voice-demo-hi.mp3",
  hinglish: "/audio/voice-demo-hinglish.mp3",
};
const mutedPreferenceKey = "vpvm-voice-muted";
const nodes = [
  { id: "enquiry", label: "Enquiry", icon: Mail },
  { id: "qualify", label: "Qualify", icon: UserRoundCheck },
  { id: "book", label: "Book", icon: CalendarCheck },
  { id: "notify", label: "Notify", icon: Send },
  { id: "sync", label: "CRM sync", icon: Database },
] as const;

// The same geometry drives both the visible wires and the travelling particles.
const routes = [
  { desktop: "M370 135 H470", mobile: "M180 245 V280", at: 6.65, duration: 1.15 },
  { desktop: "M590 246 V266 Q590 280 576 280 H74 Q60 280 60 294 V310", mobile: "M180 470 V488 Q180 500 168 500 H48 Q36 500 36 512 V530", at: 12, duration: 1.1 },
  { desktop: "M87 337 H183", mobile: "M54 548 H90", at: 13.1, duration: 1 },
  { desktop: "M237 337 H333", mobile: "M126 548 H162", at: 14.1, duration: 1 },
  { desktop: "M387 337 H483", mobile: "M198 548 H234", at: 15.1, duration: 1 },
  { desktop: "M537 337 H633", mobile: "M270 548 H306", at: 16.1, duration: 1 },
  { desktop: "M660 394 V420 Q660 434 646 434 H588 Q574 434 574 448 V450", mobile: "M324 590 V622 Q324 636 310 636 H300 Q288 636 288 650 V660", at: 17.1, duration: 1.3 },
] as const;
const voiceStart = 7.8;
const voiceEnd = 12;
const cycleEnd = 21.6;
const wave = [20, 38, 26, 54, 75, 42, 91, 61, 35, 79, 49, 96, 65, 39, 75, 46, 28, 53, 33, 19];

function DataPaths({ layout }: { layout: "desktop" | "mobile" }) {
  return (
    <svg className={"eco-paths eco-paths-" + layout}
      viewBox={layout === "desktop" ? "0 0 720 600" : "0 0 360 770"}
      preserveAspectRatio="none" aria-hidden="true">
      {routes.map((route, index) => (
        <g key={index}>
          <path className="eco-wire" d={route[layout]} />
          <path className="eco-wire-progress" d={route[layout]} pathLength="1" />
        </g>
      ))}
      {[0, 1, 2, 3].map((n) => <circle key={n} className="eco-particle" cx="0" cy="0" r="2.5" />)}
    </svg>
  );
}

function VoiceCard({ sound, language, status, caption, onSound, onLanguage }: {
  sound: boolean; language: Language; status: VoiceState; caption: string;
  onSound: () => void; onLanguage: (value: Language) => void;
}) {
  return (
    <div className="eco-window eco-voice" data-eco="voice">
      <div className="eco-title"><AudioLines /><strong>AI voice agent</strong>
        <button className="eco-sound" type="button" onClick={onSound}
          aria-label={sound ? "Mute voice demo" : "Enable voice demo sound"} aria-pressed={sound}>
          {sound ? <Volume2 /> : <VolumeX />}
        </button>
      </div>
      <div className="eco-wave" aria-hidden="true">
        {wave.map((height, index) => <i key={index} style={{ height: height + "%" }} />)}
      </div>
      <div className="eco-caption" lang={language === "en" ? "en" : "hi"}>{caption}</div>
      <div className="eco-voice-footer">
        <span className={"eco-call is-" + status}><i />{status === "ready" ? "Ready" : status === "live" ? "Live" : "Done"}</span>
        <select aria-label="Voice demo language" value={language} onChange={(event) => onLanguage(event.target.value as Language)}>
          {languages.map((code) => <option key={code} value={code}>{languageNames[code]}</option>)}
        </select>
      </div>
    </div>
  );
}

function CrmCard() {
  return (
    <div className="eco-window eco-crm" data-eco="crm" data-state="ready" aria-hidden="true">
      <div className="eco-title"><Database /><strong>CRM</strong></div>
      <div className="eco-crm-row">
        <span><small>Customer</small><b>Alex Morgan</b></span>
        <span><small>Service</small><b>Website development</b></span>
        <span className="eco-crm-status"><small>Booking status</small>
          <b className="eco-status-ready">Awaiting enquiry</b>
          <b className="eco-status-progress">In progress</b>
          <b className="eco-status-done"><Check /> Confirmed</b>
        </span>
      </div>
    </div>
  );
}

export function HeroShowcase() {
  const root = useRef<HTMLDivElement>(null);
  const [sound, setSound] = useState(true);
  const [language, setLanguage] = useState<Language>("hinglish");
  const [status, setStatus] = useState<VoiceState>("ready");
  const [caption, setCaption] = useState("Waiting for an enquiry");
  const preferences = useRef<{ sound: boolean; language: Language }>({
    sound: true, language: "hinglish",
  });
  const audio = useRef<HTMLAudioElement | null>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);

  const prepareAudio = useCallback(() => {
    if (!audio.current) return;
    try {
      if (!audioContext.current && typeof AudioContext !== "undefined") {
        const context = new AudioContext();
        const node = context.createAnalyser();
        node.fftSize = 64;
        context.createMediaElementSource(audio.current).connect(node);
        node.connect(context.destination);
        audioContext.current = context;
        analyser.current = node;
      }
      void audioContext.current?.resume().catch(() => {});
    } catch { /* Native audio is still available without Web Audio. */ }
  }, []);

  const toggleSound = () => {
    const enabled = !preferences.current.sound;
    preferences.current.sound = enabled;
    setSound(enabled);
    try { localStorage.setItem(mutedPreferenceKey, String(!enabled)); } catch { /* Storage may be unavailable. */ }
    if (audio.current) audio.current.muted = !enabled;
    if (!enabled) {
      audio.current?.pause();
      root.current?.dispatchEvent(new Event("eco-mute"));
      return;
    }
    prepareAudio();
    root.current?.dispatchEvent(new Event("eco-unmute"));
  };
  const selectLanguage = (value: Language) => {
    if (preferences.current.language === value) return;
    preferences.current.language = value;
    setLanguage(value);
    root.current?.dispatchEvent(new Event("eco-language"));
  };

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const player = element.querySelector("audio")!;
    audio.current = player;
    try {
      preferences.current.sound = localStorage.getItem(mutedPreferenceKey) !== "true";
    } catch { /* Default to unmuted when storage is unavailable. */ }
    player.muted = !preferences.current.sound;
    setSound(preferences.current.sound);
    const bars = [...element.querySelectorAll<HTMLElement>(".eco-wave i")];
    const fields = [...element.querySelectorAll<HTMLElement>(".eco-mini-field")];
    const sections = [...element.querySelectorAll<HTMLElement>(".eco-mini-section")];
    const scroll = element.querySelector<HTMLElement>(".eco-mini-scroll")!;
    const submit = element.querySelector<HTMLElement>(".eco-mini-submit")!;
    const cursor = element.querySelector<HTMLElement>(".eco-mini-cursor")!;
    const crm = element.querySelector<HTMLElement>(".eco-crm")!;
    const tiles = [...element.querySelectorAll<HTMLElement>(".eco-node")];
    let disposed = false;
    let inView = false;
    let waiting = false;
    let voiceLive = false;
    let frame = 0;
    let playbackGeneration = 0;
    let playbackBlocked = false;
    let lastCaption = "";
    const unavailable = new Set<Language>();
    const frequency = new Uint8Array(32);
    const visible = () => inView && !document.hidden;
    const showCaption = (time: number) => {
      const lines = voiceCaptions[preferences.current.language];
      const line = lines.find((item) => time >= item.start && time < item.end);
      const next = line?.text ?? "";
      if (next !== lastCaption) { lastCaption = next; setCaption(next); }
    };
    const drawAudio = () => {
      if (!waiting || !visible() || player.paused) return;
      analyser.current?.getByteFrequencyData(frequency);
      bars.forEach((bar, index) => {
        const level = analyser.current ? frequency[index % frequency.length] / 255 : 0.4 + 0.25 * Math.sin(performance.now() / 120 + index);
        bar.style.transform = "scaleY(" + Math.max(0.15, level) + ")";
      });
      showCaption(player.currentTime);
      frame = requestAnimationFrame(drawAudio);
    };
    const context = gsap.context(() => {
      const master = gsap.timeline({ repeat: -1, paused: true });
      const pausePlayer = () => {
        // Invalidate pending play() promises before changing or pausing the source.
        playbackGeneration += 1;
        cancelAnimationFrame(frame);
        player.pause();
      };
      const loadLanguage = () => {
        pausePlayer();
        const source = voiceFiles[preferences.current.language];
        if (player.getAttribute("src") !== source) {
          player.preload = "metadata";
          player.src = source;
          player.load();
        } else {
          player.currentTime = 0;
        }
      };
      const reportFailure = () => {
        const lang = preferences.current.language;
        if (!unavailable.has(lang)) {
          unavailable.add(lang);
          console.error("Unable to play " + voiceFiles[lang]);
        }
      };
      const finishAudio = (completed: boolean) => {
        if (!waiting) return;
        waiting = false;
        pausePlayer();
        if (completed) {
          voiceLive = false;
          master.time(voiceEnd, true);
          setStatus("done");
          setCaption("Conversation complete");
          lastCaption = "Conversation complete";
        }
        if (visible()) master.resume();
      };
      const resumeAudio = () => {
        if (!waiting || !visible()) return;
        const generation = ++playbackGeneration;
        void player.play().then(() => {
          if (disposed || generation !== playbackGeneration || !waiting || !visible()) return;
          playbackBlocked = false;
          cancelAnimationFrame(frame);
          drawAudio();
        }).catch((error: unknown) => {
          if (disposed || generation !== playbackGeneration || !waiting || !visible()) return;
          if (error instanceof DOMException && error.name === "NotAllowedError") {
            playbackBlocked = true;
          } else reportFailure();
          finishAudio(false);
        });
      };
      const playVoice = () => {
        if (voiceLive) return;
        voiceLive = true;
        setStatus("live");
        const lang = preferences.current.language;
        if (!preferences.current.sound || unavailable.has(lang) || !visible()) return;
        loadLanguage();
        showCaption(0);
        waiting = true;
        master.pause();
        resumeAudio();
      };
      const ended = () => {
        if (player.ended) finishAudio(true);
      };
      const failed = () => {
        if (!player.error) return;
        reportFailure();
        finishAudio(false);
      };
      const muted = () => finishAudio(false);
      const restartVoice = () => {
        waiting = false;
        loadLanguage();
        if (!voiceLive) return;
        master.pause();
        // Rewind only the voice phase, leaving the website and workflow intact.
        master.time(voiceStart + 0.001, true);
        setStatus("live");
        showCaption(0);
        if (preferences.current.sound && !unavailable.has(preferences.current.language)) {
          waiting = true;
          resumeAudio();
        } else if (visible()) master.resume();
      };
      const unmuted = () => {
        if (voiceLive && !waiting && !unavailable.has(preferences.current.language)) restartVoice();
      };
      // Browsers may block audible autoplay until a trusted user activation.
      // Retry the current voice phase when possible, or play on the next cycle.
      const activateSound = (event: Event) => {
        if (!event.isTrusted || !preferences.current.sound) return;
        if (event instanceof KeyboardEvent &&
          (event.altKey || event.ctrlKey || event.metaKey || event.key === "Escape" || event.key === "Shift")) return;
        if (event instanceof PointerEvent &&
          (event.button !== 0 || (event.type === "pointerdown" && event.pointerType !== "mouse") ||
            (event.type === "pointerup" && event.pointerType === "mouse"))) return;
        prepareAudio();
        if (playbackBlocked) {
          playbackBlocked = false;
          if (voiceLive && !waiting && !unavailable.has(preferences.current.language)) restartVoice();
        }
      };
      const syncVisibility = () => {
        if (!visible()) {
          master.pause();
          pausePlayer();
        } else if (waiting) resumeAudio();
        else master.resume();
      };
      const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; syncVisibility(); });
      observer.observe(element);
      document.addEventListener("visibilitychange", syncVisibility);
      document.addEventListener("pointerdown", activateSound);
      document.addEventListener("pointerup", activateSound);
      document.addEventListener("keydown", activateSound);
      element.addEventListener("eco-mute", muted);
      element.addEventListener("eco-unmute", unmuted);
      element.addEventListener("eco-language", restartVoice);
      player.addEventListener("ended", ended);
      player.addEventListener("error", failed);

      const reset = () => {
        voiceLive = false;
        setStatus("ready");
        lastCaption = "Waiting for an enquiry";
        setCaption(lastCaption);
      };
      master.call(reset, [], 0);
      master.set(scroll, { scrollTop: 0 }, 0);
      master.set(fields, { attr: { "data-filled": "false" } }, 0);
      master.set(fields.map((field) => field.querySelector(".eco-mini-value")), { clipPath: "inset(0 100% 0 0)" }, 0);
      master.set(submit, { attr: { "data-sent": "false" }, scale: 1 }, 0);
      master.set(cursor, { autoAlpha: 0, x: 24, y: 15 }, 0);
      master.set(tiles, { "--done": 0 }, 0);
      master.set(crm, { attr: { "data-state": "ready" } }, 0);
      const preview = { position: 0 };
      const updatePreview = () => {
        if (sections.length !== 4) return;
        const index = Math.min(2, Math.floor(preview.position));
        const fraction = preview.position - index;
        const max = scroll.scrollHeight - scroll.clientHeight;
        const from = Math.min(max, sections[index].offsetTop);
        const to = Math.min(max, sections[index + 1].offsetTop);
        scroll.scrollTop = from + (to - from) * fraction;
      };
      [0.6, 2, 3.4].forEach((at, index) => {
        master.to(preview, { position: index + 1, duration: 1.3, ease: "sine.inOut", onUpdate: updatePreview }, at);
      });
      fields.forEach((field, index) => {
        const at = 4.8 + index * 0.4;
        master.set(field, { attr: { "data-filled": "true" } }, at);
        master.to(field.querySelector(".eco-mini-value"), { clipPath: "inset(0 0% 0 0)", duration: 0.35, ease: "steps(12)" }, at);
      });
      master.to(cursor, { autoAlpha: 1, x: 0, y: 0, duration: 0.55, ease: "power2.inOut" }, 5.8);
      master.to(submit, { scale: 0.94, duration: 0.12, repeat: 1, yoyo: true }, 6.4);
      master.set(submit, { attr: { "data-sent": "true" } }, 6.65);
      master.to(cursor, { autoAlpha: 0, duration: 0.2 }, 6.7);
      master.call(playVoice, [], voiceStart);
      const silent = { progress: 0 };
      master.to(silent, {
        progress: 1, duration: voiceEnd - voiceStart, ease: "none",
        onUpdate: () => {
          if (waiting) return;
          const lines = voiceCaptions[preferences.current.language];
          showCaption(silent.progress * (lines.at(-1)?.end ?? 1));
          bars.forEach((bar, index) => {
            bar.style.transform = "scaleY(" + (0.35 + 0.3 * Math.sin(silent.progress * 90 + index * 1.7)) + ")";
          });
        },
      }, voiceStart);
      master.call(() => {
        voiceLive = false;
        setStatus("done");
        lastCaption = "Conversation complete";
        setCaption(lastCaption);
        bars.forEach((bar) => { bar.style.transform = ""; });
      }, [], voiceEnd);
      master.set(crm, { attr: { "data-state": "progress" } }, voiceStart);
      tiles.forEach((tile, index) => {
        master.to(tile, { "--done": 1, duration: 0.25, ease: "power2.out" }, routes[index + 1].at + routes[index + 1].duration);
      });
      routes.forEach((route, index) => {
        (["desktop", "mobile"] as const).forEach((layout) => {
          const svg = element.querySelector<SVGSVGElement>(".eco-paths-" + layout)!;
          const path = svg.querySelectorAll<SVGPathElement>(".eco-wire")[index];
          const progressPath = svg.querySelectorAll<SVGPathElement>(".eco-wire-progress")[index];
          const dots = [...svg.querySelectorAll<SVGCircleElement>(".eco-particle")];
          const travel = { progress: 0 };
          master.set(progressPath, { strokeDashoffset: 1 }, 0);
          master.to(progressPath, { strokeDashoffset: 0, duration: route.duration * 0.7, ease: "none" }, route.at);
          master.to(travel, {
            progress: 1, duration: route.duration, ease: "none",
            onUpdate: () => {
              if (!svg.getClientRects().length) return;
              const length = path.getTotalLength();
              dots.forEach((dot, n) => {
                const p = travel.progress * 1.3 - n * 0.1;
                const point = path.getPointAtLength(length * Math.max(0, Math.min(1, p)));
                dot.setAttribute("r", String(Math.min(2.5, length * 0.035)));
                dot.setAttribute("cx", String(point.x));
                dot.setAttribute("cy", String(point.y));
                const opacity = Math.max(0, Math.min(1, p * 15, (1 - p) * 15));
                dot.style.opacity = String(opacity);
              });
            },
            onComplete: () => dots.forEach((dot) => { dot.style.opacity = "0"; }),
          }, route.at);
        });
      });
      master.set(crm, { attr: { "data-state": "done" } }, 18.4);
      master.to({}, { duration: 0.01 }, cycleEnd - 0.01);
      return () => {
        observer.disconnect();
        document.removeEventListener("visibilitychange", syncVisibility);
        document.removeEventListener("pointerdown", activateSound);
        document.removeEventListener("pointerup", activateSound);
        document.removeEventListener("keydown", activateSound);
        element.removeEventListener("eco-mute", muted);
        element.removeEventListener("eco-unmute", unmuted);
        element.removeEventListener("eco-language", restartVoice);
        player.removeEventListener("ended", ended);
        player.removeEventListener("error", failed);
      };
    }, element);
    return () => {
      disposed = true;
      waiting = false;
      cancelAnimationFrame(frame);
      context.revert();
      player.pause();
      player.removeAttribute("src");
      player.load();
      audio.current = null;
      void audioContext.current?.close();
      audioContext.current = null;
      analyser.current = null;
    };
  }, [prepareAudio]);

  return (
    <div ref={root} className="home-showcase eco">
      <audio preload="none" />
      <div className="eco-canvas">
        <DataPaths layout="desktop" />
        <DataPaths layout="mobile" />
        <WebsiteCard />
        <VoiceCard sound={sound} language={language} status={status} caption={caption}
          onSound={toggleSound} onLanguage={selectLanguage} />
        {nodes.map(({ id, label, icon: Icon }, index) => (
          <div key={id} className="eco-node" data-node={id} aria-hidden="true"
            style={{ "--node-index": index } as CSSProperties}>
            <span className="eco-tile"><Icon /><span className="eco-node-check"><Check /></span></span>
            <span className="eco-node-label">{label}</span>
          </div>
        ))}
        <CrmCard />
      </div>
    </div>
  );
}
