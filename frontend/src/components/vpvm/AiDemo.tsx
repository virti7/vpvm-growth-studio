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

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function LeadCard() {
  return (
    <div className="lead">
      <b>New lead</b>
      <br />
      Riya · Trial class · Sat 10:30 AM
      <br />
      Saved and sent to the studio owner
    </div>
  );
}

export function AiDemo({ anchorRef }: { anchorRef?: RefObject<HTMLElement | null> }) {
  const reduced = usePrefersReducedMotion();
  const msgsRef = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  const [shown, setShown] = useState(script.length);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const msgs = msgsRef.current;
    if (!msgs) return;

    let running = false;
    let visible = false;
    let visibleResolve: (() => void) | null = null;
    let playTimer = 0;
    let typingTimer = 0;

    const onScreen = () => {
      const top = msgs.getBoundingClientRect().top;
      if (top <= window.innerHeight) setArmed(true);
      else setShown(script.length);
    };
    onScreen();

    const play = async () => {
      if (running) return;
      running = true;
      setArmed(true);
      setShown(0);
      await sleep(500);
      for (let n = 0; n < script.length; n++) {
        if (!visible) break;
        const line = script[n];
        if (line.type === "in") {
          await new Promise<void>((resolve) => {
            setTyping(true);
            typingTimer = window.setTimeout(resolve, 950);
          });
          setTyping(false);
        } else {
          await sleep(650);
        }
        setShown(n + 1);
        await sleep(1100);
      }
      setTyping(false);
      if (visible) {
        await new Promise<void>((resolve) => {
          visibleResolve = resolve;
          playTimer = window.setTimeout(() => {
            visibleResolve = null;
            resolve();
          }, 5200);
        });
      }
      running = false;
      if (visible) void play();
      else {
        setArmed(false);
        setShown(script.length);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        if (visible) void play();
        else {
          visibleResolve?.();
          visibleResolve = null;
        }
      },
      { threshold: 0.35 },
    );
    io.observe(msgs);
    window.addEventListener("resize", onScreen);

    return () => {
      io.disconnect();
      window.removeEventListener("resize", onScreen);
      window.clearTimeout(playTimer);
      window.clearTimeout(typingTimer);
      visibleResolve?.();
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
              <b>Studio Assistant</b>
              <small>Example flow for a fitness studio</small>
            </div>
          </div>
          <div className={armed ? "msgs armed" : "msgs"} ref={msgsRef}>
            {script.map((line, i) => {
              if (armed && i >= shown) {
                return line.type === "in" ? (
                  <div
                    className={`typing${typing && i === shown ? " on" : ""}`}
                    key={i}
                    aria-hidden="true"
                  >
                    <i />
                    <i />
                    <i />
                  </div>
                ) : null;
              }
              if (line.type === "lead") {
                return (
                  <div className="show lead" key={i}>
                    <LeadCard />
                  </div>
                );
              }
              return (
                <p className={`show m ${line.type}`} key={i}>
                  {line.text}
                </p>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
