// Chrome/Edge smoke test for autoplay recovery and language playback.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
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
async function until(check, label, timeout = 25000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    try { const value = await check(); if (value) return value; } catch { /* retry */ }
    await sleep(120);
  }
  throw new Error(`Timed out: ${label}`);
}
const profile = await mkdtemp(path.join(tmpdir(), "vpvm-voice-browser-"));
let server, browser, socket;
try {
  server = await createServer({ server: { host: "127.0.0.1", port: 54882 }, logLevel: "error" });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  browser = spawn(chrome, ["--headless=new", "--disable-gpu", "--no-first-run",
    "--autoplay-policy=user-gesture-required", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"],
  { windowsHide: true, stdio: "ignore" });
  const port = await until(async () => Number((await readFile(path.join(profile, "DevToolsActivePort"), "utf8")).split("\n")[0]), "Chrome startup");
  const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  socket = new WebSocket(pages.find((page) => page.type === "page").webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map();
  socket.onmessage = ({ data }) => {
    const msg = JSON.parse(data);
    if (!pending.has(msg.id)) return;
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
  };
  const command = (method, params = {}) => new Promise((resolve, reject) => {
    const next = ++id;
    pending.set(next, { resolve, reject });
    socket.send(JSON.stringify({ id: next, method, params }));
  });
  const evaluate = async (expression) => {
    const result = await command("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error("Browser evaluation failed");
    return result.result.value;
  };
  await command("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await command("Page.enable");
  // Force the first attempt to be blocked, then use the real media API after a trusted gesture.
  await command("Page.addScriptToEvaluateOnNewDocument", { source: `
    window.audioAttempts = []; window.audioAllowed = false;
    document.addEventListener("pointerdown", e => { if (e.isTrusted) window.audioAllowed = true; }, true);
    const originalPlay = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function() {
      if (!(this instanceof HTMLAudioElement)) return originalPlay.call(this);
      window.audioAttempts.push(this.src);
      if (!window.audioAllowed) return Promise.reject(new DOMException("Blocked for test", "NotAllowedError"));
      return originalPlay.call(this);
    };
  ` });
  await command("Page.navigate", { url: base });
  await until(() => evaluate('document.querySelector(".eco-sound")?.getAttribute("aria-pressed") === "true"'), "default unmuted");
  await until(() => evaluate('window.audioAttempts?.length > 0'), "blocked autoplay").catch(async (error) => {
    const state = await evaluate(`({ attempts: window.audioAttempts, voice: document.querySelector(".eco-call")?.textContent,
      rect: document.querySelector(".eco")?.getBoundingClientRect().toJSON(), hidden: document.hidden,
      audio: document.querySelector(".eco audio")?.outerHTML })`);
    throw new Error(error.message + ": " + JSON.stringify(state));
  });
  await command("Input.dispatchMouseEvent", { type: "mousePressed", x: 10, y: 10, button: "left", clickCount: 1 });
  await command("Input.dispatchMouseEvent", { type: "mouseReleased", x: 10, y: 10, button: "left", clickCount: 1 });
  const playing = (file) => evaluate(`(() => { const a = document.querySelector(".eco audio");
    return a && !a.paused && a.currentTime > 0 && a.src.endsWith(${JSON.stringify(file)}); })()`);
  await until(() => playing("/audio/voice-demo-hinglish.mp3"), "recovered Hinglish playback");
  for (const lang of ["en", "hi"]) {
    await evaluate(`(() => { const select = document.querySelector(".eco-voice select");
      select.value = "${lang}"; select.dispatchEvent(new Event("change", { bubbles: true })); })()`);
    await until(() => playing(`/audio/voice-demo-${lang}.mp3`), `${lang} playback`);
  }
  await evaluate('document.querySelector(".eco-sound").click()');
  await until(() => evaluate('document.querySelector(".eco audio").paused && document.querySelector(".eco audio").muted && localStorage.getItem("vpvm-voice-muted") === "true"'), "mute");
  await command("Page.navigate", { url: base + "/?reload=1" });
  await until(() => evaluate('document.querySelector(".eco-sound")?.getAttribute("aria-pressed") === "false"'), "saved mute preference");
  console.log("Voice browser smoke passed: blocked autoplay recovery, three recordings and mute persistence.");
} finally {
  socket?.close();
  if (browser && browser.exitCode === null) {
    browser.kill();
    await new Promise((resolve) => { browser.once("exit", resolve); setTimeout(resolve, 3000).unref(); });
  }
  await server?.close();
  const resolved = await realpath(profile);
  if (path.dirname(resolved) === await realpath(tmpdir()) && path.basename(resolved).startsWith("vpvm-voice-browser-")) {
    await rm(resolved, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
