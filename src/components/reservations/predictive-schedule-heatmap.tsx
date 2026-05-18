"use client";

import { useMemo, useState } from "react";
import { slotCongestion } from "@/lib/reservation-confidence";

const timeSlots = [
  "08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00",
  "16:00", "17:00", "18:00", "19:00", "20:00", "21:00", "22:00", "23:00"
];

const levelStyles: Record<string, string> = {
  low: "border-emerald-400/40 bg-emerald-500/20 text-emerald-100",
  moderate: "border-yellow-400/40 bg-yellow-500/15 text-yellow-100",
  high: "border-red-400/40 bg-red-500/15 text-red-100",
  unavailable: "cursor-not-allowed border-slate-700/60 bg-slate-900/40 text-slate-500"
};

export function PredictiveScheduleHeatmap() {
  const [selected, setSelected] = useState<string[]>(["16:00", "17:00"]);
  const bookedSlots = useMemo(() => new Set(["12:00", "13:00", "18:00", "19:00"]), []);

  const slots = useMemo(
    () =>
      timeSlots.map((slot) => {
        const hour = Number(slot.split(":")[0]);
        const booked = bookedSlots.has(slot);
        const { level, probability } = slotCongestion(hour, booked);
        return { slot, level, probability, booked };
      }),
    [bookedSlots]
  );

  const toggle = (slot: string, booked: boolean) => {
    if (booked) return;
    setSelected((prev) => (prev.includes(slot) ? prev.filter((item) => item !== slot) : [...prev, slot]));
  };

  return (
    <div className="glass-card rounded-3xl p-4">
      <p className="mb-1 text-sm font-semibold uppercase tracking-wide text-emerald-300">Predictive Availability Grid</p>
      <p className="mb-3 text-xs text-emerald-100/60">Probability-based congestion forecast per slot</p>
      <div className="grid grid-cols-4 gap-2">
        {slots.map(({ slot, level, probability, booked }) => {
          const active = selected.includes(slot);
          return (
            <button
              key={slot}
              onClick={() => toggle(slot, booked)}
              className={[
                "rounded-xl border px-2 py-3 text-xs transition",
                levelStyles[level],
                active && !booked ? "ring-2 ring-emerald-300/60" : ""
              ].join(" ")}
            >
              <p className="font-medium">{slot}</p>
              {!booked ? <p className="mt-1 text-[10px] opacity-80">{probability}% free</p> : <p className="mt-1 text-[10px]">Booked</p>}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
        <span className="inline-flex items-center gap-1 text-emerald-200"><i className="h-2 w-2 rounded-full bg-emerald-400" />Low congestion</span>
        <span className="inline-flex items-center gap-1 text-yellow-200"><i className="h-2 w-2 rounded-full bg-yellow-400" />Moderate</span>
        <span className="inline-flex items-center gap-1 text-red-200"><i className="h-2 w-2 rounded-full bg-red-400" />High demand</span>
        <span className="inline-flex items-center gap-1 text-slate-400"><i className="h-2 w-2 rounded-full bg-slate-500" />Unavailable</span>
      </div>
    </div>
  );
}
