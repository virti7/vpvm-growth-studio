import { useEffect, useMemo } from "react";
import { useRouterState } from "@tanstack/react-router";
import { motion, useReducedMotion, useSpring } from "framer-motion";
import "./interactive-background.css";
import { MidnightAtmosphere } from "./MidnightAtmosphere";

type Light = readonly [x: number, y: number, intensity: number];
type Lighting = readonly [purple: Light, lime: Light, gold: Light];

// Positions are relative to the viewport. Adjacent sections interpolate between
// these settings as they pass through the reading area.
const lighting = {
  hero: [[0.12, 0.9, 0.8], [0.91, 0.48, 0.9], [0.8, 0.8, 0.25]],
  assistant: [[0.72, 0.48, 0.95], [0.05, 0.9, 0.12], [0.9, 0.9, 0.1]],
  work: [[0.02, 0.52, 0.55], [0.98, 0.85, 0.12], [0.8, 0.1, 0.1]],
  services: [[0.12, 0.35, 0.75], [0.85, 0.65, 0.35], [0.94, 0.2, 0.7]],
  process: [[0.08, 0.25, 0.7], [0.9, 0.85, 0.2], [0.9, 0.5, 0.85]],
  proof: [[0.05, 0.9, 0.2], [0.95, 0.15, 0.15], [0.8, 0.85, 0.7]],
  about: [[0.15, 0.4, 0.8], [0.9, 0.65, 0.7], [0.75, 0.95, 0.15]],
  contact: [[0.88, 0.25, 0.5], [0.05, 0.9, 0], [0.9, 0.9, 0]],
  neutral: [[0.1, 0.8, 0], [0.9, 0.5, 0], [0.9, 0.8, 0]],
} as const satisfies Record<string, Lighting>;

type LightingName = keyof typeof lighting;

const sections: readonly [selector: string, name: LightingName][] = [
  [".home-hero", "hero"],
  [".demo", "assistant"],
  ["#work, .work-index, .insights, .case-hero, .case-body, .case-shots, .article", "work"],
  [".bento-services, .svc-hero, .svc-section, .svc-cta-wrap", "services"],
  [".process-showcase, .proc-hero, .proc-sec", "process"],
  [".proof-redesign, .why", "proof"],
  [".about-hero, .story", "about"],
  [".home-contact, .contact-page-sec, .about-cta, .case-cta-band", "contact"],
  [".foot", "neutral"],
];

function useAmbientLight() {
  const spring = { stiffness: 38, damping: 24, mass: 1 };
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);
  const opacity = useSpring(0, spring);
  return useMemo(() => ({ x, y, opacity }), [x, y, opacity]);
}

export function InteractiveBackground() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const reduced = useReducedMotion();
  const purple = useAmbientLight();
  const lime = useAmbientLight();
  const gold = useAmbientLight();

  useEffect(() => {
    let frame = 0;
    let stops: { element: HTMLElement; name: LightingName; position: number }[] = [];
    let initialized = false;
    const root = document.querySelector(".vpvm");

    const collect = () => {
      if (!root) return;
      const found = new Map<HTMLElement, LightingName>();
      for (const [selector, name] of sections) {
        root.querySelectorAll<HTMLElement>(selector).forEach((element) => found.set(element, name));
      }
      root.querySelectorAll<HTMLElement>("main section").forEach((element) => {
        if (!found.has(element)) found.set(element, "work");
      });
      stops = [...found].sort(([a], [b]) =>
        a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
      ).map(([element, name]) => {
        const rect = element.getBoundingClientRect();
        return { element, name, position: window.scrollY + rect.top + Math.min(rect.height * .3, window.innerHeight * .35) };
      });
    };

    const update = () => {
      frame = 0;
      if (document.documentElement.dataset.theme === "dark") return;
      if (!stops.length) collect();
      const width = window.innerWidth;
      const height = window.innerHeight;
      const readingLine = height * 0.4;
      const scrollY = window.scrollY;
      const anchors = stops.map(({ position, name }) => ({ y: position - scrollY, name }));
      let current = anchors[0]?.name ?? "neutral";
      let next = current;
      let progress = 0;
      for (let index = 0; index < anchors.length; index++) {
        if (anchors[index].y > readingLine) break;
        current = anchors[index].name;
        const following = anchors[index + 1];
        next = following?.name ?? current;
        progress = following
          ? Math.max(0, Math.min(1, (readingLine - anchors[index].y) / Math.max(1, following.y - anchors[index].y)))
          : 0;
      }
      const eased = reduced ? 0 : progress * progress * (3 - 2 * progress);
      [purple, lime, gold].forEach((light, index) => {
        const from = lighting[current][index];
        const to = lighting[next][index];
        const values = from.map((value, axis) => value + (to[axis] - value) * eased);
        const set = !initialized || reduced
          ? (value: number, axis: "x" | "y" | "opacity") => light[axis].jump(value)
          : (value: number, axis: "x" | "y" | "opacity") => light[axis].set(value);
        set(values[0] * width, "x");
        set(values[1] * height, "y");
        set(values[2], "opacity");
      });
      initialized = true;
    };
    const schedule = () => {
      if (document.documentElement.dataset.theme === "dark") return;
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const onResize = () => {
      if (document.documentElement.dataset.theme !== "dark") { collect(); schedule(); }
    };
    const theme = new MutationObserver(() => {
      initialized = false;
      if (document.documentElement.dataset.theme !== "dark") { collect(); schedule(); }
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    if (document.documentElement.dataset.theme !== "dark") { collect(); update(); }
    const scroll = (event: Event) => { if (event.target === document || event.target === window) schedule(); };
    if (!reduced) window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", onResize);
    const resize = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    if (root) resize?.observe(root);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", onResize);
      resize?.disconnect();
      theme.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pathname, reduced, purple, lime, gold]);

  return (
    <div className="interactive-background" aria-hidden="true">
      <MidnightAtmosphere />
      <motion.div className="ambient-light ambient-purple" style={{ x: purple.x, y: purple.y, opacity: purple.opacity }}><i /></motion.div>
      <motion.div className="ambient-light ambient-lime" style={{ x: lime.x, y: lime.y, opacity: lime.opacity }}><i /></motion.div>
      <motion.div className="ambient-light ambient-gold" style={{ x: gold.x, y: gold.y, opacity: gold.opacity }}><i /></motion.div>
    </div>
  );
}
