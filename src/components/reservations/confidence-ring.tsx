"use client";

type Props = {
  score: number;
  label: string;
};

export function ConfidenceRing({ score, label }: Props) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-emerald-500/15 bg-black/20 p-4">
      <div className="relative h-24 w-24">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(16,185,129,0.15)" strokeWidth="8" />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="#34d399"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
            style={{ filter: "drop-shadow(0 0 8px rgba(52,211,153,0.6))" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold text-emerald-300">{score}%</span>
        </div>
      </div>
      <div>
        <p className="text-xs uppercase tracking-wide text-emerald-300">Reservation Confidence</p>
        <p className="text-lg font-semibold text-white">{label}</p>
        <p className="mt-1 text-xs text-emerald-100/65">Based on uptime, traffic, ETA accuracy, and overlap risk.</p>
      </div>
    </div>
  );
}
