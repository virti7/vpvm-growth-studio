import { useEffect, useRef, useState } from "react";
import { AudioLines, Play, Square } from "lucide-react";
import type { PreviewProps } from "./types";

const files = {
  Hinglish: "/audio/voice-demo-hinglish.mp3",
  English: "/audio/voice-demo-en.mp3",
  Hindi: "/audio/voice-demo-hi.mp3",
} as const;
type Language = keyof typeof files;
const bars = [18, 30, 44, 25, 55, 78, 40, 68, 94, 58, 38, 74, 48, 82, 52, 30, 46, 22, 15];

export default function VoicePreview({ visible, onListening }: PreviewProps) {
  const player = useRef<HTMLAudioElement>(null);
  const wave = useRef<HTMLDivElement>(null);
  const context = useRef<AudioContext | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const [language, setLanguage] = useState<Language>("Hinglish");
  const [status, setStatus] = useState<"Ready" | "Speaking" | "Completed">("Ready");
  const [error, setError] = useState(false);
  const resume = useRef(false);

  useEffect(() => {
    const audio = player.current;
    return () => {
      audio?.pause();
      void context.current?.close().catch(() => {});
      context.current = null;
      analyser.current = null;
      onListening(false);
    };
  }, [onListening]);

  useEffect(() => {
    const audio = player.current;
    if (!audio) return;
    if (!visible && !audio.paused) {
      resume.current = true;
      audio.pause();
    } else if (visible && resume.current) {
      resume.current = false;
      void audio.play().catch(() => setError(true));
    }
  }, [visible]);

  useEffect(() => {
    if (status !== "Speaking" || !visible) return;
    let frame = 0;
    const levels = new Uint8Array(32);
    const draw = () => {
      if (analyser.current && wave.current) {
        analyser.current.getByteFrequencyData(levels);
        wave.current.querySelectorAll<HTMLElement>("i").forEach((bar, index) => {
          bar.style.transform = "scaleY(" + Math.max(.16, levels[index % levels.length] / 255) + ")";
        });
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    const element = wave.current;
    return () => {
      cancelAnimationFrame(frame);
      element?.querySelectorAll<HTMLElement>("i").forEach((bar) => { bar.style.transform = ""; });
    };
  }, [status, visible]);

  const play = () => {
    const audio = player.current;
    if (!audio || !visible) return;
    setError(false);
    audio.muted = false;
    try {
      if (!context.current && typeof AudioContext !== "undefined") {
        const ctx = new AudioContext();
        const node = ctx.createAnalyser();
        node.fftSize = 64;
        ctx.createMediaElementSource(audio).connect(node);
        node.connect(ctx.destination);
        context.current = ctx;
        analyser.current = node;
      }
      void context.current?.resume().catch(() => {});
    } catch { /* Native audio remains available if analysis is unsupported. */ }
    void audio.play().catch(() => { setError(true); onListening(false); });
  };
  const toggle = () => {
    const audio = player.current;
    if (!audio) return;
    if (!audio.paused) { resume.current = false; audio.pause(); setStatus("Ready"); }
    else { if (audio.ended) audio.currentTime = 0; play(); }
  };
  const select = (value: Language) => {
    const audio = player.current;
    if (!audio) return;
    const wasPlaying = !audio.paused;
    audio.pause();
    audio.src = files[value];
    audio.load();
    setLanguage(value);
    setStatus("Ready");
    setError(false);
    if (wasPlaying) play();
  };

  return (
    <div className="sp-voice">
      <div className="sp-ui-header"><span className="sp-icon"><AudioLines /></span><b>AI voice agent</b><small>{status}</small></div>
      <div className={"sp-voice-wave" + (status === "Speaking" && !analyser.current ? " sp-wave-fallback" : "")} ref={wave} aria-hidden="true">
        {bars.map((height, index) => <i className="sp-animate" key={index} style={{ height: height + "%", animationDelay: index * -.07 + "s" }} />)}
      </div>
      <div className="sp-voice-controls">
        <button type="button" onClick={toggle}>{status === "Speaking" ? <Square /> : <Play />} {status === "Speaking" ? "Stop audio" : "Play audio"}</button>
        <select aria-label="Voice demo language" value={language} onChange={(event) => select(event.target.value as Language)}>
          {Object.keys(files).map((name) => <option key={name}>{name}</option>)}
        </select>
      </div>
      {error && <span role="status" className="sp-voice-error">Audio unavailable. Please try another language.</span>}
      <audio ref={player} src={files.Hinglish} preload="none" muted
        onPlay={() => { setStatus("Speaking"); onListening(true); }}
        onPause={() => onListening(false)}
        onEnded={() => { setStatus("Completed"); onListening(false); }}
        onError={() => { setError(true); setStatus("Ready"); onListening(false); }} />
    </div>
  );
}
