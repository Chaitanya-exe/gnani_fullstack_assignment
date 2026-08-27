"use client";

import AudioFileInput, { AcceptType } from "./components/AudioFileInput";

const AUDIO_TYPES: AcceptType[] = [
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/ogg",
  "audio/oga",
  "audio/ogga",
  "audio/m4a",
  "audio/mp4",
  "audio/aac",
  "audio/webm",
  "audio/opus",
  "audio/flac",
  "audio/*",
];

export default function Home() {
  return (
    <main className="flex min-h-dvh w-full items-center justify-center px-6 py-10">
      <div className="flex flex-col items-center gap-10 text-center">
        <header>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs font-medium text-zinc-400">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            Upload ready
          </div>
          <h1 className="text-4xl font-semibold tracking-tight text-white">
            Turn your audio into insight.
          </h1>
          <p className="mt-3 max-w-sm text-zinc-400">
            Drop a voice note, recording, or any audio clip. We analyze it and return structured
            results in seconds.
          </p>
        </header>

        <div className="w-full max-w-md rounded-3xl border border-zinc-800/80 bg-zinc-950 p-6 shadow-2xl shadow-black/40">
          <AudioFileInput accept={AUDIO_TYPES} />
        </div>

        <p className="text-xs text-zinc-600">
          By uploading you agree to our usage policy. Files never leave your browser unless analysis is triggered.
        </p>
      </div>
    </main>
  );
}
