"use client";

import { useCallback, useMemo, useRef, useState } from "react";

type AcceptType =
  | "audio/mp3" | "audio/mpeg" | "audio/wav" | "audio/ogg" | "audio/oga"
  | "audio/ogga" | "audio/mp4" | "audio/m4a" | "audio/aac" | "audio/webm"
  | "audio/opus" | "audio/flac" | "audio/x-wav" | "audio/*";

type AudioFileInputProps = { accept: AcceptType[] };

type JobState = "idle" | "uploading" | "processing" | "completed" | "failed";

function fmtSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

const POLL_INTERVAL_MS = 12_000; 
const MAX_POLL_MS = 3 * 60 * 1000; 

function AudioFileInput({ accept }: AudioFileInputProps) {
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [language, setLanguage] = useState<"English" | "Hindi">("English");
  const [diarisation, setDiarisation] = useState(false);
  const [jobState, setJobState] = useState<JobState>("idle");
  const [transcript, setTranscript] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragCounter = useRef(0);

  const acceptAttr = useMemo(
    () => accept.map((t) => t.replace("/", "|")).join(", ").toUpperCase(),
    [accept],
  );

  const handleFiles = useCallback((entries: FileList | null) => {
    const picked = entries?.length ? entries[0] : null;
    if (picked) {
      setFile(picked);
      setJobState("idle");
      setTranscript(null);
      setErrorMsg(null);
    }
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

  const pollJob = async (id: string) => {
    const start = Date.now();
    let consecutiveErrors = 0;
    while (Date.now() - start < MAX_POLL_MS) {
      try {
        const res = await fetch(`/api/transcriptions/${id}`);
        const row = await res.json();
        consecutiveErrors = 0;

        if (!res.ok) { setJobState("failed"); setErrorMsg(row.error ?? "Something went wrong."); return; }
        if (row.status === "completed") { setJobState("completed"); setTranscript(row.transcript_text); return; }
        if (row.status === "failed") { setJobState("failed"); setErrorMsg(row.error_message ?? "Transcription failed."); return; }
      } catch (err) {
        consecutiveErrors++;
        if (consecutiveErrors >= 3) {
          setJobState("failed");
          setErrorMsg("Lost connection while checking status.");
          return;
        }
        // transient network/timeout blip — just retry on the next loop
      }
      await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
    }
    setJobState("failed");
    setErrorMsg("Timed out waiting for transcription.");
  };

  const handleUpload = async (file: File) => {
    setJobState("uploading");
    setErrorMsg(null);
    try {
      const payload = new FormData();
      payload.append("file", file);
      payload.append("language", language);
      payload.append("diarisation", String(diarisation));

      const res = await fetch("/api/transcriptions", {
        method: "POST",
        body: payload,
      });
      const data = await res.json();

      if (!res.ok) {
        setJobState("failed");
        setErrorMsg(data.error ?? "Upload failed.");
        return;
      }

      setJobState("processing");
      await pollJob(data.id);
    } catch (error) {
      console.error(error);
      setJobState("failed");
      setErrorMsg("Could not reach the server.");
    }
  };

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); dragCounter.current += 1; setDragging(true); }}
        onDragLeave={() => (dragCounter.current -= 1)}
        onDrop={onDrop}
        className={[
          "flex flex-col items-center justify-center rounded-2xl border-2 bg-zinc-900 px-6 py-10 transition-colors w-full",
          dragging ? "border-violet-400 bg-violet-500/10" : "border-zinc-700 hover:border-zinc-500",
        ].join(" ")}
      >
        <p className="text-lg font-medium text-zinc-100">Drop your audio here</p>
        <p className="mt-1 text-sm text-zinc-400">or click to browse</p>
        <input
          ref={inputRef}
          type="file"
          accept={acceptAttr}
          className="sr-only"
          onChange={(e) => { handleFiles(e.target.files); e.target.value = ""; }}
        />
      </button>

      {file && (
        <div className="mt-4 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
          <div className="flex items-center gap-4 border-b border-zinc-800 bg-zinc-950/40 px-5 py-4">
            <span className="flex-1 truncate text-sm font-medium text-zinc-100">{file.name}</span>
            <button
              type="button"
              onClick={() => { setFile(null); setJobState("idle"); }}
              className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800"
            >
              Remove
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 px-5 py-4 text-sm text-zinc-300">
            <label className="flex items-center gap-2">
              Language
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as "English" | "Hindi")}
                disabled={jobState === "uploading" || jobState === "processing"}
                className="rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1 text-sm"
              >
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
              </select>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={diarisation}
                onChange={(e) => setDiarisation(e.target.checked)}
                disabled={jobState === "uploading" || jobState === "processing"}
              />
              Speaker diarization
            </label>
          </div>

          <p className="px-5 pb-2 text-xs text-zinc-500">{fmtSize(file.size)}</p>

          <button
            className="mx-5 mb-4 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50"
            disabled={jobState === "uploading" || jobState === "processing"}
            onClick={() => handleUpload(file)}
          >
            {jobState === "uploading" && "Uploading…"}
            {jobState === "processing" && "Transcribing…"}
            {(jobState === "idle" || jobState === "completed" || jobState === "failed") && "Transcribe"}
          </button>

          {jobState === "failed" && errorMsg && (
            <p className="mx-5 mb-4 text-sm text-rose-400">{errorMsg}</p>
          )}

          {jobState === "completed" && transcript && (
            <div className="mx-5 mb-5 rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-200 whitespace-pre-wrap">
              {transcript}
            </div>
          )}

          {file.type?.startsWith("audio/") && (
            <div className="border-t border-zinc-800 bg-zinc-950/40 p-4">
              <audio controls className="w-full" src={URL.createObjectURL(file)} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AudioFileInput;
export type { AcceptType, AudioFileInputProps };