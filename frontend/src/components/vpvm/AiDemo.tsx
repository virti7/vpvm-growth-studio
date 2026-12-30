import { useEffect, useRef, useState, type RefObject } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-viewport";

const ticks = [
  "Answers common questions the moment they are asked",
  "Captures the name, number and need of every visitor",
  "Books trials, calls and appointments without you",
  "Hands every lead to you with the full conversation",
];

type Line = { type: "in" | "out"; text: string } | { type: "lead" };

const script: Line[] = [
  { type: "out", text: "Hi, do you have a trial class this Saturday?" },
  { type: "in", text: "Yes, we have 8:00 AM and 10:30 AM. Which one works for you?" },
  { type: "out", text: "10:30 works. Mera naam Riya hai." },
  {
    type: "in",
    text: "Booked, Riya. Saturday, 10:30 AM. I have sent the details to your WhatsApp.",
  },
  { type: "lead" },
];

function AppointmentCard() {
  return (
    <div className="lead">
      <b>Appointment confirmed</b>
      <br />
      Riya · Trial class · Sat 10:30 AM
    </div>
  );
}

export function AiDemo({ anchorRef }: { anchorRef?: RefObject<HTMLElement | null> }) {
  const reduced = usePrefersReducedMotion();
  const msgsRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const section = msgsRef.current?.closest("section");
    if (!section) return;

    let visible = false;
    let started = false;
    let timer = 0;
    let index = 0;
    let pending: (() => void) | null = null;
    let remaining = 0;
    let due = 0;

    const resume = () => {
      if (!visible || !pending || timer) return;
      due = performance.now() + remaining;
      timer = window.setTimeout(() => {
        timer = 0;
        const callback = pending;
        pending = null;
        callback?.();
      }, remaining);
    };
    const schedule = (callback: () => void, delay: number) => {
      window.clearTimeout(timer);
      timer = 0;
      pending = callback;
      remaining = delay;
      resume();
    };

    const reveal = () => {
      setTyping(false);
      index += 1;
      // Show the confirmation alongside the final assistant response.
      if (script[index]?.type === "lead") index += 1;
      setShown(index);
      if (index >= script.length) schedule(restart, 4000);
      else scheduleNext();
    };
    const scheduleNext = () => {
      if (script[index].type === "in") {
        schedule(() => {
          setTyping(true);
          schedule(reveal, 550);
        }, 750);
      } else {
        schedule(reveal, 1300);
      }
    };
    const restart = () => {
      index = 1;
      setShown(1);
      setTyping(false);
      scheduleNext();
    };
    const start = () => {
      if (started) return;
      started = true;
      schedule(reveal, 250);
    };

    if (!("IntersectionObserver" in window)) {
      visible = true;
      start();
      return () => window.clearTimeout(timer);
    }
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const nextVisible = entry.isIntersecting;
        if (visible && !nextVisible && timer) {
          remaining = Math.max(0, due - performance.now());
          window.clearTimeout(timer);
          timer = 0;
        }
        visible = nextVisible;
        if (!started && entry.intersectionRatio >= 0.15) start();
        else resume();
      },
      { threshold: [0, 0.15] }
    );
    io.observe(section);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [reduced]);

  return (
    <section className="sec demo" id="demo" ref={anchorRef}>
      <div className="wrap demo-grid">
        <div className="rv">
          <span className="eyebrow">See it work</span>
          <h2 className="vp-type-section h2">
            A receptionist that <mark className="vp-type-marker">never sleeps.</mark>
          </h2>
          <p className="sub">
            Our AI chat and voice agents answer questions, qualify leads and book appointments on
            your website and on WhatsApp, in English, Hindi and Hinglish.
          </p>
          <ul className="ticks">
            {ticks.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <div className="phone rv" style={{ "--i": 2 } as React.CSSProperties}>
          <div className="phone-top">
            <span className="avatar">V</span>
            <div>
              <b>Your AI Assistant</b>
              <small>Intelligent support, built around your business.</small>
            </div>
          </div>
          <div className="msgs" ref={msgsRef}>
            {script.map((line, i) => {
              const revealed = reduced || i < shown;
              return (
                <div className="demo-message" key={i}>
                  <div className={revealed ? "show" : "demo-hidden"} aria-hidden={!revealed}>
                    {line.type === "lead" ? (
                      <AppointmentCard />
                    ) : (
                      <p className={`m ${line.type}`}>{line.text}</p>
                    )}
                  </div>
                  {line.type === "in" && typing && i === shown && !reduced && (
                    <div className="typing on" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
