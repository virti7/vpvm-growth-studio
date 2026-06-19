import type { Project } from "@/lib/projects";

export function ProjectCard({ p }: { p: Project }) {
  return (
    <a
      href={p.url}
      className="group block overflow-hidden rounded-3xl bg-card border border-line transition-all duration-500 hover:-translate-y-2 hover:shadow-card"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={p.image}
          alt={p.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-lime text-ink px-4 py-2 text-xs font-semibold opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
          View live →
        </span>
      </div>
      <div className="p-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-violet">{p.category}</p>
        <h3 className="mt-1 text-lg font-bold text-ink">{p.name}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
      </div>
    </a>
  );
}
