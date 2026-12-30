import { spawn } from "node:child_process";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const chrome = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const profile = await mkdtemp(path.join(tmpdir(), "vpvm-fitness-capture-"));
const browser = spawn(chrome, ["--headless=new", "--disable-gpu", "--disable-extensions", "--no-first-run",
  "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"], { windowsHide: true, stdio: "ignore" });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
let socket;
try {
  let port;
  for (let i = 0; i < 150 && !port; i++) {
    try { port = Number((await readFile(path.join(profile, "DevToolsActivePort"), "utf8")).split("\n")[0]); } catch {}
    if (!port) await sleep(100);
  }
  if (!port) throw new Error("Chrome did not start");
  const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  socket = new WebSocket(pages.find(p => p.type === "page").webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data), request = pending.get(message.id);
    if (!request) return;
    pending.delete(message.id);
    if (message.error) request.reject(message.error); else request.resolve(message.result);
  };
  const command = (method, params = {}) => new Promise((resolve, reject) => {
    const next = ++id; pending.set(next, { resolve, reject });
    socket.send(JSON.stringify({ id: next, method, params }));
  });
  await command("Page.enable");
  await command("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const source = pathToFileURL(path.join(root, "public/demos/fitness-studio/index.html")).href;
  for (const [view, file] of [["home","01-hero"], ["training","02-training"], ["facilities","03-facilities"],
    ["plans","04-membership"], ["assistant","05-assistant"]]) {
    await command("Page.navigate", { url: `${source}#${view}` });
    for (let i = 0; i < 100; i++) {
      const result = await command("Runtime.evaluate", { expression:
        `location.hash === '#${view}' && !!document.querySelector('#content')?.children.length`, returnByValue: true });
      if (result.result.value) break;
      await sleep(100);
    }
    await sleep(600);
    const shot = await command("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    await writeFile(path.join(root, "public/work/gym-fitness", file + ".png"), Buffer.from(shot.data, "base64"));
  }
} finally {
  socket?.close(); browser.kill();
  await new Promise(resolve => { if (browser.exitCode !== null) resolve(); else { browser.once("exit", resolve); setTimeout(resolve, 3000).unref(); } });
  if (path.dirname(profile) === tmpdir() && path.basename(profile).startsWith("vpvm-fitness-capture-"))
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}

