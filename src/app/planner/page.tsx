"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import Link from "next/link";

const RoutePlannerMap = dynamic(() => import("@/components/planner/route-planner-map").then((m) => m.RoutePlannerMap), { ssr: false });

export default function PlannerPage() {
  const [info, setInfo] = useState<{ distanceKm: number; durationMinutes: number } | null>(null);

  return (
    <main className="space-y-5">
      <section className="glass-card rounded-3xl p-5">
        <p className="text-sm text-emerald-300">Phase 3 · Route charging planner</p>
        <h2 className="text-2xl font-bold text-white">Almaty → Astana</h2>
        <p className="mt-1 text-xs text-emerald-100/65">
          OSRM driving geometry with corridor hints. Add your vehicle range in a later iteration to auto-insert charge stops.
        </p>
      </section>

      <RoutePlannerMap onRouteComputed={(i) => setInfo({ distanceKm: i.distanceKm, durationMinutes: i.durationMinutes })} />

      {info ? (
        <div className="grid gap-3 md:grid-cols-3">
          <div className="glass-card rounded-2xl p-4">
            <p className="text-xs text-emerald-300">Driving distance</p>
            <p className="text-2xl font-bold text-white">{info.distanceKm} km</p>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <p className="text-xs text-emerald-300">OSRM duration</p>
            <p className="text-2xl font-bold text-white">~{info.durationMinutes} min</p>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <p className="text-xs text-emerald-300">Charge strategy</p>
            <p className="text-sm text-emerald-100/80">
              Plan one DC-fast stop (~35–45 min) mid-corridor if your usable highway range is under ~320 km.
            </p>
          </div>
        </div>
      ) : null}

      <section className="glass-card rounded-2xl p-4 text-sm text-emerald-100/80">
        <p className="font-semibold text-emerald-200">Suggested checkpoints</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Shymkent area — good for a meal + DC charge on long-range EVs.</li>
          <li>Taraz / Korday — top-up if crossing with winter HVAC load.</li>
          <li>Use Explore with OpenChargeMap blend to see live POIs near each leg.</li>
        </ul>
        <Link href="/" className="mt-3 inline-block text-emerald-400 underline-offset-2 hover:underline">
          Open Explore map
        </Link>
      </section>
    </main>
  );
}
