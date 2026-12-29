import { useEffect, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, MoveHorizontal, Volume2 } from "lucide-react";
import "./global-cursor.css";

type CursorMode = "normal" | "interactive" | "project" | "drag" | "sound" | "native";
type Magnet = {
  rect: DOMRect;
  x: number; y: number;
  targetX: number; targetY: number;
  originalTranslate: string;
};

const nativeControls = [
  "input", "textarea", "select", "option", "label", "summary", "iframe",
  "[contenteditable]:not([contenteditable='false'])", "[role='textbox']",
  "[role='combobox']", "[role='slider']", "[role='spinbutton']",
  "[disabled]", "[aria-disabled='true']", "[data-native-cursor]",
].join(",");
const controls = "a[href],button,[role='button'],[role='link'],[role='tab']";
const primary = [
  ".btn-p", ".btn-k", ".btn-l", ".home-hero-primary", ".home-brief-primary",
  ".nav-cta", ".foot-start", ".cp-submit", "[data-magnetic]",
].join(",");
const selectableText = "p,h1,h2,h3,h4,h5,h6,li,blockquote,pre,code,dt,dd,small";

function cursorMode(target: Element | null): CursorMode {
  if (!target || target.closest(nativeControls)) return "native";
  const project = target.closest<HTMLAnchorElement>("a.pcard[href],a[data-cursor-project][href]");
  if (project && /^\/work\/(?!insights(?:\/|$))[^/]+\/?$/.test(new URL(project.href).pathname)) return "project";
  if (target.closest("[draggable='true'],[data-cursor-drag]")) return "drag";
  if (target.closest(".eco-sound")) return "sound";
  if (target.closest(controls)) return "interactive";
  if (target.closest(selectableText) || Array.from(target.childNodes).some(
    (node) => node.nodeType === Node.TEXT_NODE && Boolean(node.textContent?.trim()),
  )) return "native";
  return "normal";
}

export function GlobalCursor() {
  const overlay = useRef<HTMLDivElement>(null);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    const layer = overlay.current;
    if (!layer || navigator.maxTouchPoints > 0) return;
    const fine = window.matchMedia("(min-width: 768px) and (hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const dot = layer.querySelector<HTMLElement>(".vpvm-cursor-dot")!;
    const ring = layer.querySelector<HTMLElement>(".vpvm-cursor-position")!;
    const shape = layer.querySelector<HTMLElement>(".vpvm-cursor-ring")!;
    const ripple = layer.querySelector<HTMLElement>(".vpvm-cursor-ripple")!;
    const html = document.documentElement;
    const magnets = new Map<HTMLElement, Magnet>();
    let active = false;
    let pressed = false;
    let x = 0, y = 0, ringX = 0, ringY = 0, vx = 0, vy = 0;
    let frame = 0, lastTime = 0;
    let currentMagnet: HTMLElement | null = null;
    let clickAnimation: Animation | undefined;
    let rippleAnimation: Animation | undefined;

    const enabled = () => fine.matches && !reduced.matches;
    const place = (element: HTMLElement, px: number, py: number) => {
      element.style.transform = "translate3d(" + px + "px," + py + "px,0)";
    };
    const clearMagnets = () => {
      magnets.forEach((magnet, element) => {
        element.style.translate = magnet.originalTranslate;
        element.removeAttribute("data-vpvm-magnet");
      });
      magnets.clear();
      currentMagnet = null;
    };
    const hide = () => {
      active = false;
      pressed = false;
      html.classList.remove("vpvm-cursor-active");
      layer.removeAttribute("data-active");
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      vx = vy = 0;
      clickAnimation?.cancel();
      rippleAnimation?.cancel();
      clearMagnets();
    };
    const tick = (time: number) => {
      frame = 0;
      try {
        const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.032) : 1 / 60;
        lastTime = time;
        if (active) {
          vx += ((x - ringX) * 260 - vx * 27) * dt;
          vy += ((y - ringY) * 260 - vy * 27) * dt;
          ringX += vx * dt;
          ringY += vy * dt;
          if (Math.abs(x - ringX) + Math.abs(y - ringY) + Math.abs(vx) + Math.abs(vy) < .1) {
            ringX = x; ringY = y; vx = vy = 0;
          }
          place(ring, ringX, ringY);
        }
        magnets.forEach((magnet, element) => {
          magnet.x += (magnet.targetX - magnet.x) * Math.min(1, dt * 16);
          magnet.y += (magnet.targetY - magnet.y) * Math.min(1, dt * 16);
          if (Math.abs(magnet.targetX - magnet.x) + Math.abs(magnet.targetY - magnet.y) < .03) {
            magnet.x = magnet.targetX; magnet.y = magnet.targetY;
          }
          if (!element.isConnected || (currentMagnet !== element && magnet.x === 0 && magnet.y === 0)) {
            element.style.translate = magnet.originalTranslate;
            element.removeAttribute("data-vpvm-magnet");
            magnets.delete(element);
          } else element.style.translate = magnet.x + "px " + magnet.y + "px";
        });
        const moving = active && (ringX !== x || ringY !== y);
        const magnetMoving = [...magnets.values()].some((m) => m.x !== m.targetX || m.y !== m.targetY);
        if (moving || magnetMoving) frame = requestAnimationFrame(tick);
        else lastTime = 0;
      } catch {
        // The native cursor remains available if the enhancement fails.
        hide();
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(tick); };
    const updateMagnet = (target: Element | null) => {
      const candidate = target?.closest<HTMLElement>(primary) ?? null;
      if (candidate !== currentMagnet) {
        if (currentMagnet) {
          const previous = magnets.get(currentMagnet);
          if (previous) previous.targetX = previous.targetY = 0;
        }
        currentMagnet = candidate;
      }
      if (!candidate) return;
      let magnet = magnets.get(candidate);
      if (!magnet) {
        magnet = {
          rect: candidate.getBoundingClientRect(), x: 0, y: 0, targetX: 0, targetY: 0,
          originalTranslate: candidate.style.translate,
        };
        magnets.set(candidate, magnet);
        candidate.setAttribute("data-vpvm-magnet", "");
      }
      const dx = x - (magnet.rect.left + magnet.rect.width / 2);
      const dy = y - (magnet.rect.top + magnet.rect.height / 2);
      const length = Math.hypot(dx, dy) || 1;
      const strength = Math.min(4, length * .12);
      magnet.targetX = dx / length * strength;
      magnet.targetY = dy / length * strength;
    };
    const update = (target: Element | null) => {
      const selection = window.getSelection();
      const mode = cursorMode(target);
      if (!enabled() || pressed || (selection && !selection.isCollapsed) || mode === "native") {
        hide();
        return;
      }
      if (!active) {
        ringX = x; ringY = y; vx = vy = 0;
        place(ring, x, y);
      }
      active = true;
      layer.dataset.active = "true";
      layer.dataset.mode = mode;
      place(dot, x, y);
      html.classList.add("vpvm-cursor-active");
      updateMagnet(target);
      schedule();
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") { hide(); return; }
      try {
        x = event.clientX; y = event.clientY;
        update(event.target instanceof Element ? event.target : null);
      } catch { hide(); }
    };
    const down = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") { hide(); return; }
      if (!active) { pressed = true; return; }
      if (event.button !== 0) return;
      if (typeof ripple.animate === "function") {
        place(ripple, event.clientX, event.clientY);
        rippleAnimation?.cancel();
        rippleAnimation = ripple.animate([
          { opacity: .55, scale: ".55" }, { opacity: 0, scale: "2.1" },
        ], { duration: 440, easing: "ease-out" });
        clickAnimation?.cancel();
        clickAnimation = shape.animate([
          { transform: "translate(-50%,-50%) scale(1)" },
          { transform: "translate(-50%,-50%) scale(.8)", offset: .35 },
          { transform: "translate(-50%,-50%) scale(1)" },
        ], { duration: 220, easing: "ease-out" });
      }
    };
    const up = () => { pressed = false; };
    const refresh = () => {
      if (!active) return;
      clearMagnets();
      update(document.elementFromPoint(x, y));
    };
    const selectionChanged = () => {
      if (!window.getSelection()?.isCollapsed) hide();
    };
    const key = () => hide();
    const visibility = () => { if (document.hidden) hide(); };

    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", move, { passive: true });
    document.addEventListener("pointerdown", down, { passive: true });
    document.addEventListener("pointerup", up, { passive: true });
    document.addEventListener("pointercancel", hide);
    document.documentElement.addEventListener("pointerleave", hide);
    document.addEventListener("selectionchange", selectionChanged);
    document.addEventListener("keydown", key);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", hide);
    window.addEventListener("scroll", refresh, { passive: true, capture: true });
    window.addEventListener("resize", refresh);
    fine.addEventListener("change", hide);
    reduced.addEventListener("change", hide);
    return () => {
      hide();
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", move);
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", hide);
      document.documentElement.removeEventListener("pointerleave", hide);
      document.removeEventListener("selectionchange", selectionChanged);
      document.removeEventListener("keydown", key);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("blur", hide);
      window.removeEventListener("scroll", refresh, true);
      window.removeEventListener("resize", refresh);
      fine.removeEventListener("change", hide);
      reduced.removeEventListener("change", hide);
    };
  }, [pathname]);

  return (
    <div className="vpvm-global-cursor" ref={overlay} aria-hidden="true" data-mode="normal">
      <span className="vpvm-cursor-dot" />
      <span className="vpvm-cursor-position">
        <span className="vpvm-cursor-ring">
          <span className="vpvm-cursor-view">View <ArrowUpRight /></span>
          <span className="vpvm-cursor-drag">Drag <MoveHorizontal /></span>
          <span className="vpvm-cursor-speaker"><Volume2 /></span>
        </span>
      </span>
      <span className="vpvm-cursor-ripple" />
    </div>
  );
}
