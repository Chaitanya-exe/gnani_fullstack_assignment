"use client";

import Link from "next/link";
import { useState } from "react";
import FormField from "../components/FormField";

const LOGO_ICON = (
  <svg className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3v10.55" />
    <path d="M12 17.55A5 5 0 1 1 7 10.9" />
  </svg>
);

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const next: typeof errors = {};
    if (!email.trim()) next.email = "Enter your email address";
    else if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Enter a valid email address";
    if (!password) next.password = "Enter your password";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }
      setErrors({});
      setSuccess(true);
      window.location.href = "/";
    } catch {
      setError("Could not reach our server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="bg-gradient-env--subtle bg-vignette flex min-h-dvh w-full items-center justify-center px-6 py-10">
      <div className="w-full max-w-md">
        {/* Branding */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/20">
            {LOGO_ICON}
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Welcome back</h1>
          <p className="mt-2 text-sm text-zinc-400">Sign in to continue analyzing your audio.</p>
        </div>

        {/* Card */}
        <div className="rounded-3xl border border-zinc-800/80 bg-zinc-950 p-8 shadow-2xl shadow-black/40">
          {success ? (
            <div className="flex min-h-[340px] flex-col items-center justify-center gap-3 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10">
                <svg className="h-7 w-7 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>
              <div>
                <p className="text-lg font-medium text-white">Signed in successfully!</p>
                <p className="mt-1 text-sm text-zinc-400">Redirecting to your workspace…</p>
              </div>
            </div>
          ) : (
            <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
              <FormField
                label="Email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                error={errors.email}
                onChange={(e)=> setEmail(e)}
                disabled={submitting}
                leftIcon={<svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>}
              />
              <FormField
                label="Password"
                name="password"
                type="password"
                placeholder="••••••••"
                value={password}
                error={errors.password}
                onChange={(e)=>setPassword(e)}
                disabled={submitting}
                autoComplete="current-password"
                leftIcon={<svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><path d="M7 8h10"/><path d="M7 12h10"/></svg>}
              />

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                  <svg className="mt-0.5 h-4 w-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  {error}
                </div>
              )}

              <div className="flex items-center justify-between text-xs">
                <label className="flex cursor-default select-none items-center gap-2 text-zinc-400">
                  <input type="checkbox" className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 text-violet-500 focus:ring-violet-500/20" />
                  Remember me
                </label>
                <Link href="/forgot" className="font-medium text-zinc-300 transition hover:text-white hover:underline">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 flex h-12 flex-1 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-500 to-fuchsia-500 font-medium text-white shadow-lg shadow-violet-500/25 transition disabled:opacity-70 hover:shadow-violet-500/40"
              >
                {submitting ? "Signing in…" : "Sign in"}
              </button>
            </form>
          )}

          <p className="mt-6 flex items-center justify-center gap-1 text-sm text-zinc-400">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-medium text-violet-400 transition hover:text-violet-300 hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
