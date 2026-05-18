"use client";

import { TimeWindow } from "@/lib/map-intelligence";

const windows: { id: TimeWindow; label: string }[] = [
  { id: "now", label: "Now" },
  { id: "plus2h", label: "+2h" },
  { id: "evening", label: "Evening" },
  { id: "tomorrow", label: "Tomorrow" }
];

type Props = {
  value: TimeWindow;
  onChange: (value: TimeWindow) => void;
};

export function FutureAvailabilitySlider({ value, onChange }: Props) {
  return (
    <div className="glass-card rounded-2xl p-3">
      <p className="mb-2 text-xs uppercase tracking-wide text-emerald-300">Future Availability</p>
      <div className="grid grid-cols-4 gap-2">
        {windows.map((window) => (
          <button
            key={window.id}
            onClick={() => onChange(window.id)}
            className={[
              "rounded-xl border px-2 py-2 text-xs transition",
              value === window.id
                ? "border-emerald-300/60 bg-emerald-400/20 text-emerald-100 shadow-[0_0_20px_rgba(52,211,153,0.15)]"
                : "border-emerald-500/15 bg-black/20 text-emerald-100/70 hover:border-emerald-400/35"
            ].join(" ")}
          >
            {window.label}
          </button>
        ))}
      </div>
    </div>
  );
}
