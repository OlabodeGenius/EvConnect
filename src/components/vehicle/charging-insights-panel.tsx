"use client";

import { Activity, Gauge, Leaf, Timer } from "lucide-react";

export function ChargingInsightsPanel() {
  return (
    <section className="glass-card space-y-3 rounded-3xl p-4">
      <p className="text-xs uppercase tracking-wide text-emerald-300">Real-Time Charging Insights</p>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-500/15 bg-black/20 p-3">
          <div className="mb-1 flex items-center gap-2 text-emerald-300"><Gauge size={14} /> Charging Efficiency</div>
          <p className="text-lg font-semibold text-white">Excellent</p>
          <p className="text-xs text-emerald-100/65">Peak speed maintained at 48 kW</p>
        </div>
        <div className="rounded-2xl border border-emerald-500/15 bg-black/20 p-3">
          <div className="mb-1 flex items-center gap-2 text-emerald-300"><Timer size={14} /> Estimated Finish</div>
          <p className="text-lg font-semibold text-white">18 min</p>
          <p className="text-xs text-emerald-100/65">Based on current curve and battery temperature</p>
        </div>
        <div className="rounded-2xl border border-emerald-500/15 bg-black/20 p-3">
          <div className="mb-1 flex items-center gap-2 text-emerald-300"><Activity size={14} /> Cost Projection</div>
          <p className="text-lg font-semibold text-white">$18.50 → $21.20</p>
          <p className="text-xs text-emerald-100/65">If session extends by 15 minutes</p>
        </div>
        <div className="rounded-2xl border border-emerald-500/15 bg-black/20 p-3">
          <div className="mb-1 flex items-center gap-2 text-emerald-300"><Leaf size={14} /> Battery Health Impact</div>
          <p className="text-lg font-semibold text-white">Low stress</p>
          <p className="text-xs text-emerald-100/65">Optimal DC taper profile detected</p>
        </div>
      </div>
    </section>
  );
}
