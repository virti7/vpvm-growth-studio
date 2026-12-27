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
  const [shown, setShown] = useState(script.length);
  const [typing, setTyping] = useState(false);
  const [ending, setEnding] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const msgs = msgsRef.current;
    if (!msgs) return;

    let active = false;
    let timer = 0;
    let index = 0;

    const schedule = (callback: () => void, delay: number) => {
      timer = window.setTimeout(callback, delay);
    };
    const reveal = () => {
      setTyping(false);
      index += 1;
      setShown(index);
      schedule(next, 1100);
    };
    const next = () => {
      if (index >= script.length) {
        schedule(() => {
          setEnding(true);
          schedule(play, 350);
        }, 5200);
      } else if (script[index].type === "in") {
        setTyping(true);
        schedule(reveal, 950);
      } else {
        schedule(reveal, 650);
      }
    };
    const play = () => {
      index = 0;
      setEnding(false);
      setShown(0);
      setTyping(false);
      schedule(next, 500);
    };

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0].isIntersecting;
        if (visible === active) return;
        active = visible;
        window.clearTimeout(timer);
        if (visible) play();
        else {
          setEnding(false);
          setTyping(false);
          setShown(script.length);
        }
      },
      { threshold: 0.35 },
    );
    io.observe(msgs);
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
          <h2 className="h2">
            A receptionist that <em>never sleeps.</em>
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
          <div className={ending ? "msgs is-ending" : "msgs"} ref={msgsRef}>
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
