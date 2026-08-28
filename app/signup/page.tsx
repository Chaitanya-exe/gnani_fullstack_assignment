"use client";

import Link from "next/link";
import { useState } from "react";
import FormField from "../components/FormField";

const LOGO_ICON = (
  <svg
    className="h-6 w-6 text-white"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 3v10.55" />
    <path d="M12 17.55A5 5 0 1 1 7 10.9" />
  </svg>
);

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirm?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const next: typeof errors = {};
    if (!name.trim()) next.name = "Enter your name";
    if (!email.trim()) next.email = "Enter your email address";
    else if (!/^\S+@\S+\.\S+$/.test(email))
      next.email = "Enter a valid email address";
    if (!password) next.password = "Create a password";
    else if (password.length < 8)
      next.password = "Password must be at least 8 characters";
    if (password !== confirm) next.confirm = "Passwords don&apos;t match";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          name: name.trim(),
        }),
      });
      const data = await res.json();
      console.log(data)
      if (!res.ok) {
        setError(data.error || "Could not create account. Please try again.");
        return;
      }
      setErrors({});

      setSuccess(true);
      window.location.href = "/";
    } catch (error) {
        console.log(error);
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
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Start turning your audio into insight in seconds.
          </p>
        </div>

        {/* Card */}
        <div className="rounded-3xl border border-zinc-800/80 bg-zinc-950 p-8 shadow-2xl shadow-black/40">
          {success ? (
            <div className="flex min-h-[340px] flex-col items-center justify-center gap-3 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10">
                <svg
                  className="h-7 w-7 text-emerald-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>
              <div>
                <p className="text-lg font-medium text-white">
                  Account created!
                </p>
                <p className="mt-1 text-sm text-zinc-400">
                  Check your inbox to verify your email.
                </p>
              </div>
            </div>
          ) : (
            <form
              className="flex flex-col gap-4"
              onSubmit={onSubmit}
              noValidate
            >
              <FormField
                label="Full name"
                name="name"
                type="text"
                placeholder="Ada Lovelace"
                value={name}
                onChange={(e) => setName(e)}
                error={errors.name}
                disabled={submitting}
                autoComplete="name"
                leftIcon={
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 20a6 6 0 0 0-12 0" />
                    <path d="M8 7a4 4 0 0 1 8 0" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                }
              />
              <FormField
                label="Email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e)}
                error={errors.email}
                disabled={submitting}
                autoComplete="email"
                leftIcon={
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                }
              />
              <FormField
                label="Password"
                name="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e)}
                error={errors.password}
                disabled={submitting}
                autoComplete="new-password"
                leftIcon={
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                    <path d="M7 8h10" />
                    <path d="M7 12h10" />
                  </svg>
                }
              />
              <FormField
                label="Confirm password"
                name="confirm"
                type="password"
                placeholder="••••••••"
                value={confirm}
                onChange={(e) => setConfirm(e)}
                error={errors.confirm}
                disabled={submitting}
                autoComplete="new-password"
                leftIcon={
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v6c0 6 8 10 8 10z" />
                  </svg>
                }
              />

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                  <svg
                    className="mt-0.5 h-4 w-4 flex-shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  {error}
                </div>
              )}

              <label className="flex items-start gap-2 text-xs text-zinc-500">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-zinc-700 bg-zinc-900 text-violet-500 focus:ring-violet-500/20"
                />
                <span className="leading-relaxed">
                  I agree to the{" "}
                  <a
                    className="text-violet-400 hover:underline"
                    href="/terms"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Terms
                  </a>{" "}
                  and{" "}
                  <a
                    className="text-violet-400 hover:underline"
                    href="/privacy"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Privacy Policy
                  </a>
                  .
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 flex h-12 flex-1 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-500 to-fuchsia-500 font-medium text-white shadow-lg shadow-violet-500/25 transition disabled:opacity-70 hover:shadow-violet-500/40"
              >
                {submitting ? "Creating account…" : "Create account"}
              </button>
            </form>
          )}

          <p className="mt-6 flex items-center justify-center gap-1 text-sm text-zinc-400">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-violet-400 transition hover:text-violet-300 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
