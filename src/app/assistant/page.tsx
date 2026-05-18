"use client";

import { useState } from "react";
import Link from "next/link";
import { parseAssistantMessage } from "@/lib/assistant-intent";

export default function AssistantPage() {
  const [input, setInput] = useState("Reserve tomorrow at 6pm");
  const [result, setResult] = useState(parseAssistantMessage("Reserve tomorrow at 6pm"));

  const run = () => setResult(parseAssistantMessage(input));

  return (
    <main className="space-y-5">
      <section className="glass-card rounded-3xl p-5">
        <p className="text-sm text-emerald-300">Phase 3 · AI reservation assistant (demo)</p>
        <h2 className="text-2xl font-bold text-white">Natural language</h2>
        <p className="mt-1 text-xs text-emerald-100/65">
          Rule-based parser for common intents. Swap the backend for an LLM or voice pipeline without changing the UI shell.
        </p>
      </section>

      <div className="glass-card space-y-3 rounded-2xl p-4">
        <label className="text-xs uppercase tracking-wide text-emerald-300" htmlFor="assistant-input">
          Your message
        </label>
        <textarea
          id="assistant-input"
          className="min-h-[100px] w-full rounded-xl border border-emerald-500/20 bg-black/30 p-3 text-sm text-emerald-50 outline-none focus:border-emerald-400/40"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          type="button"
          onClick={run}
          className="rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-4 py-2 text-sm font-semibold text-slate-900"
        >
          Parse intent
        </button>
      </div>

      <div className="glass-card rounded-2xl p-4 text-sm text-emerald-100/85">
        <p className="text-xs uppercase tracking-wide text-emerald-300">Result</p>
        {result.kind === "reserve" ? (
          <div className="mt-2 space-y-2">
            <p>
              <span className="font-semibold text-white">Reservation draft</span> — target window{" "}
              <span className="text-emerald-300">{result.when}</span> ({result.confidence} confidence)
            </p>
            <Link href="/reserved" className="inline-block text-emerald-400 underline-offset-2 hover:underline">
              Continue in Reserved flow →
            </Link>
          </div>
        ) : null}
        {result.kind === "navigate" ? (
          <div className="mt-2 space-y-2">
            <p>
              <span className="font-semibold text-white">Navigation hint</span> — focus map near{" "}
              <span className="text-emerald-300">{result.destination}</span>
            </p>
            <Link href="/planner" className="inline-block text-emerald-400 underline-offset-2 hover:underline">
              Open route planner →
            </Link>
          </div>
        ) : null}
        {result.kind === "unknown" ? (
          <p className="mt-2 text-emerald-100/70">
            {result.suggestion}
            <span className="mt-2 block text-xs text-emerald-300/60">Raw: {result.raw}</span>
          </p>
        ) : null}
      </div>
    </main>
  );
}
