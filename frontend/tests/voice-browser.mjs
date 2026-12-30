// Chrome integration check for the hero's real audio buffers.
// Run after npm run build. Set CHROME_PATH if Chrome is installed elsewhere.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { createServer as createVite } from "vite";

const chrome = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
if (!existsSync(chrome)) throw new Error("Set CHROME_PATH to a Chrome executable.");
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const root = path.resolve(".vercel/output/static");
const handler = (await import("../.vercel/output/functions/__server.func/index.mjs")).default;
const mime = { ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml",
  ".mp3": "audio/mpeg", ".woff2": "font/woff2", ".ico": "image/x-icon", ".webmanifest": "application/manifest+json" };
const production = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://127.0.0.1:54931");
    const file = path.resolve(root, "." + decodeURIComponent(url.pathname));
    if (file.startsWith(root + path.sep)) {
      try {
        if ((await stat(file)).isFile()) {
          res.setHeader("Content-Type", mime[path.extname(file)] || "application/octet-stream");
          res.end(await readFile(file));
          return;
        }
      } catch { /* Let the application handle routes. */ }
    }
    const response = await handler.fetch(new Request(url, { method: req.method, headers: req.headers }));
    res.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) Readable.fromWeb(response.body).pipe(res); else res.end();
  } catch { res.writeHead(500); res.end(); }
});

// Observe real audio source starts/stops without replacing playback.
const audit = `(() => {
  const a = window.__voiceAudit = { starts: [], active: 0, max: 0, ends: 0, stops: 0, errors: [] };
  const error = console.error;
  console.error = (...args) => { a.errors.push(args.map(String).join(" ")); error.apply(console, args); };
  window.addEventListener("error", event => a.errors.push(event.message));
  window.addEventListener("unhandledrejection", event => a.errors.push(String(event.reason)));
  const live = new WeakSet();
  const finish = (node, natural) => {
    if (!live.has(node)) return;
    live.delete(node); a.active--; if (natural) a.ends++; else a.stops++;
  };
  const start = AudioBufferSourceNode.prototype.start;
  const stop = AudioBufferSourceNode.prototype.stop;
  AudioBufferSourceNode.prototype.start = function(...args) {
    const result = start.apply(this, args);
    live.add(this); a.active++; a.max = Math.max(a.max, a.active);
    a.starts.push({ src: document.querySelector('.home-showcase audio')?.getAttribute('src'),
      duration: this.buffer?.duration, state: this.context.state, offset: args[1] || 0,
      activated: navigator.userActivation?.hasBeenActive });
    this.addEventListener('ended', () => finish(this, true), { once: true });
    return result;
  };
  AudioBufferSourceNode.prototype.stop = function(...args) {
    finish(this, false); return stop.apply(this, args);
  };
})()`;

async function check(base, mobile) {
  const profile = await mkdtemp(path.join(tmpdir(), "vpvm-voice-browser-"));
  let browser, socket;
  try {
    browser = spawn(chrome, ["--headless=new", "--disable-extensions", "--no-first-run",
      "--autoplay-policy=document-user-activation-required", "--remote-debugging-port=0",
      "--user-data-dir=" + profile, "about:blank"], { windowsHide: true, stdio: "ignore" });
    let port;
    for (let i = 0; i < 150 && !port; i++) {
      try { port = Number((await readFile(path.join(profile, "DevToolsActivePort"), "utf8")).split("\n")[0]); } catch {}
      if (!port) await sleep(100);
    }
    assert.ok(port, "Chrome started");
    const pages = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
    socket = new WebSocket(pages.find(page => page.type === "page").webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
    let id = 0;
    const pending = new Map();
    socket.onmessage = ({ data }) => {
      const message = JSON.parse(data), request = pending.get(message.id);
      if (!request) return;
      pending.delete(message.id);
      if (message.error) request.reject(message.error); else request.resolve(message.result);
    };
    const cmd = (method, params = {}) => new Promise((resolve, reject) => {
      const next = ++id; pending.set(next, { resolve, reject });
      socket.send(JSON.stringify({ id: next, method, params }));
    });
    const evaluate = async expression => {
      const result = await cmd("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
      return result.result.value;
    };
    const until = async (expression, label, timeout = 20000) => {
      const end = Date.now() + timeout;
      while (Date.now() < end) {
        try { if (await evaluate(expression)) return; } catch {}
        await sleep(150);
      }
      const state = await evaluate(`(() => { const hero = document.querySelector('.home-showcase');
        const rect = hero?.getBoundingClientRect(); return { audit: window.__voiceAudit,
          visibility: document.visibilityState, hero: rect && [rect.top, rect.bottom],
          sound: document.querySelector('.eco-sound')?.outerHTML,
          status: document.querySelector('.eco-call')?.textContent,
          caption: document.querySelector('.eco-caption')?.textContent,
          src: hero?.querySelector('audio')?.getAttribute('src') }; })()`).catch(() => null);
      throw new Error("Timed out: " + label + " " + base + " mobile=" + mobile + " " + JSON.stringify(state));
    };
    const tap = async (x, y) => {
      if (mobile) {
        await cmd("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
        await cmd("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      } else {
        await cmd("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
        await cmd("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
      }
    };
    const voiceIntoView = () => evaluate("document.querySelector('.eco-voice').scrollIntoView({block:'center',behavior:'instant'})");
    await cmd("Page.enable");
    await cmd("Runtime.enable");
    await cmd("Emulation.setDeviceMetricsOverride", { width: mobile ? 390 : 1440,
      height: mobile ? 844 : 900, deviceScaleFactor: 1, mobile });
    if (mobile) await cmd("Emulation.setTouchEmulationEnabled", { enabled: true });
    await cmd("Page.navigate", { url: base });
    await until("!!document.querySelector('.eco-sound') && Object.keys(document.querySelector('.eco-sound')).some(k=>k.startsWith('__reactProps'))", "hydration");
    await evaluate(audit);
    assert.equal(await evaluate("document.querySelector('.eco-sound').getAttribute('aria-pressed')"), "true");
    await voiceIntoView();
    await until("window.__voiceAudit.starts.length > 0 || document.querySelector('.eco-sound').getAttribute('aria-pressed') === 'false'", "autoplay attempt");
    if (!await evaluate("window.__voiceAudit.starts.length > 0")) await tap(5, 150);
    await until("window.__voiceAudit.starts.length > 0", "unlocked playback");
    for (const lang of ["en", "hi", "hinglish"]) {
      const count = await evaluate("window.__voiceAudit.starts.length");
      await evaluate(`(() => { const s = document.querySelector('[aria-label="Voice demo language"]');
        s.value = ${JSON.stringify(lang)}; s.dispatchEvent(new Event("change", { bubbles: true })); })()`);
      await until(`window.__voiceAudit.starts.length > ${count}`, lang + " playback");
      const last = await evaluate("window.__voiceAudit.starts.at(-1)");
      assert.equal(last.src, `/audio/voice-demo-${lang}.mp3`);
      assert.equal(last.state, "running");
      assert.ok(last.duration > 5);
    }
    await sleep(700);
    const starts = await evaluate("window.__voiceAudit.starts.length");
    await evaluate("window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})");
    await until("window.__voiceAudit.active === 0", "offscreen pause");
    await voiceIntoView();
    await until(`window.__voiceAudit.starts.length > ${starts}`, "visibility resume");
    assert.ok((await evaluate("window.__voiceAudit.starts.at(-1).offset")) > 0);
    await until("window.__voiceAudit.ends > 0", "natural audio end", 25000);
    assert.equal(await evaluate("window.__voiceAudit.max"), 1, "no overlapping sources");
    const button = await evaluate("(() => { const r=document.querySelector('.eco-sound').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2] })()");
    await tap(...button);
    await until("localStorage.getItem('vpvm-voice-muted') === 'true'", "mute preference");
    await cmd("Page.navigate", { url: base + "/services" });
    await until("location.pathname === '/services' && document.readyState === 'complete'", "navigation");
    await cmd("Page.navigate", { url: base });
    await until("!!document.querySelector('.eco-sound') && Object.keys(document.querySelector('.eco-sound')).some(k=>k.startsWith('__reactProps'))", "return");
    await until("document.querySelector('.eco-sound').getAttribute('aria-pressed') === 'false'", "restored mute preference");
    assert.equal(await evaluate("document.querySelector('.eco-sound').getAttribute('aria-pressed')"), "false");
    console.log("PASS", base, mobile ? "mobile" : "desktop");
  } finally {
    socket?.close();
    if (browser && browser.exitCode === null) {
      browser.kill();
      await new Promise(resolve => { browser.once("exit", resolve); setTimeout(resolve, 3000).unref(); });
    }
    if (path.basename(profile).startsWith("vpvm-voice-browser-")) await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

let dev;
try {
  dev = await createVite({ server: { host: "127.0.0.1", port: 54930 }, logLevel: "error" });
  await dev.listen();
  await new Promise(resolve => production.listen(54931, "127.0.0.1", resolve));
  const development = "http://127.0.0.1:" + dev.httpServer.address().port;
  const sizes = process.env.VOICE_TEST_DESKTOP_ONLY ? [false] : [false, true];
  const bases = process.env.VOICE_TEST_PRODUCTION_ONLY ? ["http://127.0.0.1:54931"] : [development, "http://127.0.0.1:54931"];
  const results = await Promise.allSettled(sizes.flatMap(mobile => bases.map(base => check(base, mobile))));
  for (const result of results) if (result.status === "rejected") {
    console.error(result.reason);
    process.exitCode = 1;
  }
} finally {
  await dev?.close();
  production.close();
}
