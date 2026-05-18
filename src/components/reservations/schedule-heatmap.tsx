"use client";

import { useMemo, useState } from "react";

const timeSlots = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00", "22:00", "23:00"];

export function ScheduleHeatmap() {
  const [selected, setSelected] = useState<string[]>(["16:00", "17:00"]);
  const bookedSlots = useMemo(() => new Set(["12:00", "13:00", "18:00", "19:00"]), []);

  const toggle = (slot: string) => {
    if (bookedSlots.has(slot)) return;
    setSelected((prev) => (prev.includes(slot) ? prev.filter((item) => item !== slot) : [...prev, slot]));
  };

  return (
    <div className="glass-card rounded-3xl p-4">
      <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-emerald-300">Availability Heatmap</p>
      <div className="grid grid-cols-4 gap-2">
        {timeSlots.map((slot) => {
          const booked = bookedSlots.has(slot);
          const active = selected.includes(slot);
          return (
            <button
              key={slot}
              onClick={() => toggle(slot)}
              className={[
                "rounded-xl border px-2 py-3 text-xs transition",
                booked ? "cursor-not-allowed border-slate-700/60 bg-slate-900/40 text-slate-500" : "",
                active ? "border-emerald-300/70 bg-emerald-500/25 text-emerald-100" : "",
                !booked && !active ? "border-emerald-500/20 bg-emerald-950/20 text-emerald-100/80 hover:border-emerald-300/45" : ""
              ].join(" ")}
            >
              {slot}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex items-center gap-4 text-xs">
        <span className="inline-flex items-center gap-1 text-emerald-200"><i className="h-2 w-2 rounded-full bg-emerald-400" />Available</span>
        <span className="inline-flex items-center gap-1 text-slate-400"><i className="h-2 w-2 rounded-full bg-slate-500" />Booked</span>
      </div>
    </div>
  );
}
