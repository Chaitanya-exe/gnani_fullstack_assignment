"use client";

import { useEffect, useState } from "react";

type Transcription = {
  id: string;
  file_name: string;
  status: "pending" | "processing" | "completed" | "failed";
  transcript_text: string | null;
  error_message: string | null;
  created_at: string;
};

export default function History() {
  const [items, setItems] = useState<Transcription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/transcriptions")
      .then((res) => res.json())
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="bg-gradient-env--subtle bg-vignette mx-auto max-w-2xl px-6 py-10">
      <h1 className="mb-6 text-2xl font-semibold text-white">Transcription history</h1>

      {loading && <p className="text-zinc-400">Loading…</p>}
      {!loading && items.length === 0 && <p className="text-zinc-400">No transcriptions yet.</p>}

      <div className="flex flex-col gap-4">
        {items.map((item) => (
          <div key={item.id} className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
            <div className="flex items-center justify-between">
              <span className="truncate text-sm font-medium text-zinc-100">{item.file_name}</span>
              <span
                className={[
                  "rounded-full px-2 py-0.5 text-xs font-medium",
                  item.status === "completed" && "bg-emerald-500/10 text-emerald-400",
                  item.status === "failed" && "bg-rose-500/10 text-rose-400",
                  (item.status === "pending" || item.status === "processing") && "bg-amber-500/10 text-amber-400",
                ].filter(Boolean).join(" ")}
              >
                {item.status}
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-500">{new Date(item.created_at).toLocaleString()}</p>
            {item.transcript_text && (
              <p className="mt-3 whitespace-pre-wrap text-sm text-zinc-300">{item.transcript_text}</p>
            )}
            {item.error_message && (
              <p className="mt-3 text-sm text-rose-400">{item.error_message}</p>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}