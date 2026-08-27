"use client";

import { useCallback, useMemo, useRef, useState } from "react";

type AcceptType =
  | "audio/mp3"
  | "audio/mpeg"
  | "audio/wav"
  | "audio/ogg"
  | "audio/oga"
  | "audio/ogga"
  | "audio/mp4"
  | "audio/m4a"
  | "audio/aac"
  | "audio/webm"
  | "audio/opus"
  | "audio/flac"
  | "audio/x-wav"
  | "audio/*";

type AudioFileInputProps = {
  accept: AcceptType[];
};

function fmtSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function AudioFileInput({ accept }: AudioFileInputProps) {
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragCounter = useRef(0);

  const acceptAttr = useMemo(
    () => accept.map((t) => t.replace("/", "|")).join(", ").toUpperCase(),
    [accept],
  );

  const handleFiles = useCallback((entries: FileList | null) => {
    const picked = entries?.length ? entries[0] : null;
    if (picked) setFile(picked);
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      dragCounter.current -= 1;
      if (dragCounter.current > 0) return;
      handleFiles(e.dataTransfer.files);
      setDragging(false);
    },
    [handleFiles],
  );

  const handleClick = async (file: File) => {
    console.log("Button was clicked")
    try {
      const payload = new FormData();
      payload.append("name", file.name);
      const data = await fetch("api/upload", {
        method:"POST",
        body: payload,
      });
      if (data.ok) {
        const {message, error} = await data.json();
        
        if (message) {
          alert(message);
        } else {
          alert(error)
        }
      }
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          dragCounter.current += 1;
          setDragging(true);
        }}
        onDragLeave={() => dragCounter.current -= 1}
        onDrop={onDrop}
        className={[
          "flex flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-zinc-900 px-6 py-10 transition-colors",
          dragging
            ? "border-violet-400 bg-violet-500/10"
            : "border-zinc-700 hover:border-zinc-500",
        ].join(" ")}
      >
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/20">
          <svg className="h-8 w-8 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v10.55" />
            <path d="M12 17.55A5 5 0 1 1 7 10.9" />
            <path d="M4 10v1a4 4 0 0 0 8 0v-1" />
            <path d="M20 10v1a4 4 0 0 1-8 0v-1" />
            <path d="M9 3V2h6v1" />
          </svg>
        </div>
        <p className="text-lg font-medium text-zinc-100">Drop your audio here</p>
        <p className="mt-1 text-sm text-zinc-400">or click to browse</p>
        <p className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-500">
          {["MP3", "WAV", "M4A", "FLAC", "OGG", "WebM", "AAC"].map((fmt) => (
            <span key={fmt} className="rounded-md border border-zinc-800 bg-zinc-950 px-2 py-0.5 font-mono text-[11px] uppercase text-zinc-400">
              .{fmt}
            </span>
          ))}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={acceptAttr}
          className="sr-only"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </button>

      {file && (
        <div className="mt-4 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
          <div className="flex items-center gap-4 border-b border-zinc-800 bg-zinc-950/40 px-5 py-4">
            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-zinc-800">
              <svg className="h-6 w-6 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </svg>
            </div>
            <span className="flex-1 truncate text-sm font-medium text-zinc-100">{file.name}</span>
            <button
              type="button"
              onClick={() => setFile(null)}
              className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:bg-zinc-800"
            >
              Remove
            </button>
          </div>
          <dl className="grid grid-cols-2 divide-x divide-zinc-800 px-5 py-4 text-sm">
            <div className="px-4 py-2">
              <dt className="text-xs uppercase tracking-wide text-zinc-500">Type</dt>
              <dd className="mt-1 capitalize text-zinc-200">{file.type || "unknown"}</dd>
            </div>
            <div className="px-4 py-2">
              <dt className="text-xs uppercase tracking-wide text-zinc-500">Size</dt>
              <dd className="mt-1 text-zinc-200">{fmtSize(file.size)}</dd>
            </div>
            <div className="px-4 py-2">
              <dt className="text-xs uppercase tracking-wide text-zinc-500">Duration</dt>
              <dd className="mt-1 text-zinc-300">—</dd>
            </div>
            <div className="px-4 py-2">
              <dt className="text-xs uppercase tracking-wide text-zinc-500">Status</dt>
              <dd className="mt-1 text-sm font-medium text-emerald-400">Ready to upload</dd>
            </div>
          </dl>
          <button className="bg-amber-700 text-white rounded-2xl w-20 mb-2.5 hover:bg-amber-400" onClick={() => handleClick(file)}>
            Upload
          </button>
          {file.type && file.type.startsWith("audio/") && (
            <div className="border-t border-zinc-800 bg-zinc-950/40 p-4">
              <p className="mb-2 text-center text-xs uppercase tracking-wide text-zinc-500">Preview</p>
              <audio
                controls
                className="w-full"
                src={URL.createObjectURL(file)}
                aria-label={`Preview of ${file.name}`}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AudioFileInput;
export type { AcceptType, AudioFileInputProps };
