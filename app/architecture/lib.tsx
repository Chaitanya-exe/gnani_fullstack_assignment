import type { ReactNode } from "react";

export function Section({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section className="scroll-mt-20">
      <header className="mb-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-gradient-to-r from-zinc-700 to-transparent" />
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">{eyebrow}</span>
        <span className="h-px flex-1 bg-gradient-to-l from-zinc-700 to-transparent" />
      </header>
      <h2 className="mb-5 text-xl font-semibold text-white">{title}</h2>
      {children}
    </section>
  );
}

export function Lead({ children }: { children: ReactNode }) {
  return <p className="max-w-3xl text-base leading-relaxed text-zinc-300">{children}</p>;
}

export function Panel({
  tone = "zinc",
  title,
  children,
  badge,
}: {
  tone?: "violet" | "sky" | "emerald" | "amber" | "rose" | "zinc";
  title: string;
  children: ReactNode;
  badge?: string;
}) {
  const rings: Record<string, string> = {
    violet: "border-violet-500/25 shadow-violet-500/10",
    sky: "border-sky-500/20 shadow-sky-500/10",
    emerald: "border-emerald-500/20 shadow-emerald-500/10",
    amber: "border-amber-500/20 shadow-amber-500/10",
    rose: "border-rose-500/20 shadow-rose-500/10",
    zinc: "",
  };
  const c = rings[tone] || "";
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6 backdrop-blur shadow-xl shadow-black/25" >
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-zinc-50">{title}</h3>
        {badge ? <span className="rounded-full border border-zinc-800 bg-zinc-950 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-widest text-zinc-400">{badge}</span> : null}
      </div>
      <div className="flex flex-col gap-2 text-sm leading-relaxed text-zinc-300">{children}</div>
    </div>
  );
}

export function Code({ code }: { code: string }) {
  return <code className="rounded-md bg-black/40 px-1.5 py-0.5 font-mono text-xs text-emerald-300">{code}</code>;
}
