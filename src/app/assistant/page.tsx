"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Loader2, Sparkles } from "lucide-react";
import { parseAssistantMessage } from "@/lib/assistant-intent";

type ReserveResponse = {
  ok: boolean;
  reservationId?: string;
  qrCodeDataUrl?: string;
  stationName?: string;
  chargerName?: string;
  when?: string;
  durationMinutes?: number;
  distanceKm?: number;
  etaMinutes?: number;
  startTime?: string;
  endTime?: string;
  message?: string;
  mode?: string;
  error?: string;
  suggestion?: string;
};

const DEFAULT_LOCATION: [number, number] = [43.238949, 76.889709];

export default function AssistantPage() {
  const [input, setInput] = useState("Reserve my usual charger tomorrow at 6pm");
  const [location, setLocation] = useState<[number, number]>(DEFAULT_LOCATION);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(parseAssistantMessage("Reserve my usual charger tomorrow at 6pm"));
  const [result, setResult] = useState<ReserveResponse | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation([pos.coords.latitude, pos.coords.longitude]),
      () => undefined,
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  const onParse = () => setPreview(parseAssistantMessage(input));

  const onReserve = useCallback(async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/assistant/reserve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input, lat: location[0], lng: location[1] })
      });
      const data = (await res.json()) as ReserveResponse;
      setResult(data);
      if (res.ok) setPreview(parseAssistantMessage(input));
    } catch {
      setResult({ ok: false, error: "Network error. Try again." });
    } finally {
      setLoading(false);
    }
  }, [input, location]);

  return (
    <main className="space-y-5">
      <section className="glass-card rounded-3xl p-5">
        <p className="text-sm text-emerald-300">AI reservation assistant</p>
        <h2 className="text-2xl font-bold text-white">Book with natural language</h2>
        <p className="mt-1 text-xs text-emerald-100/65">
          Parses your message, picks the nearest available charger (or your usual), and calls{" "}
          <code className="text-emerald-300">POST /api/assistant/reserve</code>.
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
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onParse}
            className="rounded-xl border border-emerald-400/25 px-4 py-2 text-sm text-emerald-100"
          >
            Preview intent
          </button>
          <button
            type="button"
            onClick={onReserve}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-4 py-2 text-sm font-semibold text-slate-900 disabled:opacity-60"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {loading ? "Booking…" : "Reserve now"}
          </button>
        </div>
        <p className="text-[11px] text-emerald-100/50">
          Location: {location[0].toFixed(4)}, {location[1].toFixed(4)}
        </p>
      </div>

      <div className="glass-card rounded-2xl p-4 text-sm text-emerald-100/85">
        <p className="text-xs uppercase tracking-wide text-emerald-300">Parsed intent</p>
        {preview.kind === "reserve" ? (
          <p className="mt-2">
            <span className="font-semibold text-white">Reserve</span> — {preview.when} · {preview.durationMinutes} min
            {preview.preferUsual ? <span className="ml-1 text-emerald-400">(usual charger)</span> : null}
            <span className="ml-2 text-xs text-emerald-300/70">{preview.confidence} confidence</span>
          </p>
        ) : null}
        {preview.kind === "navigate" ? (
          <p className="mt-2">
            <span className="font-semibold text-white">Navigate</span> — {preview.destination}
            <Link href="/planner" className="ml-2 text-emerald-400 underline-offset-2 hover:underline">
              Open planner →
            </Link>
          </p>
        ) : null}
        {preview.kind === "unknown" ? <p className="mt-2 text-emerald-100/70">{preview.suggestion}</p> : null}
      </div>

      {result ? (
        <div className="glass-card space-y-3 rounded-2xl p-4 text-sm">
          <p className="text-xs uppercase tracking-wide text-emerald-300">API result</p>
          {result.ok ? (
            <>
              <p className="font-semibold text-emerald-200">{result.message}</p>
              <p className="text-emerald-100">
                {result.stationName} — {result.chargerName}
              </p>
              <p className="text-xs text-emerald-100/65">
                ID {result.reservationId} · ~{result.distanceKm} km · ~{result.etaMinutes} min drive
                {result.mode === "demo" ? " · demo mode" : ""}
              </p>
              {result.qrCodeDataUrl ? (
                <div className="flex items-start gap-4">
                  <Image
                    src={result.qrCodeDataUrl}
                    alt="Reservation QR"
                    width={120}
                    height={120}
                    className="rounded-lg border border-emerald-500/20 bg-white p-1"
                  />
                  <div className="space-y-2">
                    <p className="text-xs text-emerald-100/70">
                      {result.startTime ? new Date(result.startTime).toLocaleString() : null} —{" "}
                      {result.endTime ? new Date(result.endTime).toLocaleTimeString() : null}
                    </p>
                    <Link href="/reserved" className="inline-block text-emerald-400 underline-offset-2 hover:underline">
                      View in Reserved →
                    </Link>
                  </div>
                </div>
              ) : null}
            </>
          ) : (
            <p className="text-red-300">{result.error ?? result.suggestion ?? "Request failed"}</p>
          )}
        </div>
      ) : null}

      <section className="glass-card rounded-2xl p-4 text-xs text-emerald-100/60">
        <p className="font-semibold text-emerald-200/90">Examples</p>
        <ul className="mt-2 list-disc space-y-1 pl-4">
          <li>Reserve my usual charger tomorrow at 6pm</li>
          <li>Book tomorrow at 18:00 for 90 minutes</li>
          <li>Schedule today at 14:30 for 45 min</li>
        </ul>
      </section>
    </main>
  );
}
