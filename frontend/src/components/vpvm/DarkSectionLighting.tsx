import { useEffect } from "react";
import "./dark-section-lighting.css";

type LightPosition = {
  x: number;
  y: number;
  limeX: number;
  limeY: number;
  targetX: number;
  targetY: number;
};

/** Moves the two lights only on explicitly marked dark content surfaces. */
export function DarkSectionLighting() {
  useEffect(() => {
    const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const lights = new Map<HTMLElement, LightPosition>();
    let active: HTMLElement | null = null;
    let frame = 0;

    const clear = (element: HTMLElement) => {
      for (const key of ["--navy-purple-x", "--navy-purple-y", "--navy-lime-x", "--navy-lime-y"]) {
        element.style.removeProperty(key);
      }
    };
    const paint = () => {
      frame = 0;
      let moving = false;
      for (const [element, light] of lights) {
        if (!element.isConnected) { lights.delete(element); continue; }
        const approach = (value: number, target: number, speed: number) => {
          const next = value + (target - value) * speed;
          return Math.abs(next - target) < .08 ? target : next;
        };
        light.x = approach(light.x, light.targetX * 32, .075);
        light.y = approach(light.y, light.targetY * 22, .075);
        light.limeX = approach(light.limeX, light.targetX * 23, .045);
        light.limeY = approach(light.limeY, light.targetY * 16, .045);
        element.style.setProperty("--navy-purple-x", `${light.x}px`);
        element.style.setProperty("--navy-purple-y", `${light.y}px`);
        element.style.setProperty("--navy-lime-x", `${light.limeX}px`);
        element.style.setProperty("--navy-lime-y", `${light.limeY}px`);
        if (light.x !== light.targetX * 32 || light.y !== light.targetY * 22 ||
            light.limeX !== light.targetX * 23 || light.limeY !== light.targetY * 16) moving = true;
        else if (element !== active) { clear(element); lights.delete(element); }
      }
      if (moving) frame = window.requestAnimationFrame(paint);
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(paint); };
    const resetTarget = () => {
      if (active) {
        const light = lights.get(active);
        if (light) { light.targetX = 0; light.targetY = 0; }
        active = null;
        schedule();
      }
    };
    const move = (event: PointerEvent) => {
      if (document.documentElement.dataset.theme === "dark" || !pointer.matches || reduced.matches || event.pointerType !== "mouse") return;
      const element = event.target instanceof Element ? event.target.closest<HTMLElement>(".dark-section") : null;
      if (element !== active) resetTarget();
      if (!element) return;
      const bounds = element.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      active = element;
      const light = lights.get(element) ?? { x: 0, y: 0, limeX: 0, limeY: 0, targetX: 0, targetY: 0 };
      light.targetX = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
      light.targetY = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
      lights.set(element, light);
      schedule();
    };
    const stop = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      active = null;
      lights.forEach((_, element) => clear(element));
      lights.clear();
    };
    const leave = (event: PointerEvent) => { if (!event.relatedTarget) resetTarget(); };
    const theme = new MutationObserver(() => { if (document.documentElement.dataset.theme === "dark") stop(); });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerout", leave, { passive: true });
    window.addEventListener("blur", resetTarget);
    window.addEventListener("scroll", resetTarget, { passive: true });
    pointer.addEventListener("change", stop);
    reduced.addEventListener("change", stop);
    return () => {
      stop();
      theme.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerout", leave);
      window.removeEventListener("blur", resetTarget);
      window.removeEventListener("scroll", resetTarget);
      pointer.removeEventListener("change", stop);
      reduced.removeEventListener("change", stop);
    };
  }, []);
  return null;
}
