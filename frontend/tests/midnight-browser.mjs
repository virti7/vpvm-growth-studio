// Run after npm run build. Set CHROME_PATH to Chrome or Edge if needed.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, realpath, rm, stat, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { createServer as createVite } from "vite";

const browserPath = process.env.CHROME_PATH || [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find(existsSync);
if (!browserPath) throw new Error("Set CHROME_PATH to Chrome or Edge.");
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const root = path.resolve(".vercel/output/static");
const handler = (await import("../.vercel/output/functions/__server.func/index.mjs")).default;
const mime = { ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml",
  ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".ico": "image/x-icon" };
const production = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://127.0.0.1:54932");
    const file = path.resolve(root, "." + decodeURIComponent(url.pathname));
    if (file.startsWith(root + path.sep)) {
      try {
        if ((await stat(file)).isFile()) {
          res.setHeader("Content-Type", mime[path.extname(file)] || "application/octet-stream");
          res.end(await readFile(file));
          return;
        }
      } catch { /* Pass routes to the application. */ }
    }
    const response = await handler.fetch(new Request(url, { method: req.method, headers: req.headers }));
    res.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) Readable.fromWeb(response.body).pipe(res); else res.end();
  } catch { res.writeHead(500); res.end(); }
});

const profile = await mkdtemp(path.join(tmpdir(), "vpvm-midnight-browser-"));
let vite, browser, socket;
try {
  console.log("Starting development and Vercel output servers");
  vite = await createVite({ server: { host: "127.0.0.1", port: 54882 }, logLevel: "error" });
  await vite.listen();
  console.log("Development server ready");
  await new Promise(resolve => production.listen(54932, "127.0.0.1", resolve));
  browser = spawn(browserPath, ["--headless=new", "--disable-gpu", "--disable-extensions", "--no-first-run",
    "--disable-background-networking", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"],
  { windowsHide: true, stdio: "ignore" });
  let port;
  for (let i = 0; i < 150 && !port; i++) {
    try { port = Number((await readFile(path.join(profile, "DevToolsActivePort"), "utf8")).split("\n")[0]); } catch {}
    if (!port) await sleep(100);
  }
  assert.ok(port, "Browser started");
  console.log("Browser ready");
  const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  socket = new WebSocket(pages.find(page => page.type === "page").webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map();
  socket.onmessage = ({ data }) => {
    const msg = JSON.parse(data), request = pending.get(msg.id);
    if (!request) return;
    pending.delete(msg.id);
    clearTimeout(request.timeout);
    if (msg.error) request.reject(msg.error); else request.resolve(msg.result);
  };
  const command = (method, params = {}) => new Promise((resolve, reject) => {
    const next = ++id;
    const timeout = setTimeout(() => { pending.delete(next); reject(new Error(`CDP timeout: ${method}`)); }, 20000);
    pending.set(next, { resolve, reject, timeout });
    socket.send(JSON.stringify({ id: next, method, params }));
  });
  const evaluate = async expression => {
    const result = await command("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  };
  const until = async expression => {
    for (let i = 0; i < 150; i++) {
      try { if (await evaluate(expression)) return; } catch {}
      await sleep(100);
    }
    throw new Error(`Timed out: ${expression}`);
  };
  await command("Page.enable");
  await command("Runtime.enable");
  await command("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  assert.equal(await evaluate("1 + 1"), 2);
  await command("Page.addScriptToEvaluateOnNewDocument", { source: `localStorage.setItem('vpvm-theme', 'dark');` });
  for (const base of ["http://127.0.0.1:54882", "http://127.0.0.1:54932"]) {
    const response = await fetch(base);
    assert.equal(response.status, 200, `Server responds: ${base}`);
    await response.text();
  }
  for (const [name, base] of [["development", "http://127.0.0.1:54882"], ["Vercel output", "http://127.0.0.1:54932"]]) {
    for (const route of ["/", "/services", "/process", "/about", "/contact", "/pricing", "/work"]) {
      console.log(name, route);
      await command("Page.navigate", { url: base + route });
      await until(`location.href === ${JSON.stringify(base + route)} && !!document.querySelector('.midnight-network') && !!document.querySelector('main h1')`);
      await evaluate(`localStorage.setItem('vpvm-theme','dark'); document.documentElement.dataset.theme = 'dark'`);
      await until(`(() => { const c = document.querySelector('.midnight-network'); return c.width >= c.clientWidth && c.clientWidth > 300 && c.height >= c.clientHeight; })()`);
      const dark = await evaluate(`(() => { const css = s => getComputedStyle(document.querySelector(s)); return {
        base: css('.midnight-atmosphere').backgroundColor, glow: !!document.querySelector('.vpvm-cursor-glow'),
        atmosphereImage: css('.midnight-atmosphere').backgroundImage,
        card: getComputedStyle(document.documentElement).getPropertyValue('--vp-dark-card').trim() }; })()`);
      assert.equal(dark.base, "rgb(5, 6, 13)");
      assert.equal(dark.atmosphereImage, "none");
      assert.equal(dark.glow, false);
      assert.equal(dark.card, "#121625");
      const chrome = await evaluate(`(() => { const nav = getComputedStyle(document.querySelector('.nav'));
        const foot = getComputedStyle(document.querySelector('.foot'));
        return [nav.backgroundColor, nav.borderBottomColor, foot.backgroundColor, foot.borderTopColor]; })()`);
      assert.deepEqual(chrome, ["rgb(13, 16, 27)", "rgb(37, 41, 56)", "rgb(13, 16, 27)", "rgb(37, 41, 56)"],
        "Dark navigation and footer have solid matching surfaces and dividers");
      if (route === "/") {
        const networkPixels = `(() => { const c = document.querySelector('.midnight-network');
          const data = c.getContext('2d').getImageData(0,0,c.width,c.height).data;
          let lit = 0, yellow = 0, other = 0;
          for (let i=0;i<data.length;i+=4) if (data[i+3] > 15) {
            lit++; if (data[i+1] > data[i+2] * 1.4 && data[i+1] > data[i]) yellow++; else other++;
          } return { lit, yellow, other }; })()`;
        await sleep(300);
        assert.equal((await evaluate(networkPixels)).lit, 0, "No autonomous canvas polygons");
        await command("Input.dispatchMouseEvent", { type: "mouseMoved", x: 720, y: 450 });
        await sleep(400);
        const connected = await evaluate(networkPixels);
        assert.ok(connected.yellow > 50, `Cursor creates a yellow local network: ${JSON.stringify(connected)}`);
        assert.equal(connected.other, 0, "No purple network edges");
        await command("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1000, y: 500 });
        await sleep(400);
        assert.ok((await evaluate(networkPixels)).yellow > 50, "Network follows the cursor");
        await evaluate(`window.dispatchEvent(new Event('blur'))`);
        await until(`(${networkPixels}).lit === 0`);
        await evaluate(`(() => { window.__scrollFrames = []; let previous = 0;
          const tick = now => { if (previous) window.__scrollFrames.push(now - previous); previous = now;
            if (window.__scrollFrames.length < 120) requestAnimationFrame(tick); }; requestAnimationFrame(tick); })()`);
        for (let step = 0; step < 8; step++) {
          await command("Input.dispatchMouseEvent", { type: "mouseWheel", x: 1000, y: 600, deltaY: 220, deltaX: 0 });
          await sleep(32);
        }
        await sleep(500);
        const scroll = await evaluate(`({ y: scrollY, width: document.documentElement.scrollWidth, viewport: innerWidth,
          frames: window.__scrollFrames.slice().sort((a,b) => a-b) })`);
        assert.ok(scroll.y > 0, "Native wheel scroll advances the page");
        assert.ok(scroll.width <= scroll.viewport, "No horizontal page overflow");
        console.log(`${name}: wheel scroll ${Math.round(scroll.y)}px, p95 frame interval ${scroll.frames[Math.floor(scroll.frames.length * .95)]?.toFixed(1)}ms`);
        await evaluate(`window.scrollTo({ top: 0, behavior: 'instant' })`);
      }
      if (route === "/" && process.env.MIDNIGHT_SCREENSHOT) {
        const shot = await command("Page.captureScreenshot", { format: "png" });
        await writeFile(`${process.env.MIDNIGHT_SCREENSHOT}-${name.startsWith("Vercel") ? "production" : "dev"}.png`, Buffer.from(shot.data, "base64"));
      }
      await evaluate(`localStorage.setItem('vpvm-theme', 'light'); document.documentElement.dataset.theme = 'light'`);
      await until(`getComputedStyle(document.querySelector('.midnight-atmosphere')).backgroundColor === 'rgb(250, 249, 246)'`);
      assert.equal(await evaluate(`!!document.querySelector('.vpvm-cursor-glow, .ambient-light')`), false);
      if (route === "/") {
        await command("Input.dispatchMouseEvent", { type: "mouseMoved", x: 710, y: 420 });
        await until(`(() => { const c = document.querySelector('.midnight-network');
          const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
          for (let i=0;i<d.length;i+=4) if (d[i+3]>25 && d[i+2]>d[i]*1.4 && d[i+2]>d[i+1]*1.4) return true;
          return false; })()`);
        await evaluate(`window.dispatchEvent(new Event('blur'))`);
      }
    }
    await command("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await evaluate(`localStorage.setItem('vpvm-theme', 'dark'); document.documentElement.dataset.theme = 'dark'`);
    await sleep(250); // Allow the media-query change event to settle.
    const staticSample = `(() => { const c = document.querySelector('.midnight-network');
      const data = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let sum = 0; for (let i=3; i<data.length; i+=4) sum += data[i] * (1 + i % 251); return sum; })()`;
    const reducedSample = await evaluate(staticSample);
    await sleep(250);
    assert.equal(await evaluate(staticSample), reducedSample, "Reduced-motion network is static");
    await command("Emulation.setEmulatedMedia", { features: [] });
    await command("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await command("Emulation.setTouchEmulationEnabled", { enabled: true });
    assert.ok(await evaluate(`document.documentElement.scrollWidth <= innerWidth`), "Mobile page does not overflow");
    await until(`matchMedia('(hover: none), (pointer: coarse)').matches`);
    await until(`(${staticSample}) > 0`);
    const mobileFirst = await evaluate(staticSample);
    await sleep(700);
    assert.notEqual(await evaluate(staticSample), mobileFirst, "Touch network animates without interaction");
    await evaluate(`document.documentElement.dataset.theme = 'light'`);
    await until(`(() => { const c = document.querySelector('.midnight-network');
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      for (let i=0;i<d.length;i+=4) if (d[i+3]>25 && d[i+2]>d[i]*1.4 && d[i+2]>d[i+1]*1.4) return true;
      return false; })()`);
    await evaluate(`document.documentElement.dataset.theme = 'dark'`);
    await command("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await sleep(250);
    assert.equal(await evaluate(staticSample), 0, "Reduced motion removes mobile animation");
    await command("Emulation.setEmulatedMedia", { features: [] });
    await evaluate(`document.querySelector('.burger').click()`);
    assert.equal(await evaluate(`getComputedStyle(document.querySelector('.mobile-links')).backgroundColor`),
      "rgb(13, 16, 27)", "Dark mobile navigation matches the navbar");
    await evaluate(`document.querySelector('.burger').click()`);
    await command("Emulation.setTouchEmulationEnabled", { enabled: false });
    await command("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    console.log(`${name}: routes, sparse dark network, light mode and reduced motion passed`);
  }
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  socket?.close();
  if (browser && browser.exitCode === null) {
    browser.kill();
    await new Promise(resolve => { browser.once("exit", resolve); setTimeout(resolve, 3000).unref(); });
  }
  await vite?.close();
  if (production.listening) {
    production.closeAllConnections();
    await new Promise(resolve => production.close(resolve));
  }
  const resolved = await realpath(profile);
  if (path.dirname(resolved) === await realpath(tmpdir()) && path.basename(resolved).startsWith("vpvm-midnight-browser-")) {
    await rm(resolved, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
