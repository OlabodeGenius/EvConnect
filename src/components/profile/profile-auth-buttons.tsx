"use client";

import Link from "next/link";
import { signIn, signOut, useSession } from "next-auth/react";

export function ProfileAuthButtons() {
  const { data: session } = useSession();

  if (session?.user) {
    return (
      <section className="glass-card rounded-3xl p-4">
        <p className="text-sm text-emerald-100/80">Signed in as {session.user.email}</p>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="mt-3 w-full rounded-xl border border-emerald-400/20 py-3 text-sm text-emerald-100"
        >
          Sign out
        </button>
      </section>
    );
  }

  return (
    <section className="glass-card rounded-3xl p-4">
      <button
        type="button"
        onClick={() => signIn("google", { callbackUrl: "/profile" })}
        className="w-full rounded-xl border border-emerald-400/20 py-3 text-sm text-emerald-100"
      >
        Continue with Google
      </button>
      <Link
        href="/auth/login"
        className="mt-3 block w-full rounded-xl border border-emerald-400/20 py-3 text-center text-sm text-emerald-100"
      >
        Continue with Email
      </Link>
    </section>
  );
}
