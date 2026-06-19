import { createFileRoute, Link } from "@tanstack/react-router";
import { ProjectCard } from "@/components/ProjectCard";
import { projects } from "@/lib/projects";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VPVM Enterprise — Web Development & AI Automation" },
      { name: "description", content: "Premium websites and AI automation for real businesses. 15+ sites shipped and live." },
      { property: "og:title", content: "VPVM Enterprise — Digital growth engines" },
      { property: "og:description", content: "Web development + AI automation. 15+ live sites shipped." },
    ],
  }),
  component: Home,
});

const marqueeItems = [
  "FlexForge Gym", "Spice Route", "Pulse CRM", "LumeShop", "Glow Skin Clinic",
  "VoiceDesk AI", "Brew & Bean", "Stillpoint Yoga", "Threadline", "LeadLoop",
];

function Home() {
  const preview = projects.slice(0, 6);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-6 pt-16 pb-24 lg:pt-24 lg:pb-32 grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-ink text-white/90 pl-2 pr-4 py-1.5 text-xs font-medium">
              <span className="h-2 w-2 rounded-full bg-lime animate-pulse-dot" />
              15+ sites shipped &amp; live
            </span>
            <h1 className="mt-6 font-display font-bold text-[44px] leading-[1.05] sm:text-6xl lg:text-[68px] tracking-tight">
              We build digital{" "}
              <span className="relative inline-block">
                <span className="highlight-lime text-violet">growth engines</span>
              </span>{" "}
              for real businesses.
            </h1>
            <p className="mt-6 max-w-[460px] text-base sm:text-lg text-muted-foreground leading-relaxed">
              VPVM Enterprise designs and ships premium websites with AI chat, voice and automation — so your business captures leads while you sleep.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/work" className="inline-flex items-center gap-2 rounded-full bg-violet text-white px-6 py-3.5 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card">
                See our work →
              </Link>
              <Link to="/contact" className="inline-flex items-center gap-2 rounded-full border-2 border-ink text-ink px-6 py-3.5 text-sm font-semibold transition-all duration-300 hover:bg-ink hover:text-white hover:-translate-y-0.5">
                Book a call
              </Link>
            </div>

            <div className="mt-12 grid grid-cols-3 gap-6 border-t border-line pt-8">
              {[
                { n: "15+", l: "Sites shipped" },
                { n: "2", l: "Founders, full ownership" },
                { n: "48hr", l: "Avg. response time" },
              ].map((s) => (
                <div key={s.l}>
                  <div className="font-display text-3xl sm:text-4xl font-bold text-violet">{s.n}</div>
                  <div className="mt-1 text-xs sm:text-sm text-muted-foreground">{s.l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* HERO VISUAL */}
          <div className="relative h-[520px] hidden lg:block">
            <div className="absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-lime/60 blur-3xl animate-float-blob" />

            <MockCard
              img="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop"
              className="absolute top-0 left-4 w-[300px]"
              rotation={-8}
              delay="0.1s"
            />
            <MockCard
              img="https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=600&h=400&fit=crop"
              className="absolute top-32 right-0 w-[320px]"
              rotation={5}
              delay="0.35s"
            />
            <MockCard
              img="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=400&fit=crop"
              className="absolute bottom-0 left-16 w-[300px]"
              rotation={-4}
              delay="0.6s"
            />

            <span className="absolute top-6 right-2 inline-flex items-center gap-1.5 rounded-full bg-lime text-ink px-4 py-2 text-xs font-bold shadow-soft animate-bob">
              +50% leads ↑
            </span>
            <span className="absolute bottom-6 right-8 inline-flex items-center gap-1.5 rounded-full bg-violet text-white px-4 py-2 text-xs font-bold shadow-soft animate-bob" style={{ animationDelay: "1.5s" }}>
              AI-powered ✦
            </span>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <section className="bg-ink text-white py-6 overflow-hidden">
        <div className="flex whitespace-nowrap animate-marquee">
          {[...marqueeItems, ...marqueeItems].map((it, i) => (
            <span key={i} className="mx-6 text-xl font-display font-medium text-white/40">
              <span className="text-lime font-bold">{it}</span>
              <span className="mx-6 text-white/30">✦</span>
            </span>
          ))}
        </div>
      </section>

      {/* WORK PREVIEW */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <SectionHeader tag="Our work" title="15+ live sites, built and shipped by our team." description="A snapshot of the businesses we've helped grow — fitness studios, restaurants, SaaS, e-commerce and AI products." />
        <FilterPills />
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {preview.map((p) => <ProjectCard key={p.id} p={p} />)}
        </div>
        <div className="mt-10 text-center">
          <Link to="/work" className="inline-flex items-center gap-2 rounded-full border-2 border-ink text-ink px-6 py-3 text-sm font-semibold transition-all duration-300 hover:bg-ink hover:text-white">
            View all projects →
          </Link>
        </div>
      </section>

      {/* SERVICES */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <SectionHeader tag="Services" title="What we actually do, no fluff." />
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <ServiceCard bg="bg-ink" title="Web development" desc="Premium custom websites that load fast, rank well and turn visitors into paying customers." />
          <ServiceCard bg="bg-violet" title="AI automation" desc="Chatbots, voice agents and 24/7 receptionists that qualify leads and book calls without you lifting a finger." />
          <ServiceCard bg="bg-ink" title="Business systems" desc="WhatsApp, CRM and lead workflows wired together so every enquiry lands in the right place — instantly." />
        </div>
      </section>

      {/* CTA BAND */}
      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="relative overflow-hidden rounded-[36px] bg-violet text-white px-8 sm:px-16 py-20 text-center">
          <div className="absolute -top-20 -right-20 h-80 w-80 rounded-full bg-lime/40 blur-3xl" />
          <div className="relative">
            <h2 className="font-display text-3xl sm:text-5xl font-bold leading-tight max-w-3xl mx-auto">
              Let's build your next growth engine.
            </h2>
            <p className="mt-5 text-white/80 max-w-xl mx-auto">
              Tell us about your business — we'll come back within 48 hours with a clear, no-pressure plan.
            </p>
            <Link to="/contact" className="mt-8 inline-flex items-center gap-2 rounded-full bg-lime text-ink px-7 py-3.5 text-sm font-bold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft">
              Book a free call →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function MockCard({ img, className, rotation, delay }: { img: string; className: string; rotation: number; delay: string }) {
  return (
    <div
      className={`${className} animate-pop-in rounded-2xl bg-white border border-line shadow-soft overflow-hidden opacity-0 hover:!rotate-0 hover:-translate-y-2 hover:scale-105 hover:z-20 transition-transform duration-500`}
      style={{
        // @ts-ignore – custom prop consumed by pop-in keyframes
        "--rot": `${rotation}deg`,
        animationDelay: delay,
        transform: `rotate(${rotation}deg)`,
      } as React.CSSProperties}
    >
      <div className="flex items-center gap-1.5 bg-ink px-3 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
      </div>
      <img src={img} alt="" className="w-full h-48 object-cover" />
    </div>
  );
}

export function SectionHeader({ tag, title, description }: { tag: string; title: string; description?: string }) {
  return (
    <div className="grid lg:grid-cols-[1fr_auto] gap-6 items-end">
      <div>
        <span className="inline-flex items-center rounded-full bg-lime text-ink px-3 py-1 text-xs font-bold uppercase tracking-wider">
          {tag}
        </span>
        <h2 className="mt-4 font-display text-3xl sm:text-5xl font-bold tracking-tight max-w-2xl">
          {title}
        </h2>
      </div>
      {description && <p className="text-muted-foreground max-w-md">{description}</p>}
    </div>
  );
}

function FilterPills() {
  const cats = ["All", "Fitness", "F&B", "SaaS", "E-commerce", "AI Automation"];
  return (
    <div className="mt-8 flex flex-wrap gap-2">
      {cats.map((c, i) => (
        <span
          key={c}
          className={`rounded-full px-4 py-2 text-sm font-medium border transition-all duration-300 cursor-default ${
            i === 0 ? "bg-ink text-white border-ink" : "bg-white text-ink border-line hover:bg-ink hover:text-white hover:border-ink"
          }`}
        >
          {c}
        </span>
      ))}
    </div>
  );
}

function ServiceCard({ bg, title, desc }: { bg: string; title: string; desc: string }) {
  return (
    <div className={`${bg} text-white rounded-3xl p-8 transition-all duration-500 hover:-translate-y-2 hover:shadow-card`}>
      <div className="h-12 w-12 rounded-xl bg-lime flex items-center justify-center text-ink font-bold text-xl">
        ✦
      </div>
      <h3 className="mt-6 font-display text-2xl font-bold">{title}</h3>
      <p className="mt-3 text-white/70 leading-relaxed">{desc}</p>
    </div>
  );
}
