import { brand } from "@/lib/brand";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: `Pricing — ${brand.name}` },
      {
        name: "description",
        content:
          "Transparent one-time pricing for premium websites and full AI automation packages.",
      },
      { property: "og:title", content: `Pricing — ${brand.name}` },
      {
        property: "og:description",
        content:
          "Digital Growth Package and Complete AI Automation Package — clear pricing, no surprises.",
      },
    ],
  }),
  component: Pricing,
});

const tier1 = {
  name: "Digital Growth Package",
  price: "₹18,999",
  badge: { label: "Most popular", color: "bg-lime text-ink" },
  border: "border border-line",
  includes: [
    "Premium Custom Website",
    "SEO-Friendly Structure",
    "Mobile Responsive Design",
    "Hosting & Deployment Setup",
    "WhatsApp Integration",
    "AI Chatbot Integration",
    "Lead Capture Forms",
    "Free Trial Lead Collection",
    "Google Maps Integration",
    "Contact Form Notifications",
  ],
  maintenance: {
    price: "₹999/month",
    items: [
      "Website Updates",
      "Content Changes",
      "Technical Support",
      "Hosting Monitoring",
      "AI Chatbot Monitoring",
      "Security Updates",
    ],
  },
};

const tier2 = {
  name: "Complete AI Automation Package",
  price: "₹32,999",
  badge: { label: "Premium solution", color: "bg-violet text-white" },
  border: "border-2 border-violet",
  includes: [
    "Everything in Digital Growth Package",
    "AI Voice Calling Agent",
    "24/7 AI Receptionist",
    "Automatic Lead Qualification",
    "Membership Enquiry Handling",
    "Advanced AI Automation Setup",
    "Free Trial Booking Assistance",
    "Gym/Business Timings & FAQ Support",
    "English, Hindi & Hinglish Support",
    "Voice Lead Collection",
    "Call Conversation Logs",
  ],
  maintenance: {
    price: "₹1,999/month",
    items: [
      "Website Maintenance",
      "AI Chatbot Maintenance",
      "AI Voice Agent Monitoring",
      "Prompt Updates",
      "Knowledge Base Updates",
      "Technical Support",
      "Performance Monitoring",
      "Security Updates",
    ],
  },
};

const comparison: { feature: string; t1: boolean; t2: boolean }[] = [
  { feature: "Website", t1: true, t2: true },
  { feature: "AI Chatbot", t1: true, t2: true },
  { feature: "WhatsApp Integration", t1: true, t2: true },
  { feature: "Maps Integration", t1: true, t2: true },
  { feature: "Lead Forms", t1: true, t2: true },
  { feature: "AI Voice Agent", t1: false, t2: true },
  { feature: "24/7 AI Receptionist", t1: false, t2: true },
  { feature: "Lead Qualification", t1: false, t2: true },
  { feature: "Call Handling", t1: false, t2: true },
  { feature: "Voice Automation", t1: false, t2: true },
  { feature: "Multi-language Support", t1: false, t2: true },
];

function Pricing() {
  return (
    <>
      <section className="mx-auto max-w-7xl px-6 py-20 text-center">
        <span className="inline-flex items-center rounded-full bg-lime text-ink px-3 py-1 text-xs font-bold uppercase tracking-wider">
          Pricing
        </span>
        <h1 className="mt-4 font-display text-4xl sm:text-6xl font-bold tracking-tight max-w-3xl mx-auto">
          Clear, one-time pricing. <span className="text-violet">Built to scale with you.</span>
        </h1>
        <p className="mt-5 max-w-xl mx-auto text-muted-foreground">
          Two focused packages. Pick the one that matches where your business is right now.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-8 grid lg:grid-cols-2 gap-6">
        <PricingCard tier={tier1} />
        <PricingCard tier={tier2} />
      </section>

      <p className="mx-auto max-w-3xl px-6 mt-6 text-center text-xs text-muted-foreground">
        AI API usage charges (OpenAI, ElevenLabs, Vapi, Sarvam, Twilio, Exotel, etc.) are billed
        separately based on actual usage.
      </p>

      <section className="mx-auto max-w-5xl px-6 py-24">
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-center">
          Compare packages
        </h2>
        <div className="mt-10 overflow-hidden rounded-3xl border border-line bg-card">
          <table className="w-full text-left">
            <thead className="bg-ink text-white">
              <tr>
                <th className="px-6 py-4 font-semibold text-sm">Feature</th>
                <th className="px-6 py-4 font-semibold text-sm text-center">Digital Growth</th>
                <th className="px-6 py-4 font-semibold text-sm text-center">Complete AI</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map((row, i) => (
                <tr key={row.feature} className={i % 2 === 1 ? "bg-paper" : ""}>
                  <td className="px-6 py-4 font-medium text-sm">{row.feature}</td>
                  <td className="px-6 py-4 text-center">
                    <Check on={row.t1} />
                  </td>
                  <td className="px-6 py-4 text-center">
                    <Check on={row.t2} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="relative overflow-hidden rounded-[36px] bg-violet text-white px-8 sm:px-16 py-16 text-center">
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-lime/40 blur-3xl" />
          <div className="relative">
            <h2 className="font-display text-3xl sm:text-5xl font-bold">Ready to start?</h2>
            <p className="mt-4 text-white/80">
              Free 30-min consultation to scope the right package for you.
            </p>
            <Link
              to="/contact"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-lime text-ink px-7 py-3.5 text-sm font-bold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft"
            >
              Book a free call →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function PricingCard({ tier }: { tier: typeof tier1 }) {
  return (
    <div
      className={`relative rounded-[28px] bg-card ${tier.border} p-8 sm:p-10 transition-all duration-500 hover:-translate-y-1 hover:shadow-card`}
    >
      <span
        className={`absolute -top-3 left-8 inline-flex items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${tier.badge.color}`}
      >
        {tier.badge.label}
      </span>
      <h3 className="font-display text-2xl sm:text-3xl font-bold">{tier.name}</h3>
      <div className="mt-4 flex items-baseline gap-2">
        <span className="font-display text-5xl font-bold text-violet">{tier.price}</span>
        <span className="text-sm text-muted-foreground">one-time</span>
      </div>

      <ul className="mt-8 space-y-3">
        {tier.includes.map((it) => (
          <li key={it} className="flex items-start gap-3 text-sm">
            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lime text-ink font-bold text-xs">
              ✓
            </span>
            {it}
          </li>
        ))}
      </ul>

      <div className="mt-8 rounded-2xl bg-paper border border-line p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Optional maintenance
        </p>
        <p className="mt-1 font-display text-2xl font-bold text-ink">{tier.maintenance.price}</p>
        <ul className="mt-3 grid sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          {tier.maintenance.items.map((it) => (
            <li key={it} className="flex items-start gap-2">
              <span className="text-violet font-bold">·</span> {it}
            </li>
          ))}
        </ul>
      </div>

      <Link
        to="/contact"
        className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-violet text-white px-6 py-3.5 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card"
      >
        Get started →
      </Link>
    </div>
  );
}

function Check({ on }: { on: boolean }) {
  return on ? (
    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-lime text-ink font-bold text-xs">
      ✓
    </span>
  ) : (
    <span className="inline-block text-line text-lg">—</span>
  );
}
