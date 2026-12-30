import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createServer } from "vite";

let vite;
let schema;
let service;
const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };

const example = () => ({
  requestId: randomUUID(), name: "Test Customer", business: "Example Studio",
  email: "customer@example.com", phone: "+91 9876543210",
  services: ["Web Development", "AI Chatbots"], offer: "growth",
  budget: "₹5,000 – ₹10,000", timeline: "Within 1 month",
  description: "A website <script>alert(1)</script>", source: "Contact", company_url: "",
});
const request = () => new Request("https://example.com/api/leads", {
  headers: { "x-forwarded-for": randomUUID() },
});

before(async () => {
  vite = await createServer({ configFile: false, server: { middlewareMode: true }, appType: "custom" });
  schema = await vite.ssrLoadModule("/src/lib/enquiry.ts");
  service = await vite.ssrLoadModule("/src/lib/leads.server.ts");
  process.env.NODE_ENV = "test";
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  process.env.RESEND_API_KEY = "test-key";
  process.env.LEAD_FROM_EMAIL = "VPVM Agency <test@example.com>";
  process.env.ENQUIRY_RECIPIENT = "vpvmagency@gmail.com";
});

after(async () => {
  globalThis.fetch = originalFetch;
  for (const key of ["NODE_ENV", "SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "RESEND_API_KEY", "LEAD_FROM_EMAIL", "ENQUIRY_RECIPIENT"]) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
  await vite?.close();
});

test("validates fields, options, phone numbers and honeypot", () => {
  assert.equal(schema.enquirySchema.safeParse(example()).success, true);
  for (const change of [
    { email: "bad" }, { phone: "123" }, { name: "bad\r\nBcc: victim@example.com" },
    { services: ["Unknown"] }, { services: ["Not sure yet", "Web Development"] },
    { company_url: "spam" }, { budget: "other" }, { offer: "unknown" },
    { description: "" }, { recipient: "attacker@example.com" },
  ]) assert.equal(schema.enquirySchema.safeParse({ ...example(), ...change }).success, false);
});

test("formats all fields safely, with pricing and IST", () => {
  const message = service.formatEnquiry(example(), "2026-12-27T00:00:00Z");
  assert.equal(message.subject, "New Project Enquiry - Example Studio");
  assert.match(message.text, /Web Development, AI Chatbots/);
  assert.match(message.text, /Growth/);
  assert.match(message.text, /IST/);
  assert.match(message.html, /&#60;script&#62;/);
  assert.doesNotMatch(message.html, /<script>/);
});

test("sends to the configured agency with reply-to and stable retry key", async () => {
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return Response.json({ id: "test-accepted" });
  };
  const input = example();
  const req = request();
  assert.equal(await service.submitEnquiry(input, req), "sent");
  assert.equal(await service.submitEnquiry(input, req), "sent");
  assert.equal(calls.length, 2);
  const payload = JSON.parse(calls[0].options.body);
  assert.deepEqual(payload.to, ["vpvmagency@gmail.com"]);
  assert.equal(payload.reply_to, input.email);
  assert.equal(calls[0].options.headers["Idempotency-Key"], calls[1].options.headers["Idempotency-Key"]);
  assert.equal(calls[0].options.body, calls[1].options.body);
});

test("does not report success on provider failure or an invalid package", async () => {
  globalThis.fetch = async () => new Response(null, { status: 500 });
  assert.equal(await service.submitEnquiry(example(), request()), "unavailable");
  assert.equal(await service.submitEnquiry({ ...example(), services: ["AI Chatbots"] }, request()), "invalid");
});

test("limits repeated submissions from the same connection", async () => {
  globalThis.fetch = async () => Response.json({ id: "test-accepted" });
  const req = request();
  for (let i = 0; i < 5; i++) assert.equal(await service.submitEnquiry(example(), req), "sent");
  assert.equal(await service.submitEnquiry(example(), req), "limited");
});
