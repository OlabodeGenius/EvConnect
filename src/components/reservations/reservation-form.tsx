"use client";

import { useState } from "react";

type Props = {
  chargerId: string;
};

export function ReservationForm({ chargerId }: Props) {
  const [startTime, setStartTime] = useState("");
  const [duration, setDuration] = useState(60);
  const [message, setMessage] = useState("");

  const submit = async () => {
    const res = await fetch("/api/reservations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chargerId, startTime, durationMinutes: duration })
    });
    const data = await res.json();
    setMessage(res.ok ? `Reserved! ID: ${data.reservationId}` : data.error ?? "Unable to reserve");
  };

  return (
    <div className="space-y-3 rounded-2xl border border-emerald-500/15 bg-black/20 p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-200">Reserve this charger</p>
      <input
        type="datetime-local"
        className="w-full rounded-xl border border-emerald-500/20 bg-emerald-950/30 p-2 text-sm text-emerald-100 outline-none"
        value={startTime}
        onChange={(e) => setStartTime(e.target.value)}
      />
      <select
        className="w-full rounded-xl border border-emerald-500/20 bg-emerald-950/30 p-2 text-sm text-emerald-100 outline-none"
        value={duration}
        onChange={(e) => setDuration(Number(e.target.value))}
      >
        {[30, 45, 60, 90, 120].map((minutes) => (
          <option key={minutes} value={minutes}>
            {minutes} min
          </option>
        ))}
      </select>
      <button onClick={submit} className="w-full rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-3 py-2 text-sm font-semibold text-slate-900 shadow-lg shadow-emerald-500/20">
        Reserve Now
      </button>
      {message ? <p className="text-xs text-emerald-100/90">{message}</p> : null}
    </div>
  );
}
