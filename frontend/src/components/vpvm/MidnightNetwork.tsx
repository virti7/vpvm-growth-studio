import { useEffect, useRef } from "react";

type Point = { x: number; y: number };
type Node = Point & {
  key: string; baseX: number; baseY: number;
  dx: number; dy: number; vx: number; vy: number;
  elasticity: number;
};
type Edge = {
  a: Node; b: Node | null; end: Point; opacity: number;
};
type Bounds = { x: number; y: number; w: number; h: number };

const spacing = 36; // Matches the disconnected CSS dot texture.
const radius = 115;
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const keyFor = (col: number, row: number) => `${col},${row}`;
const variation = (x: number, y: number) => Math.sin(x * .071 + y * .113) * .5 + .5;

/** The canvas is empty until a mouse creates a temporary local network. */
export function MidnightNetwork() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext("2d", { alpha: true });
    if (!element || !ctx) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = matchMedia("(hover: none), (pointer: coarse)");
    const nodes = new Map<string, Node>();
    const edges = new Map<string, Edge>();
    let selected: string[] = [];
    let pointer: Point | null = null;
    let sample: Point | null = null;
    let motionX = 0, motionY = 0;
    let bounds: Bounds | null = null;
    let frame = 0, lastTime = 0, width = 0, height = 0, needsConnection = false;
    const enabled = () => document.documentElement.dataset.theme === "dark"
      && !document.hidden && !reduced.matches && !coarse.matches;

    const clear = () => {
      if (bounds) ctx.clearRect(bounds.x, bounds.y, bounds.w, bounds.h);
      bounds = null;
    };
    const reset = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = lastTime = 0;
      pointer = sample = null; motionX = motionY = 0;
      selected = []; needsConnection = false; nodes.clear(); edges.clear(); clear();
    };
    const size = () => {
      width = element.clientWidth; height = element.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.25);
      element.width = Math.round(width * ratio); element.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      bounds = null;
    };

    // Select a varied neighbourhood from the real dots. Spatial variation and
    // velocity stretch the selection independently along each direction.
    const connect = (point: Point) => {
      const candidates: { key: string; x: number; y: number }[] = [];
      const col = Math.floor(point.x / spacing), row = Math.floor(point.y / spacing);
      for (let r = row - 4; r <= row + 4; r++) for (let c = col - 4; c <= col + 4; c++) {
        const x = (c + .5) * spacing, y = (r + .5) * spacing;
        if (x < 0 || y < 0 || x > width || y > height || Math.hypot(x - point.x, y - point.y) > radius) continue;
        candidates.push({ key: keyFor(c, r), x, y });
      }
      const next: string[] = [];
      const used = new Set<string>();
      const phase = point.x * .012 + point.y * .009;
      const gaps = Array.from({ length: 6 }, (_, i) =>
        .75 + .28 * Math.sin(phase * .8 + i * 2.3));
      const gapSum = gaps.reduce((sum, gap) => sum + gap, 0);
      let angle = -Math.PI / 2 + .35 * Math.sin(phase * .57);
      for (let i = 0; i < 6; i++) {
        const ux = Math.cos(angle), uy = Math.sin(angle);
        angle += gaps[i] / gapSum * Math.PI * 2;
        const stretch = clamp((motionX * ux + motionY * uy) / 900, -1, 1);
        const reach = clamp(64 + 21 * Math.sin(phase + i * 2.1) + 15 * stretch, 38, 94);
        const tx = point.x + ux * reach, ty = point.y + uy * reach;
        let best: typeof candidates[number] | undefined;
        let score = Infinity;
        for (const candidate of candidates) {
          if (used.has(candidate.key)) continue;
          const distance = Math.hypot(candidate.x - tx, candidate.y - ty);
          const cost = distance - (candidate.key === selected[i] ? 16 : 0);
          if (cost < score) { best = candidate; score = cost; }
        }
        if (!best) continue;
        next.push(best.key); used.add(best.key);
        if (!nodes.has(best.key)) nodes.set(best.key, {
          key: best.key, baseX: best.x, baseY: best.y, x: best.x, y: best.y,
          dx: 0, dy: 0, vx: 0, vy: 0, elasticity: .8 + variation(best.x, best.y) * .4,
        });
      }
      selected = next;
      const wanted = new Set<string>();
      const add = (a: Node, b: Node | null) => {
        const id = b ? [a.key, b.key].sort().join("|") : `pointer|${a.key}`;
        wanted.add(id);
        let edge = edges.get(id);
        if (!edge) {
          edge = { a, b, end: { ...point }, opacity: 0 };
          edges.set(id, edge);
        }
        if (!b) edge.end = { ...point };
      };
      const ring = next.map(key => nodes.get(key)!);
      if (ring.length >= 3) {
        for (let i = 0; i < ring.length; i++) add(ring[i], ring[(i + 1) % ring.length]);
        // Three spokes divide the ring into three small connected polygons.
        for (let i = 0; i < ring.length; i += 2) add(ring[i], null);
      }
      return wanted;
    };

    let wanted = new Set<string>();
    const tick = (now: number) => {
      frame = 0;
      if (!enabled()) { reset(); return; }
      const dt = lastTime ? Math.min(.04, (now - lastTime) / 1000) : 1 / 60;
      lastTime = now;
      const ease = 1 - Math.exp(-dt * 12);
      // Low-pass the pointer velocity so fast strokes stretch the web, then
      // release naturally when the pointer slows or stops.
      const rawX = pointer && sample ? (pointer.x - sample.x) / Math.max(dt, .001) : 0;
      const rawY = pointer && sample ? (pointer.y - sample.y) / Math.max(dt, .001) : 0;
      const speed = Math.hypot(rawX, rawY);
      const limit = Math.min(1, 900 / Math.max(1, speed));
      const velocityEase = 1 - Math.exp(-dt * 9);
      motionX += (rawX * limit - motionX) * velocityEase;
      motionY += (rawY * limit - motionY) * velocityEase;
      sample = pointer ? { ...pointer } : null;
      if (pointer && needsConnection) { wanted = connect(pointer); needsConnection = false; }
      let settling = Math.abs(motionX) + Math.abs(motionY) > 1;
      const steps = Math.max(1, Math.ceil(dt * 120)), step = dt / steps;
      for (const node of nodes.values()) {
        const dx = pointer ? pointer.x - node.baseX : 0;
        const dy = pointer ? pointer.y - node.baseY : 0;
        const distance = Math.hypot(dx, dy);
        const pull = pointer ? Math.min(clamp(1 - distance / radius, 0, 1) * .4 * node.elasticity,
          16 / Math.max(1, distance)) : 0;
        const lag = pointer ? .012 * node.elasticity * clamp(1 - distance / radius, 0, 1) : 0;
        const rawTargetX = dx * pull - motionX * lag, rawTargetY = dy * pull - motionY * lag;
        const targetLimit = Math.min(1, 20 / Math.max(1, Math.hypot(rawTargetX, rawTargetY)));
        const targetX = rawTargetX * targetLimit, targetY = rawTargetY * targetLimit;
        for (let i = 0; i < steps; i++) {
          node.vx += ((targetX - node.dx) * 78 - node.vx * 13.5) * step;
          node.vy += ((targetY - node.dy) * 78 - node.vy * 13.5) * step;
          node.dx += node.vx * step; node.dy += node.vy * step;
        }
        node.x = node.baseX + node.dx; node.y = node.baseY + node.dy;
        if (Math.abs(targetX - node.dx) + Math.abs(targetY - node.dy)
          + Math.abs(node.vx) + Math.abs(node.vy) > .05) settling = true;
      }
      clear();
      let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
      const include = (p: Point) => {
        left = Math.min(left, p.x); top = Math.min(top, p.y);
        right = Math.max(right, p.x); bottom = Math.max(bottom, p.y);
      };
      ctx.lineWidth = .85;
      ctx.lineCap = "round";
      // Only neon-yellow edges are painted. Old edges fade at their last location.
      for (const [id, edge] of edges) {
        const target = wanted.has(id) && pointer ? 1 : 0;
        edge.opacity += (target - edge.opacity) * ease;
        if (target === 0 && edge.opacity < .008) { edges.delete(id); continue; }
        if (Math.abs(target - edge.opacity) > .008) settling = true;
        const end = edge.b || edge.end;
        ctx.strokeStyle = `rgba(208,255,53,${edge.opacity * .65})`;
        ctx.beginPath(); ctx.moveTo(edge.a.x, edge.a.y); ctx.lineTo(end.x, end.y); ctx.stroke();
        include(edge.a); include(end);
      }
      const used = new Set<Node>();
      for (const edge of edges.values()) { used.add(edge.a); if (edge.b) used.add(edge.b); }
      for (const [key, node] of nodes) {
        if (!used.has(node) && Math.hypot(node.dx, node.dy, node.vx, node.vy) < .05) nodes.delete(key);
      }
      if (Number.isFinite(left)) bounds = { x: left - 3, y: top - 3, w: right - left + 6, h: bottom - top + 6 };
      if (settling) frame = requestAnimationFrame(tick);
      else lastTime = 0;
    };
    const start = () => { if (!frame && enabled()) frame = requestAnimationFrame(tick); };
    const move = (event: PointerEvent) => {
      if (!enabled() || event.pointerType !== "mouse") return;
      if (width !== element.clientWidth || height !== element.clientHeight) size();
      pointer = { x: event.clientX, y: event.clientY };
      needsConnection = true;
      start();
    };
    const leave = () => { pointer = null; needsConnection = false; wanted.clear(); selected = []; if (edges.size || nodes.size) start(); };
    const sync = () => {
      reset();
      wanted.clear();
      if (enabled()) size();
    };
    const theme = new MutationObserver(sync);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync); coarse.addEventListener("change", sync);
    window.addEventListener("resize", sync, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    sync();
    return () => {
      reset(); theme.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync); coarse.removeEventListener("change", sync);
      window.removeEventListener("resize", sync); window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave); window.removeEventListener("blur", leave);
    };
  }, []);

  return <canvas ref={canvas} className="midnight-network" aria-hidden="true" />;
}
