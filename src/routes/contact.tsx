import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — VPVM Enterprise" },
      { name: "description", content: "Tell us about your project. We reply within 48 hours." },
      { property: "og:title", content: "Contact — VPVM Enterprise" },
      { property: "og:description", content: "Start a conversation about your website or AI automation project." },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);

  return (
    <section className="mx-auto max-w-7xl px-6 py-20 grid lg:grid-cols-2 gap-16">
      <div>
        <span className="inline-flex items-center rounded-full bg-lime text-ink px-3 py-1 text-xs font-bold uppercase tracking-wider">
          Contact
        </span>
        <h1 className="mt-4 font-display text-4xl sm:text-6xl font-bold tracking-tight">
          Let's talk about your <span className="text-violet">project</span>.
        </h1>
        <p className="mt-5 max-w-md text-muted-foreground text-lg leading-relaxed">
          Whether you need a fresh site, AI automation, or both — drop us a line. We reply within 48 hours.
        </p>

        <div className="mt-10 space-y-5">
          <div className="rounded-2xl border border-line bg-card p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Email</p>
            <a href="mailto:hello@vpvmenterprise.com" className="mt-1 block font-display text-xl font-bold text-ink hover:text-violet transition-colors">
              hello@vpvmenterprise.com
            </a>
          </div>
          <a
            href="https://wa.me/919999999999"
            target="_blank"
            rel="noreferrer"
            className="block rounded-2xl border border-line bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">WhatsApp</p>
            <p className="mt-1 font-display text-xl font-bold text-ink">+91 99999 99999 →</p>
          </a>
        </div>
      </div>

      <div className="rounded-3xl border border-line bg-card p-8 sm:p-10">
        {sent ? (
          <div className="text-center py-12">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-lime text-ink text-2xl font-bold">✓</div>
            <h2 className="mt-6 font-display text-2xl font-bold">Message sent</h2>
            <p className="mt-2 text-muted-foreground">We'll get back to you within 48 hours.</p>
          </div>
        ) : (
          <form
            onSubmit={(e) => { e.preventDefault(); setSent(true); }}
            className="space-y-5"
          >
            <Field label="Name" id="name" required />
            <Field label="Email" id="email" type="email" required />
            <Field label="Company / Business name" id="company" />
            <div>
              <label htmlFor="ptype" className="block text-sm font-semibold mb-2">Project type</label>
              <select id="ptype" required className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm focus:outline-none focus:border-violet focus:ring-2 focus:ring-violet/20 transition">
                <option>Website</option>
                <option>AI Automation</option>
                <option>Both</option>
                <option>Not sure</option>
              </select>
            </div>
            <div>
              <label htmlFor="msg" className="block text-sm font-semibold mb-2">Message</label>
              <textarea id="msg" rows={5} required className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm focus:outline-none focus:border-violet focus:ring-2 focus:ring-violet/20 transition resize-none" />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-violet text-white px-6 py-3.5 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card"
            >
              Send message →
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

function Field({ label, id, type = "text", required }: { label: string; id: string; type?: string; required?: boolean }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold mb-2">{label}</label>
      <input
        id={id}
        type={type}
        required={required}
        className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm focus:outline-none focus:border-violet focus:ring-2 focus:ring-violet/20 transition"
      />
    </div>
  );
}
