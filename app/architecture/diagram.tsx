import type { JSX } from "react";

/** Vertical dashed connector drawn between stacked diagram layers. */
export function ArrowConnector() {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-1" style={{ color: "#52525b" }} aria-hidden="true">
      <span className="size-1.5 rounded-full bg-zinc-900" />
      <span className="h-3 w-px bg-gradient-to-b from-zinc-500 via-zinc-700 to-zinc-500" />
      <span className="size-1.5 rounded-full bg-zinc-900" />
    </div>
  );
}

type NodeProps = { label: string; hint: string; index: number };

/** A rounded node. Alternating accents keep each layer visually grouped. */
export function Node({ label, hint, index }: NodeProps) {
  const i = Number(index);
  const even = i % 2 === 0;
  const accent = even ? "#a78bfa" : "#0ea5a4";
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className="flex size-12 items-center justify-center rounded-full ring-1 ring-black/30 backdrop-blur"
        style={{ backgroundColor: `${accent}1f`, boxShadow: `0 8px 20px -10px ${accent}88` }}
      />
      <span className="text-xs font-medium text-zinc-100">{label}</span>
      {hint ? <span className="text-[11px] text-zinc-200">{hint}</span> : null}
    </div>
  );
}
