import { Section, Panel, Code } from "./lib";
import { NodeBox, Divider } from "./flow";
import { ArrowConnector, Node } from "./diagram";
import { Icons } from "./icons";

export const metadata = {
  title: "Architecture — GNAI Audio",
  description: "How audio upload, transcription, and history work end to end.",
};

export default function ArchitecturePage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <header className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">
          System design
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
          How this application works
        </h1>
        <p>
          A short walkthrough of how an uploaded audio file becomes a searchable transcript,
          why the batch transcription work happens on the backend, and how history is stored
          and retrieved.
        </p>
      </header>

      <div className="flex flex-col gap-20">
        <Section eyebrow="01" title="High-level overview">
          <p>
            The browser never talks to the transcription provider directly. It only ever
            talks to our own Next.js API routes, which hold the API key, own the job
            lifecycle, and persist state in Postgres. This keeps secrets off the client and
            makes a job&rsquo;s status recoverable even if the user closes the tab mid-transcription.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 rounded-3xl border border-zinc-800 bg-zinc-950/60 p-8">
            <NodeBox icon={Icons.browser} title="Browser" accent="#a78bfa" body="Upload UI + polling" />
            <Divider />
            <NodeBox icon={Icons.code} title="Next.js API" accent="#0ea5a4" body="Route handlers on Vercel" />
            <Divider />
            <NodeBox icon={Icons.auth} title="Supabase Auth" accent="#f59e0b" body="Session cookies" />
            <Divider />
            <NodeBox icon={Icons.vault} title="Postgres + Storage" accent="#38bdf8" body="Jobs, history, RLS" />
            <Divider />
            <NodeBox icon={Icons.ai} title="GNAI Batch STT" accent="#fb7185" body="External transcription" />
          </div>
        </Section>

        <Section eyebrow="02" title="Authentication">
          <p>
            Sign-up and login are handled by Supabase Auth. Sessions are stored as cookies via{" "}
            <Code code="@supabase/ssr" />, so both server components and route handlers can read
            &ldquo;who is this request from&rdquo; without the client sending a token manually.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Panel tone="amber" title="Session issuance" badge="client">
              <p>
                <Code code="/api/auth/signup" /> and <Code code="/api/auth/login" /> call
                Supabase&rsquo;s auth methods and rely on the SSR client to set an HTTP-only
                session cookie on the response.
              </p>
            </Panel>
            <Panel tone="amber" title="Session verification" badge="middleware">
              <p>
                <Code code="middleware.ts" /> reads the session on every request. Unauthenticated
                page visits redirect to <Code code="/login" />; unauthenticated API calls (other
                than the auth routes themselves) get a JSON <Code code="401" /> instead of an HTML
                redirect, so <Code code="fetch()" /> callers can always safely parse the response.
              </p>
            </Panel>
          </div>
        </Section>

        <Section eyebrow="03" title="Upload → transcription pipeline">
          <p>
            Batch STT jobs can take longer than a couple of seconds, so the browser submits a job
            and gets an ID back immediately &mdash; it never waits inside a single request for
            transcription to finish. All polling happens in short, cheap requests initiated by
            the client, each backed by a real function on Vercel.
          </p>

          <div className="mt-8 flex flex-col items-center gap-1 rounded-3xl border border-zinc-800 bg-zinc-950/60 p-8">
            <NodeBox icon={Icons.upload} title="1. Submit" accent="#a78bfa" wide
              body={<><Code code="POST /api/transcriptions" /> — file goes to GNAI, a row is inserted with status <Code code="processing" /></>} />
            <ArrowConnector />
            <NodeBox icon={Icons.ai} title="2. Create + start job" accent="#fb7185" wide
              body={<>GNAI <Code code="jobs" /> then <Code code="jobs/:id/start" /> &mdash; creating alone does not begin transcription</>} />
            <ArrowConnector />
            <NodeBox icon={Icons.code} title="3. Poll" accent="#0ea5a4" wide
              body={<>Client calls <Code code="GET /api/transcriptions/:id"/> every 10s; each poll checks GNAI once</>} />
            <ArrowConnector />
            <NodeBox icon={Icons.vault} title="4. Persist result" accent="#38bdf8" wide
              body={<>On completion the transcript is fetched and the row is updated to <Code code="completed"/> or <Code code="failed"/></>} />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <Panel tone="violet" title="Why not poll from the browser directly">
              <p>The GNAI API key would have to ship to the client. Polling also has to survive
              tab closes and flaky connections, which a stateless client loop can&rsquo;t guarantee.</p>
            </Panel>
            <Panel tone="sky" title="Why not a background worker">
              <p>Vercel&rsquo;s free tier has no persistent worker process. Client-driven polling
              against short-lived route handlers fits the platform without extra infra.</p>
            </Panel>
            <Panel tone="rose" title="Rate limits">
              <p>GNAI asks for polls no faster than every 10s. A 429 is treated as
              &ldquo;still processing&rdquo; rather than a failure, so a rate limit never kills a job.</p>
            </Panel>
          </div>
        </Section>

        <Section eyebrow="04" title="Data model">
          <p>
            A single <Code code="transcriptions" /> table backs both the active job and the
            history view — history is just this table filtered by user and ordered by recency.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-6 rounded-3xl border border-zinc-800 bg-zinc-950/60 p-8">
            <Node index={0} label="user_id" hint="auth.users FK" />
            <Node index={1} label="file_name" hint="original name" />
            <Node index={2} label="gnai_job_id" hint="external ref" />
            <Node index={3} label="status" hint="pending/processing/completed/failed" />
            <Node index={4} label="transcript_text" hint="final result" />
            <Node index={5} label="error_message" hint="failure reason" />
          </div>
          <div className="mt-6">
            <Panel tone="emerald" title="Row Level Security" badge="Postgres">
              <p>
                <Code code="select" /> is restricted to <Code code="auth.uid() = user_id" />, so
                one user can never read another user&rsquo;s history through the API. Writes from
                the backend use the Supabase service-role key, which bypasses RLS, so the
                route handlers themselves are responsible for always scoping by the authenticated
                user&rsquo;s ID.
              </p>
            </Panel>
          </div>
        </Section>

        <Section eyebrow="05" title="Deployment">
          <p>
            The app deploys as a single Next.js project on Vercel&rsquo;s free tier — no
            separate backend service. API routes run as serverless functions with an explicit{" "}
            <Code code="maxDuration" /> so a completion poll (status check, then transcript
            download) has enough time to finish within one invocation.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Panel tone="zinc" title="Secrets" badge="env vars">
              <p>
                GNAI and Supabase service-role keys live only in Vercel environment variables,
                read by server-side route handlers &mdash; never exposed via{" "}
                <Code code="NEXT_PUBLIC_" /> prefixes.
              </p>
            </Panel>
            <Panel tone="zinc" title="Client state" badge="no server push">
              <p>
                No websockets or SSE. The client owns a simple poll loop with a timeout and
                backoff on transient errors, which keeps the whole system stateless between
                requests.
              </p>
            </Panel>
          </div>
        </Section>
      </div>
    </main>
  );
}