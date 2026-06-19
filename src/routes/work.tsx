import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ProjectCard } from "@/components/ProjectCard";
import { projects, categories } from "@/lib/projects";

export const Route = createFileRoute("/work")({
  head: () => ({
    meta: [
      { title: "Work — VPVM Enterprise" },
      { name: "description", content: "15+ live websites and AI automation projects shipped by VPVM Enterprise." },
      { property: "og:title", content: "Our Work — VPVM Enterprise" },
      { property: "og:description", content: "Browse 15+ live projects across fitness, F&B, SaaS, e-commerce and AI." },
    ],
  }),
  component: Work,
});

function Work() {
  const [active, setActive] = useState<(typeof categories)[number]>("All");
  const filtered = active === "All" ? projects : projects.filter((p) => p.category === active);

  return (
    <section className="mx-auto max-w-7xl px-6 py-20">
      <span className="inline-flex items-center rounded-full bg-lime text-ink px-3 py-1 text-xs font-bold uppercase tracking-wider">
        Our work
      </span>
      <h1 className="mt-4 font-display text-4xl sm:text-6xl font-bold tracking-tight max-w-3xl">
        15+ live sites, built and shipped by our team.
      </h1>
      <p className="mt-5 max-w-xl text-muted-foreground">
        Real businesses, real launches. Filter by industry to see what we've built.
      </p>

      <div className="mt-10 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setActive(c)}
            className={`rounded-full px-4 py-2 text-sm font-medium border transition-all duration-300 ${
              active === c
                ? "bg-ink text-white border-ink"
                : "bg-white text-ink border-line hover:bg-ink hover:text-white hover:border-ink"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((p) => <ProjectCard key={p.id} p={p} />)}
      </div>
    </section>
  );
}
