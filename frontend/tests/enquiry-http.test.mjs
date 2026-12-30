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

before(async () => {
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  process.env.RESEND_API_KEY = "test-key";
  process.env.LEAD_FROM_EMAIL = "VPVM Agency <test@example.com>";
  process.env.ENQUIRY_RECIPIENT = "vpvmagency@gmail.com";
  globalThis.fetch = async (url, options) => {
    if (url === "https://api.resend.com/emails") {
      sent.push(JSON.parse(options.body));
      return Response.json({ id: "test-accepted" });
    }
    return originalFetch(url, options);
  };
  const portProbe = createNetServer();
  await new Promise((resolve) => portProbe.listen(0, "127.0.0.1", resolve));
  const port = portProbe.address().port;
  await new Promise((resolve) => portProbe.close(resolve));
  server = await createServer({ server: { host: "127.0.0.1", port, strictPort: true }, logLevel: "error" });
  await server.listen();
  const address = server.httpServer.address();
  base = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await server?.close();
  globalThis.fetch = originalFetch;
  for (const key of ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "RESEND_API_KEY", "LEAD_FROM_EMAIL", "ENQUIRY_RECIPIENT"]) {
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

test("renders both forms and accepts Home and pricing Contact enquiries", async () => {
  for (const path of ["/", "/contact?offer=growth"]) {
    const page = await originalFetch(base + path);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /Start your project/);
  }
  for (const [source, offer] of [["Home", ""], ["Contact", "growth"]]) {
    const response = await post(payload(source, offer));
    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), { success: true });
    const email = sent.at(-1);
    assert.deepEqual(email.to, ["vpvmagency@gmail.com"]);
    assert.equal(email.reply_to, "customer@example.com");
    assert.match(email.text, new RegExp(`Source page: ${source}`));
    assert.match(email.text, /Web Development, AI Chatbots/);
    if (offer) assert.match(email.text, /Growth/);
  }
});

test("rejects invalid, spam, cross-origin and oversized requests", async () => {
  assert.equal((await post({ ...payload("Home"), email: "invalid" })).status, 400);
  assert.equal((await post({ ...payload("Home"), company_url: "spam" })).status, 400);
  assert.equal((await post(payload("Home"), { Origin: "https://attacker.example" })).status, 403);
  assert.equal((await post({ ...payload("Home"), description: "a".repeat(40000) })).status, 413);
});
