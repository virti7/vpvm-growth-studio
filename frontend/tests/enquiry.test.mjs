import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createServer } from "vite";

let vite;
let schema;
let service;
const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };
const scriptUrl = "https://script.google.com/macros/s/test-deployment/exec";
const example = () => ({
  requestId: randomUUID(), name: "Test Customer", business: "Example Studio",
  email: "customer@example.com", phone: "+91 9876543210",
  services: ["Web Development", "AI Chatbots"], offer: "growth",
  budget: "₹5,000 – ₹10,000", timeline: "Within 1 month",
  description: "A website", source: "Contact", company_url: "",
});

before(async () => {
  vite = await createServer({ configFile: false, server: { middlewareMode: true }, appType: "custom" });
  schema = await vite.ssrLoadModule("/src/lib/enquiry.ts");
  service = await vite.ssrLoadModule("/src/lib/leads.server.ts");
  process.env.GOOGLE_APPS_SCRIPT_URL = scriptUrl;
  process.env.ENQUIRY_SECRET = "test-secret-at-least-32-characters-long";
});

after(async () => {
  globalThis.fetch = originalFetch;
  for (const key of ["GOOGLE_APPS_SCRIPT_URL", "ENQUIRY_SECRET"]) {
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
    { description: "" }, { secret: "attacker" },
  ]) assert.equal(schema.enquirySchema.safeParse({ ...example(), ...change }).success, false);
});

test("posts the exact mapped payload server-side and accepts saved enquiries even if email fails", async () => {
  let call;
  globalThis.fetch = async (url, options) => {
    call = { url: String(url), options };
    return Response.json({ success: true, enquiryId: JSON.parse(options.body).id, emailSent: false });
  };
  const input = example();
  assert.equal(await service.submitEnquiry(input), "received");
  assert.equal(call.url, scriptUrl);
  assert.equal(call.options.method, "POST");
  assert.equal(call.options.redirect, "manual");
  assert.deepEqual(JSON.parse(call.options.body), {
    secret: "test-secret-at-least-32-characters-long", id: input.requestId, fullName: input.name, businessName: input.business,
    email: input.email, whatsappNumber: input.phone, services: input.services,
    pricingPackage: "Growth · ₹8,999", budget: input.budget, timeline: input.timeline,
    projectDescription: input.description, sourcePage: "Contact",
  });
});

test("reuses the supplied ID for retries and accepts a confirmed duplicate", async () => {
  const ids = [];
  globalThis.fetch = async (_url, options) => {
    ids.push(JSON.parse(options.body).id);
    return Response.json({ success: true, enquiryId: ids.at(-1), emailSent: true, duplicate: true });
  };
  const input = example();
  assert.equal(await service.submitEnquiry(input), "received");
  assert.equal(await service.submitEnquiry(input), "received");
  assert.deepEqual(ids, [input.requestId, input.requestId]);
});

test("follows Google ContentService redirects without forwarding the secret", async () => {
  const input = example();
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url: String(url), options });
    return calls.length === 1
      ? new Response(null, { status: 302, headers: { location: "https://script.googleusercontent.com/macros/echo?key=test" } })
      : Response.json({ success: true, enquiryId: input.requestId, emailSent: true });
  };
  assert.equal(await service.submitEnquiry(input), "received");
  assert.equal(calls[1].options.method, "GET");
  assert.equal(calls[1].options.body, undefined);
  globalThis.fetch = async () => new Response(null, { status: 302, headers: { location: "https://evil.example/" } });
  assert.equal(await service.submitEnquiry(example()), "unavailable");
});

test("handles rate limits, malformed responses, failures and timeouts", async () => {
  for (const [response, expected] of [
    [() => Response.json({ success: false, error: "Daily limit exceeded" }), "limited"],
    [() => new Response(null, { status: 429 }), "limited"],
    [() => Response.json({ success: false, error: "Storage failed" }), "unavailable"],
    [() => Response.json({ success: "true", enquiryId: "x" }), "unavailable"],
    [() => Response.json({ success: true }), "unavailable"],
    [() => new Response("<html>Login</html>"), "unavailable"],
    [() => new Response(null, { status: 500 }), "unavailable"],
    [() => { throw new Error("timeout"); }, "unavailable"],
    [() => new Response("x".repeat(17000)), "unavailable"],
  ]) {
    globalThis.fetch = async () => response();
    assert.equal(await service.submitEnquiry(example()), expected);
  }
});

test("rejects untrusted URLs, missing configuration and mismatched pricing", async () => {
  let calls = 0;
  globalThis.fetch = async () => { calls++; throw new Error("unexpected"); };
  for (const url of ["https://evil.example/exec", "http://script.google.com/macros/s/id/exec",
    "https://script.google.com/macros/s/id/dev", "https://script.google.com.evil.example/macros/s/id/exec", ""]) {
    process.env.GOOGLE_APPS_SCRIPT_URL = url;
    assert.equal(await service.submitEnquiry(example()), "unavailable");
  }
  process.env.GOOGLE_APPS_SCRIPT_URL = scriptUrl;
  delete process.env.ENQUIRY_SECRET;
  assert.equal(await service.submitEnquiry(example()), "unavailable");
  process.env.ENQUIRY_SECRET = "test-secret-at-least-32-characters-long";
  assert.equal(await service.submitEnquiry({ ...example(), services: ["AI Chatbots"] }), "invalid");
  assert.equal(calls, 0);
});

test("diagnoses script rejection without logging secrets or customer details", async () => {
  const messages = [];
  const originalInfo = console.info;
  console.info = (message) => messages.push(String(message));
  try {
    globalThis.fetch = async () => Response.json({ success: false, error: "Unauthorized" });
    const input = example();
    assert.equal(await service.submitEnquiry(input), "unavailable");
    assert.ok(messages.some((message) => JSON.parse(message).event === "script_unauthorized"));
    for (const value of [input.name, input.email, input.phone, input.description, process.env.ENQUIRY_SECRET, scriptUrl]) {
      assert.ok(messages.every((message) => !message.includes(value)));
    }
    globalThis.fetch = async () => Response.json({ success: true, enquiryId: "different-id" });
    assert.equal(await service.submitEnquiry(input), "unavailable");
    process.env.ENQUIRY_SECRET = "short";
    assert.equal(await service.submitEnquiry(input), "unavailable");
    assert.ok(messages.some((message) => JSON.parse(message).secretTooShort === true));
  } finally {
    console.info = originalInfo;
    process.env.ENQUIRY_SECRET = "test-secret-at-least-32-characters-long";
  }
});
