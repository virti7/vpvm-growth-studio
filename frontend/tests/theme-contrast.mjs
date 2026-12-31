import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, realpath, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createServer } from "vite";

const chrome = process.env.CHROME_PATH || [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
].find(existsSync);
if (!chrome) throw new Error("Set CHROME_PATH to Chrome or Edge.");
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(check) {
  for (let i = 0; i < 200; i++) {
    try { const value = await check(); if (value) return value; } catch { /* startup */ }
    await sleep(150);
  }
  throw new Error("Browser audit timed out");
}
const profile = await mkdtemp(path.join(tmpdir(), "vpvm-theme-audit-"));
let server, browser, socket;
try {
  server = await createServer({ server: { host: "127.0.0.1", port: 0 }, logLevel: "error" });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  browser = spawn(chrome, ["--headless=new", "--disable-gpu", "--no-first-run",
    "--disable-background-networking", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"],
  { windowsHide: true, stdio: "ignore" });
  const port = await until(async () => Number((await readFile(path.join(profile, "DevToolsActivePort"), "utf8")).split("\n")[0]));
  const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  socket = new WebSocket(pages.find((page) => page.type === "page").webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (!pending.has(message.id)) return;
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message)); else resolve(message.result);
  };
  const command = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async (expression) => {
    const result = await command("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error("Browser evaluation failed");
    return result.result.value;
  };
  await command("Page.enable");
  const routes = ["/", "/services", "/process", "/pricing", "/about", "/contact", "/work",
    ...["gym-fitness", "pet-clinic", "labbdhis-academy", "zipdrop", "skilllab"].map((slug) => `/work/${slug}`)];
  const audit = `(() => {
    const parse = (s) => {
      const n = s.match(/[\\d.]+/g)?.map(Number);
      return n && n.length >= 3 ? [n[0], n[1], n[2], n[3] ?? 1] : [0,0,0,0];
    };
    const blend = (a, b) => a.slice(0,3).map((v,i) => v*a[3]+b[i]*(1-a[3])).concat(1);
    const lum = (rgb) => rgb.slice(0,3).map(v => v/255).map(v => v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4)
      .reduce((s,v,i) => s + v*[.2126,.7152,.0722][i], 0);
    const issues = [];
    for (const el of document.querySelectorAll("main h1, main h2, main h3, main h4, main p, main a, main button")) {
      if (!el.getClientRects().length || !el.textContent.trim() || el.closest("[aria-hidden=true], .eco, .story-mini-site, .proc-update, .shot-btn")) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") continue;
      const layers = [];
      let image = false;
      for (let p = el; p; p = p.parentElement) {
        const style = getComputedStyle(p), bg = parse(style.backgroundColor);
        if (style.backgroundImage !== "none") image = true;
        layers.push(bg);
        if (bg[3] >= 1) break;
      }
      if (image) continue;
      let bg = document.documentElement.dataset.theme === "dark" ? [5,6,13,1] : [250,249,246,1];
      for (const layer of layers.reverse()) bg = blend(layer, bg);
      const fg = blend(parse(cs.color), bg);
      const a = lum(fg), b = lum(bg), ratio = (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      const large = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && Number(cs.fontWeight) >= 700);
      if (ratio < (large ? 3 : 4.5)) issues.push({ tag: el.tagName, cls: el.className?.toString().slice(0,60),
        text: el.textContent.trim().slice(0,45), ratio: +ratio.toFixed(2), color: cs.color, bg: bg.slice(0,3).map(Math.round) });
    }
    const panel = document.querySelector(".proc-cta");
    const style = (selector, pseudo) => {
      const el = document.querySelector(selector);
      if (!el) return null;
      const cs = getComputedStyle(el, pseudo);
      return { color: cs.color, bg: cs.backgroundColor, content: cs.content, border: cs.borderColor };
    };
    return { issues, panel: panel && { theme: document.documentElement.dataset.theme,
      heading: style(".proc-cta .h2"), marker: style(".proc-cta .vp-type-marker"),
      highlight: style(".proc-cta .vp-type-marker", "::after"), card: style(".proc-receive"),
      title: style(".proc-receive h4"), copy: style(".proc-receive p"), button: style(".proc-cta .btn-o"),
      overflow: document.documentElement.scrollWidth > innerWidth } };
  })()`;
  for (const theme of ["light", "dark"]) {
    const script = await command("Page.addScriptToEvaluateOnNewDocument", {
      source: `localStorage.setItem("vpvm-theme", "${theme}");`,
    });
    for (const width of [1440, 900, 390]) {
      await command("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: false });
      for (const route of width === 1440 ? routes : ["/process"]) {
        const url = `${base}${route}?audit=${theme}-${width}`;
        await command("Page.navigate", { url });
        await until(() => evaluate(`location.href === ${JSON.stringify(url)} && document.readyState === "complete" && !!document.querySelector("main")`));
        const result = await evaluate(audit);
        if (result.panel) {
          const p = result.panel;
          assert.equal(p.overflow, false, `${theme} ${width}: horizontal overflow`);
          if (theme === "light") {
            assert.equal(p.heading.color, "rgb(17, 17, 24)");
            assert.equal(p.marker.color, "rgb(17, 17, 24)");
            assert.equal(p.highlight.content, '""');
            assert.equal(p.card.bg, "rgb(255, 255, 255)");
            assert.equal(p.copy.color, "rgb(85, 85, 96)");
            assert.equal(p.button.color, "rgb(17, 17, 24)");
          } else {
            assert.equal(p.marker.color, "rgb(208, 255, 53)");
            assert.equal(p.highlight.content, "none");
          }
          if (width === 1440) {
            await until(() => evaluate(`(() => {
              const button = document.querySelector('[aria-label="Switch light and dark theme"]');
              const props = button && Object.keys(button).find(key => key.startsWith("__reactProps$"));
              return !!props && typeof button[props].onClick === "function";
            })()`));
            await evaluate(`document.querySelector('[aria-label="Switch light and dark theme"]').click()`);
            const opposite = theme === "light" ? "dark" : "light";
            await until(() => evaluate(`document.documentElement.dataset.theme === "${opposite}"`));
            const marker = await evaluate(audit);
            assert.equal(marker.panel.highlight.content, opposite === "light" ? '""' : "none");
            await evaluate(`document.querySelector('[aria-label="Switch light and dark theme"]').click()`);
            await until(() => evaluate(`document.documentElement.dataset.theme === "${theme}"`));
          }
        }
        if (theme === "light") {
          assert.deepEqual(result.issues, [], `${route} at ${width}px: low-contrast text`);
        }
      }
    }
    await command("Page.removeScriptToEvaluateOnNewDocument", { identifier: script.identifier });
  }
  console.log("Theme contrast audit passed across pages and Process viewport sizes.");
} finally {
  socket?.close();
  browser?.kill();
  await server?.close();
  const resolved = await realpath(profile).catch(() => null);
  const temp = await realpath(tmpdir());
  if (resolved && path.dirname(resolved) === temp && path.basename(resolved).startsWith("vpvm-theme-audit-")) {
    await rm(resolved, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
