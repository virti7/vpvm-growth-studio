import { useEffect, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";
import "./global-cursor.css";

type RGB = [number, number, number, number];
type Tone = "light" | "dark" | "purple" | "lime";
type Magnet = {
  rect: DOMRect;
  x: number; y: number; targetX: number; targetY: number;
  originalTranslate: string;
};

const nativeControls = [
  "input", "textarea", "select", "option", "iframe", "video", "audio",
  "[contenteditable]:not([contenteditable='false'])", "[role='textbox']",
  "[role='combobox']", "[role='slider']", "[role='spinbutton']",
  "[disabled]", "[aria-disabled='true']", "[data-native-cursor]",
  "dialog[open]", "[popover]:popover-open",
].join(",");
const interactive = "a[href],button,summary,[role='button'],[role='link'],[role='tab'],[role='checkbox'],[role='switch'],[draggable='true']";
const primary = [
  ".btn-p", ".btn-k", ".btn-l", ".home-hero-primary", ".home-brief-primary",
  ".nav-cta", ".foot-start", ".cp-submit", "[data-magnetic]",
].join(",");
const corners = "M10 2H5a3 3 0 0 0-3 3v5 M18 2h5a3 3 0 0 1 3 3v5 M26 18v5a3 3 0 0 1-3 3h-5 M10 26H5a3 3 0 0 1-3-3v-5";

function makeSurfaceReader() {
  const cache = new Map<string, RGB>();
  let context: CanvasRenderingContext2D | null = null;
  const color = (value: string): RGB => {
    const cached = cache.get(value);
    if (cached) return cached;
    const match = value.match(/^rgba?\(([^)]+)\)$/);
    let result: RGB = [0, 0, 0, 0];
    if (match) {
      const numbers = match[1].match(/[\d.]+/g)?.map(Number);
      if (numbers && numbers.length >= 3) result = [numbers[0], numbers[1], numbers[2], numbers[3] ?? 1];
    } else {
      if (!context) {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 1;
        context = canvas.getContext("2d", { willReadFrequently: true });
      }
      if (context) {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = "transparent";
        context.fillStyle = value;
        context.fillRect(0, 0, 1, 1);
        const pixel = context.getImageData(0, 0, 1, 1).data;
        result = [pixel[0], pixel[1], pixel[2], pixel[3] / 255];
      }
    }
    cache.set(value, result);
    return result;
  };
  return (target: Element): Tone => {
    // Composite actual painted background colours, including translucent cards.
    let r = 0, g = 0, b = 0, remaining = 1;
    for (let node: Element | null = target; node && remaining > .01; node = node.parentElement) {
      const [cr, cg, cb, alpha] = color(getComputedStyle(node).backgroundColor);
      const weight = remaining * alpha;
      r += cr * weight; g += cg * weight; b += cb * weight;
      remaining *= 1 - alpha;
    }
    r += 255 * remaining; g += 255 * remaining; b += 255 * remaining;
    if (g > 155 && g > r * .85 && b < g * .65) return "lime";
    if (b > r * 1.12 && b > g * 1.25 && r > g * 1.05 && b > 75) return "purple";
    const linear = (v: number) => {
      const c = v / 255;
      return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
    };
    const luminance = .2126 * linear(r) + .7152 * linear(g) + .0722 * linear(b);
    return luminance < .25 ? "dark" : "light";
  };
}

export function GlobalCursor() {
  const overlay = useRef<HTMLDivElement>(null);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    const layer = overlay.current;
    if (!layer || navigator.maxTouchPoints > 0) return;
    const fine = matchMedia("(min-width: 768px) and (hover: hover) and (pointer: fine)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const position = layer.querySelector<HTMLElement>(".vpvm-focus-position");
    const brackets = layer.querySelector<SVGSVGElement>(".vpvm-focus-brackets");
    if (!position || !brackets || typeof requestAnimationFrame !== "function") return;
    const html = document.documentElement;
    const readSurface = makeSurfaceReader();
    const magnets = new Map<HTMLElement, Magnet>();
    let currentMagnet: HTMLElement | null = null;
    let target: Element | null = null;
    let sampled: Element | null = null;
    let sampledAt = 0, frame = 0, lastTime = 0;
    let x = 0, y = 0, active = false;
    let surfaceTimer: ReturnType<typeof setTimeout> | undefined;
    let scrollTimer: ReturnType<typeof setTimeout> | undefined;
    let scrolling = false;
    let clickAnimation: Animation | undefined;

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
      sampled = null;
      html.classList.remove("vpvm-cursor-active");
      layer.removeAttribute("data-active");
      cancelAnimationFrame(frame);
      clearTimeout(surfaceTimer);
      clearTimeout(scrollTimer);
      scrolling = false;
      frame = lastTime = 0;
      clickAnimation?.cancel();
      clearMagnets();
    };
    const allowed = () => fine.matches && !reduced.matches && !document.hidden;
    const updateMagnet = () => {
      const candidate = target?.closest<HTMLElement>(primary) ?? null;
      if (candidate !== currentMagnet) {
        const previous = currentMagnet && magnets.get(currentMagnet);
        if (previous) previous.targetX = previous.targetY = 0;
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
      const dx = x - magnet.rect.left - magnet.rect.width / 2;
      const dy = y - magnet.rect.top - magnet.rect.height / 2;
      const length = Math.hypot(dx, dy) || 1;
      const strength = Math.min(4, length * .12);
      magnet.targetX = dx / length * strength;
      magnet.targetY = dy / length * strength;
    };
    const tick = (time: number) => {
      frame = 0;
      try {
        if (!active || !allowed()) { hide(); return; }
        const dt = lastTime ? Math.min((time - lastTime) / 1000, .032) : 1 / 60;
        lastTime = time;
        position.style.transform = `translate3d(${x}px,${y}px,0)`;
        if (!scrolling && target && (sampled !== target || time - sampledAt > 160)) {
          layer.dataset.tone = readSurface(target);
          sampled = target;
          sampledAt = time;
        }
        layer.dataset.interactive = target?.closest(interactive) ? "true" : "false";
        if (!scrolling) updateMagnet();
        let moving = false;
        magnets.forEach((magnet, element) => {
          const factor = Math.min(1, dt * 16);
          magnet.x += (magnet.targetX - magnet.x) * factor;
          magnet.y += (magnet.targetY - magnet.y) * factor;
          if (Math.abs(magnet.targetX - magnet.x) + Math.abs(magnet.targetY - magnet.y) < .03) {
            magnet.x = magnet.targetX; magnet.y = magnet.targetY;
          } else moving = true;
          if (!element.isConnected || (currentMagnet !== element && magnet.x === 0 && magnet.y === 0)) {
            element.style.translate = magnet.originalTranslate;
            element.removeAttribute("data-vpvm-magnet");
            magnets.delete(element);
          } else element.style.translate = `${magnet.x}px ${magnet.y}px`;
        });
        layer.dataset.active = "true";
        html.classList.add("vpvm-cursor-active");
        if (moving) frame = requestAnimationFrame(tick);
        else lastTime = 0;
      } catch {
        // Any failure restores the browser cursor.
        hide();
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(tick); };
    const update = (element: Element | null) => {
      const selection = window.getSelection();
      if (!allowed() || !element || element.closest(nativeControls) || (selection && !selection.isCollapsed)) {
        hide();
        return;
      }
      if (target !== element) {
        clearTimeout(surfaceTimer);
        // Hover colours can finish transitioning after the pointer stops.
        surfaceTimer = setTimeout(() => {
          sampled = null;
          if (active) schedule();
        }, 350);
      }
      target = element;
      active = true;
      schedule();
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") { hide(); return; }
      x = event.clientX; y = event.clientY;
      try {
        update(event.target instanceof Element ? event.target : null);
      } catch {
        hide();
      }
    };
    const down = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0 || !active) return;
      clickAnimation?.cancel();
      if (typeof brackets.animate === "function") {
        clickAnimation = brackets.animate([
          { transform: "scale(1)", offset: 0 },
          { transform: "scale(.78)", offset: .34 },
          { transform: "scale(1.04)", offset: .72 },
          { transform: "scale(1)", offset: 1 },
        ], { duration: 200, easing: "ease-out" });
      }
    };
    const refresh = () => {
      if (!active) return;
      clearMagnets();
      sampled = null;
      update(document.elementFromPoint(x, y));
    };
    const scroll = () => {
      if (!active) return;
      if (!scrolling) { scrolling = true; clearMagnets(); }
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => { scrolling = false; refresh(); }, 120);
    };
    const selection = () => { if (!window.getSelection()?.isCollapsed) hide(); };
    const visibility = () => { if (document.hidden) hide(); };
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", move, { passive: true });
    document.addEventListener("pointerdown", down, { passive: true });
    document.addEventListener("pointercancel", hide);
    document.documentElement.addEventListener("pointerleave", hide);
    document.addEventListener("selectionchange", selection);
    document.addEventListener("keydown", hide);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", hide);
    window.addEventListener("scroll", scroll, { passive: true, capture: true });
    window.addEventListener("resize", refresh);
    fine.addEventListener("change", hide);
    reduced.addEventListener("change", hide);
    return () => {
      hide();
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", move);
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointercancel", hide);
      document.documentElement.removeEventListener("pointerleave", hide);
      document.removeEventListener("selectionchange", selection);
      document.removeEventListener("keydown", hide);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("blur", hide);
      window.removeEventListener("scroll", scroll, true);
      window.removeEventListener("resize", refresh);
      fine.removeEventListener("change", hide);
      reduced.removeEventListener("change", hide);
    };
  }, [pathname]);

  return (
    <div className="vpvm-global-cursor" ref={overlay} aria-hidden="true" data-tone="light">
      <span className="vpvm-focus-position">
        <span className="vpvm-focus-rotation">
          <svg className="vpvm-focus-brackets" viewBox="0 0 28 28" fill="none">
            <path className="vpvm-focus-edge" d={corners} />
            <path className="vpvm-focus-stroke" d={corners} />
          </svg>
        </span>
        <span className="vpvm-focus-dot" />
      </span>
    </div>
  );
}
