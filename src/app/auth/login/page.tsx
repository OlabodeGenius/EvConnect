"use client";

import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Link from "next/link";

function LoginForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/";
  const [email, setEmail] = useState("demo@chargereserve.app");
  const [password, setPassword] = useState("demo");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signIn("credentials", { email, password, redirect: false, callbackUrl });
    setLoading(false);
    if (res?.error) {
      setError("Invalid email or password. Demo: demo@chargereserve.app / demo");
      return;
    }
    window.location.href = callbackUrl;
  };

  return (
    <main className="mx-auto max-w-md space-y-5 p-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Sign in</h1>
        <p className="mt-1 text-sm text-emerald-100/65">Email + Google (when configured). Demo credentials work without a database.</p>
      </div>
      <form onSubmit={onCredentials} className="glass-card space-y-3 rounded-2xl p-4">
        <input
          type="email"
          required
          className="w-full rounded-xl border border-emerald-500/20 bg-black/30 px-3 py-2 text-sm text-emerald-50 outline-none"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          required
          className="w-full rounded-xl border border-emerald-500/20 bg-black/30 px-3 py-2 text-sm text-emerald-50 outline-none"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error ? <p className="text-xs text-red-300">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 py-2.5 text-sm font-semibold text-slate-900 disabled:opacity-60"
        >
          {loading ? "Signing in…" : "Continue with Email"}
        </button>
      </form>

      <button
        type="button"
        onClick={() => signIn("google", { callbackUrl })}
        className="glass-card w-full rounded-xl border border-emerald-400/20 py-3 text-sm text-emerald-100"
      >
        Continue with Google
      </button>

      <p className="text-center text-xs text-emerald-100/50">
        <Link href="/" className="text-emerald-400 hover:underline">
          Back to Explore
        </Link>
      </p>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="p-6 text-emerald-100">Loading…</main>}>
      <LoginForm />
    </Suspense>
  );
}
