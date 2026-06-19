import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services — VPVM Enterprise" },
      { name: "description", content: "Web development, AI automation and business systems built to drive measurable growth." },
      { property: "og:title", content: "Services — VPVM Enterprise" },
      { property: "og:description", content: "What we do: premium websites, AI chat & voice agents, and connected business systems." },
    ],
  }),
  component: Services,
});

const services = [
  {
    tag: "01 — Web",
    title: "Web development",
    desc: "Custom, performance-tuned websites that look premium and convert. Designed for your brand, built to rank on Google and ready to scale.",
    icon: "◐",
    includes: [
      "Premium custom design & build",
      "SEO-friendly structure & performance",
      "Mobile-first responsive layouts",
      "Hosting & deployment setup",
      "Lead capture forms & integrations",
      "Google Maps & contact tooling",
    ],
  },
  {
    tag: "02 — AI",
    title: "AI automation",
    desc: "Chatbots, voice agents and 24/7 AI receptionists that qualify leads, book trials and answer FAQs in English, Hindi and Hinglish.",
    icon: "✦",
    includes: [
      "AI chatbot on your website",
      "AI voice calling agent",
      "24/7 AI receptionist",
      "Automatic lead qualification",
      "Free trial / booking assistance",
      "Multi-language support",
    ],
  },
  {
    tag: "03 — Systems",
    title: "Business systems",
    desc: "We connect your website, WhatsApp, email and lead lists into a single flow — so every enquiry lands somewhere useful, not in a void.",
    icon: "◇",
    includes: [
      "WhatsApp integration",
      "Lead notifications to email / WhatsApp",
      "CRM & spreadsheet sync",
      "Call conversation logs",
      "Knowledge base setup",
      "Ongoing prompt & content updates",
    ],
  },
];

function Services() {
  return (
    <>
      <section className="mx-auto max-w-7xl px-6 py-20">
        <span className="inline-flex items-center rounded-full bg-lime text-ink px-3 py-1 text-xs font-bold uppercase tracking-wider">
          Services
        </span>
        <h1 className="mt-4 font-display text-4xl sm:text-6xl font-bold tracking-tight max-w-3xl">
          What we actually do, <span className="text-violet">no fluff.</span>
        </h1>
        <p className="mt-5 max-w-xl text-muted-foreground">
          Three services, designed to work together. Mix and match to fit your stage.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-12 space-y-24">
        {services.map((s, i) => (
          <div
            key={s.title}
            className={`grid lg:grid-cols-2 gap-12 items-center ${i % 2 === 1 ? "lg:[&>*:first-child]:order-2" : ""}`}
          >
            <div>
              <p className="font-mono text-sm text-violet font-semibold">{s.tag}</p>
              <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight">
                {s.title}
              </h2>
              <p className="mt-5 text-lg text-muted-foreground leading-relaxed">{s.desc}</p>
              <ul className="mt-8 grid sm:grid-cols-2 gap-3">
                {s.includes.map((it) => (
                  <li key={it} className="flex items-start gap-3 text-sm">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lime text-ink font-bold text-xs">✓</span>
                    {it}
                  </li>
                ))}
              </ul>
              <Link
                to="/contact"
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-violet text-white px-6 py-3 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card"
              >
                Discuss this service →
              </Link>
            </div>

            <div className="relative aspect-square max-w-md mx-auto w-full">
              <div className="absolute inset-0 rounded-[40px] bg-gradient-to-br from-violet to-ink" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-[200px] leading-none text-lime font-bold">{s.icon}</div>
              </div>
              <div className="absolute -top-4 -right-4 h-24 w-24 rounded-full bg-lime/70 blur-2xl animate-float-blob" />
            </div>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="relative overflow-hidden rounded-[36px] bg-ink text-white px-8 sm:px-16 py-16 text-center">
          <h2 className="font-display text-3xl sm:text-5xl font-bold max-w-2xl mx-auto">
            Not sure which service you need?
          </h2>
          <p className="mt-4 text-white/70 max-w-xl mx-auto">
            Tell us about your business. We'll recommend the right mix.
          </p>
          <Link to="/contact" className="mt-8 inline-flex items-center gap-2 rounded-full bg-lime text-ink px-6 py-3 text-sm font-bold transition-all duration-300 hover:-translate-y-0.5">
            Book a free call →
          </Link>
        </div>
      </section>
    </>
  );
}
