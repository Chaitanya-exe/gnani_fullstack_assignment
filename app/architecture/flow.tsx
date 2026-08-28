import type { ReactNode } from "react";

type BoxProps = { icon: ReactNode; title: string; accent?: string; wide?: boolean; body?: ReactNode };

/**
 * A coloured rounded chip used as a node in the flow diagrams.
 * `accent` drives both the ring and the glyph tint.
 */
export function NodeBox({ icon, title, accent = "#8b5cf5", wide, body }: BoxProps) {
  return (
    <div
      className="relative flex items-center rounded-2xl border bg-zinc-900/80 p-4 backdrop-blur"
      style={{
        borderColor: `${accent}55`,
        boxShadow: `0 8px 30px -12px ${accent}66`,
        width: wide ? "270px" : "150px",
      }}
    >
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: `${accent}1c` }}>
        {icon}
      </div>
      <div className="ml-3 min-w-0">
        <p className="truncate text-sm font-semibold text-zinc-100">{title}</p>
        {body ? <p className="mt-1 text-xs leading-relaxed text-zinc-400">{body}</p> : null}
      </div>
    </div>
  );
}

export function Divider() {
  return <span className="mx-3 select-none text-zinc-600">→</span>;
}
