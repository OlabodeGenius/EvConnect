"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { buildChargeStops, type ChargeStop } from "@/lib/route-charge-stops";

const RoutePlannerMap = dynamic(() => import("@/components/planner/route-planner-map").then((m) => m.RoutePlannerMap), { ssr: false });

export default function PlannerPage() {
  const [info, setInfo] = useState<{ distanceKm: number; durationMinutes: number } | null>(null);
  const [routeCoords, setRouteCoords] = useState<[number, number][]>([]);
  const [chargeStops, setChargeStops] = useState<ChargeStop[]>([]);
  const [vehicleRangeKm, setVehicleRangeKm] = useState(280);
  const [loadingStops, setLoadingStops] = useState(false);

  const loadStops = useCallback(async (coords: [number, number][], rangeKm: number) => {
    if (coords.length < 2) return;
    setLoadingStops(true);
    try {
      setChargeStops(await buildChargeStops(coords, rangeKm));
    } finally {
      setLoadingStops(false);
    }
  }, []);

  useEffect(() => {
    if (routeCoords.length > 1) void loadStops(routeCoords, vehicleRangeKm);
  }, [routeCoords, vehicleRangeKm, loadStops]);

  const onRouteComputed = useCallback(
    (route: { distanceKm: number; durationMinutes: number; coords: [number, number][] }) => {
      setInfo({ distanceKm: route.distanceKm, durationMinutes: route.durationMinutes });
      setRouteCoords(route.coords);
    },
    []
  );

  return (
    <main className="space-y-5">
      <section className="glass-card rounded-3xl p-5">
        <p className="text-sm text-emerald-300">Phase 3 · Route charging planner</p>
        <h2 className="text-2xl font-bold text-white">Almaty → Astana</h2>
        <p className="mt-1 text-xs text-emerald-100/65">
          OSRM route with auto-suggested DC stops based on your usable highway range.
        </p>
        <label className="mt-3 flex max-w-xs items-center gap-2 text-xs text-emerald-100/80">
          Usable range (km)
          <input
            type="number"
            min={180}
            max={500}
            step={10}
            value={vehicleRangeKm}
            onChange={(e) => setVehicleRangeKm(Number(e.target.value) || 280)}
            className="w-24 rounded-lg border border-emerald-500/20 bg-black/30 px-2 py-1 text-emerald-50 outline-none"
          />
        </label>
      </section>

      <RoutePlannerMap chargeStops={chargeStops} onRouteComputed={onRouteComputed} />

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
            <p className="text-xs text-emerald-300">Suggested stops</p>
            <p className="text-2xl font-bold text-white">{loadingStops ? "…" : chargeStops.length}</p>
          </div>
        </div>
      ) : null}

      {chargeStops.length > 0 ? (
        <section className="glass-card space-y-3 rounded-2xl p-4">
          <p className="text-xs uppercase tracking-wide text-emerald-300">Charge stops along route</p>
          {chargeStops.map((stop) => (
            <div key={`${stop.legKm}-${stop.station.id}`} className="rounded-xl border border-emerald-500/15 bg-black/20 p-3 text-sm">
              <p className="font-semibold text-emerald-100">
                ~{stop.legKm} km — {stop.station.name}
              </p>
              <p className="text-xs text-emerald-100/65">{stop.station.operator} · {stop.station.availableChargers}/{stop.station.totalChargers} free</p>
              <p className="mt-1 text-xs text-emerald-300">{stop.reason}</p>
            </div>
          ))}
        </section>
      ) : null}

      <section className="glass-card rounded-2xl p-4 text-sm text-emerald-100/80">
        <p className="font-semibold text-emerald-200">Tips</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Stops use blended OpenChargeMap + local data when configured.</li>
          <li>Lower range adds more stops; increase if you have a long-range pack.</li>
        </ul>
        <Link href="/?source=mixed" className="mt-3 inline-block text-emerald-400 underline-offset-2 hover:underline">
          Open Explore with OCM blend
        </Link>
      </section>
    </main>
  );
}
