// Optional local Chrome smoke test. All provider requests are intercepted.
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
if (!chrome) throw new Error("Set CHROME_PATH to a Chrome or Edge executable.");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(check, label, timeout = 45000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    try { const result = await check(); if (result) return result; } catch { /* retry */ }
    await sleep(150);
  }
  throw new Error(`Timed out: ${label}`);
}

process.env.GOOGLE_APPS_SCRIPT_URL = "https://script.google.com/macros/s/test-deployment/exec";
process.env.ENQUIRY_SECRET = "test-secret-at-least-32-characters-long";
const nativeFetch = globalThis.fetch;
const enquiries = [];
let mode = "hold";
let release;
globalThis.fetch = async (url, options) => {
  if (String(url) !== process.env.GOOGLE_APPS_SCRIPT_URL) return nativeFetch(url, options);
  const payload = JSON.parse(options.body);
  enquiries.push(payload);
  if (mode === "hold") await new Promise((resolve) => { release = resolve; });
  return mode === "fail" ? Response.json({ success: false, error: "Storage failed" })
    : Response.json({ success: true, enquiryId: payload.id, emailSent: false });
};

const profile = await mkdtemp(path.join(tmpdir(), "vpvm-enquiry-browser-"));
let browser;
let server;
let socket;
try {
  server = await createServer({ server: { host: "127.0.0.1", port: 0 }, logLevel: "error" });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  browser = spawn(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
    "--disable-background-networking", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost",
    "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"],
  { windowsHide: true, stdio: ["ignore", "ignore", "pipe"] });
  let browserError = "";
  browser.stderr.on("data", (chunk) => { browserError = (browserError + chunk.toString()).slice(-2000); });
  browser.on("error", (error) => { browserError = error.message; });
  const port = await until(async () => Number((await readFile(path.join(profile, "DevToolsActivePort"), "utf8")).split("\n")[0]), "Chrome startup", 15000)
    .catch(() => { throw new Error(`Chrome startup failed (exit ${browser.exitCode}): ${browserError}`); });
  const pages = await (await nativeFetch(`http://127.0.0.1:${port}/json/list`)).json();
  socket = new WebSocket(pages.find((page) => page.type === "page").webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message)); else resolve(message.result);
    }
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
  const navigate = async (url, selector) => {
    await command("Page.navigate", { url });
    await until(() => evaluate(`!!document.querySelector(${JSON.stringify(selector)}) && location.href === ${JSON.stringify(url)}`), "form rendering");
    await until(() => evaluate(`(() => {
      const button = [...document.querySelectorAll(${JSON.stringify(selector)} + " button")].find(b => b.textContent.trim() === "AI Chatbots");
      if (!button) return false;
      if (button.getAttribute("aria-pressed") !== "true") button.click();
      return button.getAttribute("aria-pressed") === "true";
    })()`), "form hydration");
  };
  const fill = async () => evaluate(`(() => {
    const form = document.querySelector("form.home-brief, form.cp-form");
    const values = {name:"Browser Test", business:"Test Studio", email:"test@example.com",
      whatsapp:"+91 9876543210", description:"Browser smoke test"};
    for (const [name, value] of Object.entries(values)) {
      const el = form.elements.namedItem(name);
      const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
      el.dispatchEvent(new Event("input", {bubbles:true}));
    }
    for (const [name, value] of [["budget","₹5,000 – ₹10,000"],["timeline","ASAP"]]) {
      form.elements.namedItem(name).value = value;
      form.elements.namedItem(name).dispatchEvent(new Event("change", {bubbles:true}));
    }
    return form.checkValidity();
  })()`);
  const submit = () => evaluate('document.querySelector("form.home-brief, form.cp-form").requestSubmit()');
  await navigate(base + "/#contact", "form.home-brief");
  assert.equal(await evaluate('document.querySelector("form.home-brief").checkValidity()'), false);
  assert.equal(await fill(), true);
  await submit();
  await until(() => release, "provider request", 15000).catch(async (error) => {
    const state = await evaluate(`(() => {
      const f = document.querySelector("form.home-brief");
      return { valid: f?.checkValidity(), fields: [...f.elements].filter(e => e.name).map(e => [e.name, !!e.value, e.validity.valid]),
        alert: f?.querySelector('[role=alert]')?.textContent, button: f?.querySelector('[type=submit]')?.textContent,
        };
    })()`);
    throw new Error(`${error.message}: ${JSON.stringify(state)}`);
  });
  await until(() => evaluate('document.querySelector(".home-brief-primary").disabled && document.querySelector(".home-brief-primary").textContent.includes("Sending enquiry")'), "loading state");
  mode = "success";
  release();
  await until(() => evaluate('document.querySelector(".home-brief [role=status]")?.textContent.includes("Thank you!")'), "home success");
  assert.equal(enquiries[0].sourcePage, "Home");
  assert.ok(enquiries[0].services.includes("AI Chatbots"));
  await navigate(base + "/contact?offer=growth", "form.cp-form");
  mode = "fail";
  assert.equal(await fill(), true);
  await submit();
  await until(() => evaluate('!!document.querySelector(".cp-alert-err")'), "failure state");
  assert.equal(await evaluate('document.querySelector(".cp-form").elements.name.value'), "Browser Test");
  mode = "success";
  await submit();
  await until(() => evaluate('!!document.querySelector(".contact-done")'), "contact success");
  assert.equal(enquiries.at(-1).sourcePage, "Contact");
  assert.match(enquiries.at(-1).pricingPackage, /Growth/);
  assert.ok(enquiries.at(-1).services.includes("AI Chatbots"));
  assert.equal(enquiries.at(-1).id, enquiries.at(-2).id);
  console.log("Browser smoke test passed: validation, loading, success, failure, retry and pricing.");
} finally {
  mode = "success";
  release?.();
  socket?.close();
  if (browser && browser.exitCode === null) {
    browser.kill();
    await new Promise((resolve) => { browser.once("exit", resolve); setTimeout(resolve, 3000).unref(); });
  }
  await server?.close();
  globalThis.fetch = nativeFetch;
  const resolved = await realpath(profile);
  if (path.dirname(resolved) === await realpath(tmpdir()) && path.basename(resolved).startsWith("vpvm-enquiry-browser-")) {
    await rm(resolved, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
