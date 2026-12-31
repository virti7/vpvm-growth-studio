import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createServer as createNetServer } from "node:net";
import { createServer } from "vite";

let server;
let base;
const sent = [];
const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };
const scriptUrl = "https://script.google.com/macros/s/test-deployment/exec";

before(async () => {
  process.env.GOOGLE_APPS_SCRIPT_URL = scriptUrl;
  process.env.ENQUIRY_SECRET = "test-secret-at-least-32-characters-long";
  globalThis.fetch = async (url, options) => {
    if (String(url) === scriptUrl) {
      const payload = JSON.parse(options.body);
      sent.push(payload);
      return Response.json({ success: true, enquiryId: payload.id, emailSent: false });
    }
    return originalFetch(url, options);
  };
  const probe = createNetServer();
  await new Promise((resolve) => probe.listen(0, "127.0.0.1", resolve));
  const port = probe.address().port;
  await new Promise((resolve) => probe.close(resolve));
  server = await createServer({ server: { host: "127.0.0.1", port, strictPort: true }, logLevel: "error" });
  await server.listen();
  base = `http://127.0.0.1:${server.httpServer.address().port}`;
});

after(async () => {
  await server?.close();
  globalThis.fetch = originalFetch;
  for (const key of ["GOOGLE_APPS_SCRIPT_URL", "ENQUIRY_SECRET"]) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
});

const payload = (source, offer = "") => ({
  requestId: randomUUID(), name: "Test Customer", business: "Test Studio",
  email: "customer@example.com", phone: "+91 9876543210",
  services: ["Web Development", "AI Chatbots"], offer,
  budget: "₹10,000 – ₹15,000", timeline: "ASAP", description: "A project enquiry",
  source, company_url: "",
});
const post = (body, headers = {}) => originalFetch(`${base}/api/leads`, {
  method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body),
});

test("renders both forms and sends Home and pricing Contact enquiries", async () => {
  for (const path of ["/", "/contact?offer=growth"]) {
    const page = await originalFetch(base + path);
    assert.equal(page.status, 200);
    const html = await page.text();
    assert.match(html, /Start your project/);
    assert.doesNotMatch(html, /test-secret-at-least-32-characters-long|test-deployment/);
  }
  for (const [source, offer] of [["Home", ""], ["Contact", "growth"]]) {
    const response = await post(payload(source, offer));
    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), { success: true });
    const enquiry = sent.at(-1);
    assert.equal(enquiry.sourcePage, source);
    assert.equal(enquiry.secret, "test-secret-at-least-32-characters-long");
    assert.deepEqual(enquiry.services, ["Web Development", "AI Chatbots"]);
    assert.equal(enquiry.pricingPackage, offer ? "Growth · ₹8,999" : "");
  }
});

test("rejects invalid, spam, cross-origin and oversized requests", async () => {
  assert.equal((await post({ ...payload("Home"), email: "invalid" })).status, 400);
  assert.equal((await post({ ...payload("Home"), company_url: "spam" })).status, 400);
  assert.equal((await post(payload("Home"), { Origin: "https://attacker.example" })).status, 403);
  assert.equal((await post({ ...payload("Home"), description: "a".repeat(40000) })).status, 413);
});

test("returns a rate limit or failure without leaking upstream details", async () => {
  globalThis.fetch = async (url, options) => String(url) === scriptUrl
    ? Response.json({ success: false, error: "Hourly limit exceeded" }) : originalFetch(url, options);
  const limited = await post(payload("Home"));
  assert.equal(limited.status, 429);
  assert.deepEqual(await limited.json(), { success: false });
  globalThis.fetch = async (url, options) => String(url) === scriptUrl
    ? new Response("invalid response") : originalFetch(url, options);
  assert.equal((await post(payload("Home"))).status, 503);
});
