"use client";

import { useEffect, useState } from "react";

type Props = {
  soc: number;
  timeRemaining: string;
};

export function ChargingRing({ soc, timeRemaining }: Props) {
  const [animatedSoc, setAnimatedSoc] = useState(soc - 3);
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedSoc / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedSoc(soc), 300);
    return () => clearTimeout(timer);
  }, [soc]);

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimatedSoc((prev) => (prev >= 99 ? 65 : prev + 0.08));
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="glass-card rounded-3xl p-6 text-center">
      <div className="relative mx-auto h-48 w-48">
        <div className="absolute inset-0 rounded-full bg-emerald-400/10 blur-2xl charging-glow" />
        <svg className="relative h-full w-full -rotate-90" viewBox="0 0 180 180">
          <circle cx="90" cy="90" r={radius} fill="none" stroke="rgba(16,185,129,0.12)" strokeWidth="12" />
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            stroke="url(#chargeGradient)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 ease-out"
            style={{ filter: "drop-shadow(0 0 12px rgba(52,211,153,0.7))" }}
          />
          <defs>
            <linearGradient id="chargeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#2dd4bf" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold text-emerald-300">{Math.round(animatedSoc)}%</span>
          <span className="text-xs text-emerald-100/70">SOC Status</span>
        </div>
      </div>
      <p className="mt-2 text-3xl font-bold text-emerald-200">{timeRemaining}</p>
      <p className="text-xs text-emerald-100/65">Time Remaining</p>
      <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-200">
        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
        Charging live
      </p>
    </section>
  );
}
