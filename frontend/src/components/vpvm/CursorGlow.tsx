import { useEffect, useRef } from "react";
import "./cursor-glow.css";

/** A viewport layer outside the page's stacking and clipping contexts. */
export function CursorGlow() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = layer.current;
    if (!element) return;
    const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;
    let x = 0, y = 0, targetX = 0, targetY = 0, lastTime = 0;

    const paint = (time: number) => {
      frame = 0;
      const elapsed = lastTime ? Math.min(50, time - lastTime) : 16;
      lastTime = time;
      const ease = 1 - Math.exp(-elapsed / 55);
      x += (targetX - x) * ease;
      y += (targetY - y) * ease;
      if (Math.abs(targetX - x) < .1 && Math.abs(targetY - y) < .1) {
        x = targetX;
        y = targetY;
      }
      element.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (visible && (x !== targetX || y !== targetY)) frame = requestAnimationFrame(paint);
      else lastTime = 0;
    };
    const hide = () => {
      visible = false;
      element.removeAttribute("data-visible");
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
    };
    const move = (event: PointerEvent) => {
      if (document.documentElement.dataset.theme === "dark" || !pointer.matches || reduced.matches || event.pointerType !== "mouse" || document.hidden) return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        x = targetX;
        y = targetY;
        element.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        visible = true;
        element.setAttribute("data-visible", "true");
      }
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const visibility = () => { if (document.hidden) hide(); };
    const theme = new MutationObserver(() => { if (document.documentElement.dataset.theme === "dark") hide(); });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", visibility);
    pointer.addEventListener("change", hide);
    reduced.addEventListener("change", hide);
    return () => {
      hide();
      theme.disconnect();
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      document.removeEventListener("visibilitychange", visibility);
      pointer.removeEventListener("change", hide);
      reduced.removeEventListener("change", hide);
    };
  }, []);

  return <div ref={layer} className="vpvm-cursor-glow" aria-hidden="true"><i /></div>;
}
