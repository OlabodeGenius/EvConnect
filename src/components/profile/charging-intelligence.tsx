"use client";

import { Brain, CalendarClock, Sparkles } from "lucide-react";

export function ChargingIntelligence() {
  return (
    <section className="glass-card space-y-4 rounded-3xl p-4">
      <div className="flex items-center gap-2 text-emerald-300">
        <Brain size={16} />
        <p className="text-sm font-semibold uppercase tracking-wide">Personal Charging Intelligence</p>
      </div>

      <div className="rounded-2xl border border-emerald-500/15 bg-black/20 p-4">
        <p className="text-sm text-emerald-100">You usually charge:</p>
        <ul className="mt-2 space-y-1 text-sm text-emerald-100/75">
          <li>• Thursdays at 6:00 PM</li>
          <li>• Near Mega Plaza Almaty</li>
          <li>• 60-minute DC fast sessions</li>
        </ul>
        <button className="mt-3 inline-flex items-center gap-1 rounded-full bg-emerald-400/90 px-3 py-1.5 text-xs font-semibold text-slate-900">
          <Sparkles size={12} /> Enable automatic reservation suggestion
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {[
          { label: "Waiting time avoided", value: "4h" },
          { label: "Money saved", value: "$28" },
          { label: "CO₂ reduced", value: "62 kg" }
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-emerald-500/15 bg-black/20 p-3">
            <p className="text-[11px] text-emerald-200/70">{item.label}</p>
            <p className="text-xl font-bold text-white">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="flex items-start gap-2 rounded-2xl border border-emerald-500/15 bg-emerald-950/20 p-3 text-xs text-emerald-100/75">
        <CalendarClock size={14} className="mt-0.5 shrink-0 text-emerald-300" />
        Suggested: reserve tomorrow at 18:00 at your preferred station — predicted 96% slot availability.
      </div>
    </section>
  );
}
