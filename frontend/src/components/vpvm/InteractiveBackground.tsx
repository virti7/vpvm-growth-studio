import { useEffect, useMemo } from "react";
import { useRouterState } from "@tanstack/react-router";
import { motion, useReducedMotion, useSpring } from "framer-motion";
import "./interactive-background.css";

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
  const cursorX = useSpring(0, { stiffness: 55, damping: 25, mass: 1 });
  const cursorY = useSpring(0, { stiffness: 55, damping: 25, mass: 1 });
  const cursorOpacity = useSpring(0, { stiffness: 45, damping: 22 });

  useEffect(() => {
    let frame = 0;
    let stops: { element: HTMLElement; name: LightingName }[] = [];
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
      ).map(([element, name]) => ({ element, name }));
    };

    const update = () => {
      frame = 0;
      if (!stops.length || stops.some(({ element }) => !element.isConnected)) collect();
      const width = window.innerWidth;
      const height = window.innerHeight;
      const readingLine = height * 0.4;
      const anchors = stops.filter(({ element }) => element.isConnected).map(({ element, name }) => {
        const rect = element.getBoundingClientRect();
        return { y: rect.top + Math.min(rect.height * 0.3, height * 0.35), name };
      });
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
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const onResize = () => { collect(); schedule(); };
    collect();
    update();
    if (!reduced) window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    const resize = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    if (root) resize?.observe(root);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      resize?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pathname, reduced, purple, lime, gold]);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".ambient-site");
    if (!root) return;
    let frame = 0;
    const visible = new Set<Element>();
    const paint = () => {
      frame = 0;
      root.style.setProperty("--ambient-dark-x", `${purple.x.get() / window.innerWidth * 100}%`);
      root.style.setProperty("--ambient-dark-y", `${purple.y.get() / window.innerHeight * 100}%`);
      root.style.setProperty("--ambient-dark-alpha", String(Math.min(0.14, purple.opacity.get() * 0.2)));
    };
    const schedule = () => {
      if (visible.size && !frame) frame = window.requestAnimationFrame(paint);
    };
    const surfaces = root.querySelectorAll(".home-contact, .contact-page-sec.midnight, .about-cta, .case-cta-band");
    const observer = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver((entries) => {
          entries.forEach((entry) => entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target));
          schedule();
        })
      : null;
    surfaces.forEach((surface) => observer ? observer.observe(surface) : visible.add(surface));
    schedule();
    const unsubscribe = [purple.x, purple.y, purple.opacity].map((value) => value.on("change", schedule));
    return () => {
      unsubscribe.forEach((stop) => stop());
      observer?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
      ["--ambient-dark-x", "--ambient-dark-y", "--ambient-dark-alpha"].forEach((key) => root.style.removeProperty(key));
    };
  }, [pathname, purple]);

  useEffect(() => {
    if (reduced || navigator.maxTouchPoints > 0) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    let visible = false;
    const move = (event: PointerEvent) => {
      if (!fine.matches || event.pointerType !== "mouse") return;
      if (visible) {
        cursorX.set(event.clientX);
        cursorY.set(event.clientY);
      } else {
        cursorX.jump(event.clientX);
        cursorY.jump(event.clientY);
        visible = true;
      }
      cursorOpacity.set(1);
    };
    const leave = () => { visible = false; cursorOpacity.set(0); };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    fine.addEventListener("change", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
      fine.removeEventListener("change", leave);
      cursorOpacity.jump(0);
    };
  }, [reduced, cursorX, cursorY, cursorOpacity]);

  return (
    <div className="interactive-background" aria-hidden="true">
      <motion.div className="ambient-light ambient-purple" style={{ x: purple.x, y: purple.y, opacity: purple.opacity }}><i /></motion.div>
      <motion.div className="ambient-light ambient-lime" style={{ x: lime.x, y: lime.y, opacity: lime.opacity }}><i /></motion.div>
      <motion.div className="ambient-light ambient-gold" style={{ x: gold.x, y: gold.y, opacity: gold.opacity }}><i /></motion.div>
      <motion.div className="ambient-cursor" style={{ x: cursorX, y: cursorY, opacity: cursorOpacity }}><i /></motion.div>
    </div>
  );
}
