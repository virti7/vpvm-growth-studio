// Local visual-theme smoke audit. Requires Chrome or Edge and Node 22+.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createServer } from "vite";

const chrome = process.env.CHROME_PATH || [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
].find(existsSync);
if (!chrome) throw new Error("Set CHROME_PATH to Chrome or Edge.");
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(check, label) {
  for (let i = 0; i < 200; i++) {
    try { const result = await check(); if (result) return result; } catch { /* retry */ }
    await sleep(150);
  }
  throw new Error(`Timed out: ${label}`);
}
const profile = await mkdtemp(path.join(tmpdir(), "vpvm-theme-browser-"));
let browser, server, socket;
try {
  server = await createServer({ server: { host: "127.0.0.1", port: 54881 }, logLevel: "error" });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  browser = spawn(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", "--disable-breakpad", "--disable-crash-reporter",
    "--disable-background-networking", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"],
  { windowsHide: true, stdio: "ignore" });
  const port = await until(async () => Number((await readFile(path.join(profile, "DevToolsActivePort"), "utf8")).split("\n")[0]), "browser");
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
    if (result.exceptionDetails) throw new Error("Evaluation failed");
    return result.result.value;
  };
  const checkTutorialsThumbnail = async (label) => {
    const images = await evaluate(`(async () => {
      const images = [...document.querySelectorAll('img[src*="/work/tutorials/01-homepage.webp"]')];
      for (const image of images) { image.loading = 'eager'; await image.decode(); }
      return images.map(image => ({ width: image.naturalWidth, height: image.naturalHeight,
        fit: getComputedStyle(image).objectFit }));
    })()`);
    assert.ok(images.length && images.every(image => image.width === 1586 && image.height === 992 && image.fit === "contain"),
      `${label} Tutorials thumbnail`);
  };
  await command("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await command("Page.navigate", { url: base });
  await until(() => evaluate('!!document.querySelector(".nav")'), "home");
  const routes = process.env.FITNESS_ONLY ? ["/work/gym-fitness"] : ["/", "/services", "/work", "/process", "/pricing", "/about", "/contact",
    "/work/gym-fitness", "/work/pet-clinic", "/work/tutorials", "/work/zipdrop", "/work/skilllab"];
  for (const theme of ["light", "dark"]) {
    await evaluate(`localStorage.setItem("vpvm-theme", "${theme}")`);
    for (const route of routes) {
      const url = base + route;
      await command("Page.navigate", { url });
      await until(() => evaluate(`location.href === ${JSON.stringify(url)} && document.documentElement.dataset.theme === "${theme}" && !!document.querySelector("main h1")`), route);
      await sleep(400);
      const result = await evaluate(`(() => {
        const css = e => getComputedStyle(e);
        const headings = [...document.querySelectorAll("main h1, main h2")].slice(0, 4).map(e => ({
          text: e.textContent.trim().slice(0, 48), color: css(e).color,
          marker: e.querySelector(".vp-type-marker") ? css(e.querySelector(".vp-type-marker")).color : null
        }));
        const lightSurfaces = [...document.querySelectorAll(".eco-window, .sv6, .bento-card, .proof-card, .service-explorer, .story-workspace, .contact-page-form, .home-brief, .pricing-card, .phone")]
          .filter(e => { const c = css(e).backgroundColor.match(/[\\d.]+/g); return c && c.length >= 3 && +c[0] > 210 && +c[1] > 210 && +c[2] > 210; })
          .map(e => e.className);
        const ambient = css(document.querySelector(".ambient-site")).getPropertyValue("--ambient-base").trim();
        const sectionSurfaces = [...document.querySelectorAll("main section:not(section section), main .dark-section")]
          .map(e => ({ name: e.className, color: css(e).backgroundColor, image: css(e).backgroundImage }));
        return { width: document.documentElement.scrollWidth, headings, lightSurfaces, ambient, sectionSurfaces };
      })()`);
      assert.ok(result.width <= 1440, `${route} ${theme} overflows: ${result.width}`);
      assert.ok(result.headings.length, `${route} missing headings`);
      if (route === "/" || route === "/work") {
        await checkTutorialsThumbnail(`${theme} ${route} desktop`);
        await command("Emulation.setDeviceMetricsOverride", { width: 768, height: 1024, deviceScaleFactor: 1, mobile: false });
        await checkTutorialsThumbnail(`${theme} ${route} tablet`);
        assert.ok(await evaluate("document.documentElement.scrollWidth <= 768"), `${theme} ${route} tablet overflow`);
        await command("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
      }
      if (route === "/work/gym-fitness") {
        assert.equal(await evaluate('document.querySelector("main h1").textContent'), "Gym & Fitness");
        assert.equal(await evaluate('document.querySelector("a[href*=fitness-studio]")?.getAttribute("href")'),
          "/demos/fitness-studio/index.html");
      }
      if (route === "/work/tutorials") {
        assert.equal(await evaluate('document.querySelector("main h1").textContent'), "Tutorials");
        assert.equal(await evaluate('document.querySelector("a[href*=tutorials]")?.getAttribute("href")'),
          "/demos/tutorials/index.html");
        const expected = ["01-homepage.webp", "02-course-selection.webp", "03-faculty-approach.webp",
          "04-batch-schedule.webp", "05-admissions-assistant.webp"];
        for (const width of [1440, 768, 390]) {
          await command("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: false });
          const images = await evaluate(`(async () => {
            const images = [...document.querySelectorAll('main img[src*="/work/tutorials/"]')];
            for (const image of images) { image.loading = 'eager'; await image.decode(); }
            return images.map(image => ({ name: image.getAttribute('src').split('/').pop(),
              width: image.naturalWidth, height: image.naturalHeight,
              fit: getComputedStyle(image).objectFit }));
          })()`);
          assert.deepEqual(images.map(image => image.name), expected, `${theme} ${width}px Tutorials images`);
          assert.ok(images.every(image => image.width > 0 && image.height > 0 && image.fit === "contain"),
            `${theme} ${width}px Tutorials image dimensions`);
          assert.ok(await evaluate(`document.documentElement.scrollWidth <= ${width}`), `${theme} ${width}px overflow`);
        }
        await command("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
        await until(() => evaluate(`(() => {
          const button = document.querySelector('.shot-btn');
          const props = button && Object.keys(button).find(key => key.startsWith('__reactProps$'));
          return !!props && typeof button[props].onClick === 'function';
        })()`), "Tutorials gallery hydration");
        for (let index = 0; index < 4; index++) {
          await evaluate(`document.querySelectorAll('.shot-btn')[${index}].click()`);
          await until(() => evaluate(`!!document.querySelector('.lb-img img')`), "Tutorials lightbox");
          const opened = await evaluate(`(async () => {
            const image = document.querySelector('.lb-img img');
            await image.decode();
            return image.getAttribute('src').split('/').pop();
          })()`);
          assert.equal(opened, expected[index + 1], "Gallery opens the selected full-size image");
          await evaluate(`document.querySelector('.lb-x').click()`);
          await until(() => evaluate(`!document.querySelector('.lb-img img')`), "Close Tutorials lightbox");
        }
        assert.equal(await evaluate(`document.querySelector('.case-facts div:nth-child(2) dd').textContent`), "Education");
        assert.equal(await evaluate(`document.querySelector('.case-head .k').textContent`), "Website Demo · Education");
      }
      assert.equal(await evaluate('!!document.querySelector(".vpvm-cursor-glow, .ambient-light")'), false,
        "Ambient splashes and cursor glow are absent");
      if (route === "/") {
        const baseColour = await evaluate('getComputedStyle(document.querySelector(".midnight-atmosphere")).backgroundColor');
        assert.equal(baseColour, theme === "dark" ? "rgb(5, 6, 13)" : "rgb(250, 249, 246)");
      }
      if (theme === "dark") {
        assert.equal(result.ambient, "#05060d", `${route} dark ambient background`);
        for (const surface of result.sectionSurfaces) {
          assert.equal(surface.color, "rgba(0, 0, 0, 0)", `${route} ${surface.name} section colour`);
          assert.equal(surface.image, "none", `${route} ${surface.name} section image`);
        }
        assert.deepEqual(result.lightSurfaces, [], `${route} bright surfaces`);
        for (const heading of result.headings) {
          if (heading.marker) assert.equal(heading.marker, "rgb(208, 255, 53)", `${route} marker`);
        }
      }
      console.log(theme, route, JSON.stringify(result.headings));
      if (process.env.THEME_SCREENSHOTS && ["/", "/contact", "/process"].includes(route)) {
        const shot = await command("Page.captureScreenshot", { format: "png" });
        await writeFile(path.join(process.env.THEME_SCREENSHOTS, `${theme}-${route.replaceAll("/", "_")}.png`), Buffer.from(shot.data, "base64"));
      }
    }
  }
  await until(() => evaluate('document.querySelector(".nav .tgl")?.getAttribute("aria-pressed") === "true"'), "theme hydration");
  await evaluate('document.querySelector(".nav .tgl").click()');
  await until(() => evaluate('document.documentElement.dataset.theme === "light" && localStorage.getItem("vpvm-theme") === "light"'), "theme toggle");
  await command("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
  for (const theme of ["light", "dark"]) {
    await evaluate(`localStorage.setItem("vpvm-theme", "${theme}")`);
    const mobileRoutes = process.env.FITNESS_ONLY ? ["/work/gym-fitness"] : ["/", "/work", "/services", "/process", "/pricing", "/about", "/contact"];
    for (const route of mobileRoutes) {
      const url = base + route;
      await command("Page.navigate", { url });
      await until(() => evaluate(`location.href === ${JSON.stringify(url)} && document.documentElement.dataset.theme === "${theme}" && !!document.querySelector("main h1")`), `mobile ${route}`);
      assert.ok(await evaluate("document.documentElement.scrollWidth <= 390"), `${theme} ${route} mobile overflow`);
      if (route === "/" || route === "/work") await checkTutorialsThumbnail(`${theme} ${route} mobile`);
    }
  }
  await command("Page.navigate", { url: base + "/demos/fitness-studio/index.html#trial" });
  await until(() => evaluate('!!document.querySelector(".trial-form")'), "fitness demo trial form");
  await evaluate(`document.querySelector('.trial-form input').value = 'Demo visitor'; document.querySelector('.trial-form').requestSubmit()`);
  assert.ok((await evaluate('document.querySelector("#trial-status").textContent')).includes("No information was sent"));
  await command("Page.navigate", { url: base + "/demos/tutorials/index.html" });
  await until(() => evaluate('!!document.querySelector(".hero-photo img")?.naturalWidth'), "tutorials demo hero image");
  assert.equal(await evaluate('document.querySelector("h1").innerText.replace(/\\s+/g, " ").trim()'), "Learn Better. Achieve More.");
  assert.equal(await evaluate('document.querySelectorAll(".course").length'), 4);
} finally {
  socket?.close();
  if (browser && browser.exitCode === null) {
    browser.kill();
    await new Promise((resolve) => { browser.once("exit", resolve); setTimeout(resolve, 3000).unref(); });
  }
  await server?.close();
  const resolved = await realpath(profile);
  if (path.dirname(resolved) === await realpath(tmpdir()) && path.basename(resolved).startsWith("vpvm-theme-browser-")) {
    try { await rm(resolved, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
    catch (error) { if (error.code !== "EBUSY" && error.code !== "EPERM") throw error; }
  }
}
