"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion, PanInfo } from "framer-motion";
import { ChevronDown, ChevronUp, Download, X, Zap } from "lucide-react";
import { StationFilters } from "@/components/map/station-filters";
import { StationDetailPanel } from "@/components/map/station-detail-panel";
import { FutureAvailabilitySlider } from "@/components/map/future-availability-slider";
import { SmartRecommendationCard } from "@/components/map/smart-recommendation-card";
import { ReservationReminders } from "@/components/notifications/reservation-reminders";
import { useChargerRealtime } from "@/hooks/use-charger-realtime";
import { getTopRecommendation, TimeWindow } from "@/lib/map-intelligence";
import { Filters, StationResponse } from "@/types/domain";

const StationMap = dynamic(() => import("@/components/map/station-map").then((m) => m.StationMap), { ssr: false });
const DEFAULT_LOCATION: [number, number] = [43.238949, 76.889709];
type SheetMode = "collapsed" | "half" | "full";
const SHEET_HEIGHT: Record<SheetMode, string> = {
  collapsed: "34vh",
  half: "58vh",
  full: "86vh"
};

export default function HomePage() {
  const [selected, setSelected] = useState<StationResponse>();
  const [location, setLocation] = useState<[number, number]>(DEFAULT_LOCATION);
  const [filters, setFilters] = useState<Filters>({ radiusKm: 25, availableOnly: false });
  const [locationReady, setLocationReady] = useState(false);
  const [sheetMode, setSheetMode] = useState<SheetMode>("half");
  const [timeframeDays, setTimeframeDays] = useState<7 | 30 | 90>(30);
  const [hoveredDay, setHoveredDay] = useState<{ date: string; kwh: number } | null>(null);
  const [hoveredRouteStep, setHoveredRouteStep] = useState<number | null>(null);
  const [activeRouteStep, setActiveRouteStep] = useState<number | null>(null);
  const [timeWindow, setTimeWindow] = useState<TimeWindow>("now");
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [stationSource, setStationSource] = useState<"default" | "mixed" | "ocm">("default");
  const [liveRefresh, setLiveRefresh] = useState(true);
  const { connected: realtimeConnected } = useChargerRealtime(liveRefresh);
  const [routeInfo, setRouteInfo] = useState<{
    distanceKm: number;
    durationMinutes: number;
    source: "osrm" | "estimate";
    steps: { instruction: string; lat: number; lng: number }[];
  } | null>(null);

  useEffect(() => {
    setHoveredRouteStep(null);
    setActiveRouteStep(null);
  }, [selected?.id]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const source = params.get("source");
    if (source === "mixed" || source === "ocm" || source === "default") {
      setStationSource(source);
    }
  }, []);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation([pos.coords.latitude, pos.coords.longitude]);
          setLocationReady(true);
        },
        () => setLocationReady(false),
        { enableHighAccuracy: true, timeout: 8000 }
      );
    }
  }, []);

  const { data: stations = [] } = useQuery({
    queryKey: ["stations", location, filters, stationSource],
    queryFn: async () => {
      const query = new URLSearchParams({
        lat: String(location[0]),
        lng: String(location[1]),
        radiusKm: String(filters.radiusKm),
        availableOnly: String(Boolean(filters.availableOnly)),
        connectorType: filters.connectorType ?? "",
        speed: filters.speed ?? "",
        operator: filters.operator ?? "",
        source: stationSource
      });
      const res = await fetch(`/api/stations?${query.toString()}`);
      return (await res.json()) as StationResponse[];
    },
    refetchInterval: liveRefresh && !realtimeConnected ? 45_000 : false
  });

  const recommendation = useMemo(() => getTopRecommendation(stations, 35), [stations]);

  const { data: bestMatches = [] } = useQuery({
    queryKey: ["best-matches", location],
    queryFn: async () => {
      const tomorrow = new Date(Date.now() + 86400000);
      const start = new Date(tomorrow.setHours(14, 30, 0, 0));
      const end = new Date(tomorrow.setHours(16, 0, 0, 0));
      const query = new URLSearchParams({
        lat: String(location[0]),
        lng: String(location[1]),
        startTime: start.toISOString(),
        endTime: end.toISOString()
      });
      const res = await fetch(`/api/matches?${query.toString()}`);
      return (await res.json()) as StationResponse[];
    }
  });

  const { data: analytics } = useQuery({
    queryKey: ["analytics", timeframeDays],
    queryFn: async () => {
      const res = await fetch(`/api/analytics?days=${timeframeDays}`);
      return (await res.json()) as {
        timeframeDays: number;
        totalSpent: number;
        totalChargedKwh: number;
        visitedStations: number;
        cycleCount: number;
        days: { date: string; kwh: number }[];
        topStations: { name: string; reservations: number; kwh: number }[];
        operators: { name: string; sessions: number; kwh: number }[];
        vehicleSegments: { vehicle: string; sessions: number; kwh: number; estSpend: number }[];
      };
    }
  });

  const handleSheetDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 170 || info.velocity.y > 900) {
      setSelected(undefined);
      return;
    }
    if (info.offset.y > 80) {
      setSheetMode((prev) => (prev === "full" ? "half" : "collapsed"));
      return;
    }
    if (info.offset.y < -80) {
      setSheetMode((prev) => (prev === "collapsed" ? "half" : "full"));
    }
  };

  return (
    <main className="space-y-5">
      <section className="space-y-2">
        <h2 className="text-3xl font-bold text-white">Smart Charging Assistant</h2>
        <p className="text-sm text-emerald-100/80">
          Predict availability, avoid queues, and reserve intelligently near your current location.
        </p>
        <p className="inline-flex rounded-full border border-emerald-400/20 bg-emerald-900/20 px-3 py-1 text-xs text-emerald-200/90">
          {locationReady
            ? `Using your location: ${location[0].toFixed(4)}, ${location[1].toFixed(4)}`
            : "Location permission not granted yet. Showing nearby stations from fallback location."}
          {realtimeConnected ? (
            <span className="ml-2 text-emerald-400">· Live via Supabase Realtime</span>
          ) : liveRefresh ? (
            <span className="ml-2 text-emerald-300/70">· Polling every 45s</span>
          ) : null}
        </p>
      </section>
      {recommendation ? (
        <SmartRecommendationCard
          station={recommendation.station}
          score={recommendation.score}
          reliability={recommendation.reliability}
          noQueuePredicted={recommendation.noQueuePredicted}
          fastestCompletion={recommendation.fastestCompletion}
          onSelect={() => setSelected(recommendation.station)}
        />
      ) : null}

      <ReservationReminders />

      <StationFilters
        filters={filters}
        stationSource={stationSource}
        liveRefresh={liveRefresh}
        onChange={setFilters}
        onStationSourceChange={setStationSource}
        onLiveRefreshChange={setLiveRefresh}
      />

      <div className="grid gap-3 lg:grid-cols-[1fr_auto]">
        <FutureAvailabilitySlider value={timeWindow} onChange={setTimeWindow} />
        <label className="glass-card flex items-center gap-2 self-end rounded-2xl px-4 py-3 text-xs text-emerald-100">
          <input type="checkbox" checked={showHeatmap} onChange={(e) => setShowHeatmap(e.target.checked)} />
          Demand heatmap
        </label>
      </div>

      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-3">
          <StationMap
            userLocation={location}
            stations={stations}
            selectedStation={selected}
            timeWindow={timeWindow}
            showHeatmap={showHeatmap}
            highlightedStepIndex={hoveredRouteStep}
            activeStepIndex={activeRouteStep}
            onRouteInfo={setRouteInfo}
            onSelect={setSelected}
          />
          {selected && routeInfo ? (
            <div className="glass-card rounded-2xl p-3 text-sm text-emerald-100/85">
              <p>
                Route to <span className="font-semibold text-emerald-200">{selected.name}</span>: {routeInfo.distanceKm} km • ~{routeInfo.durationMinutes} mins
                <span className="ml-2 text-xs text-emerald-300/70">{routeInfo.source === "osrm" ? "live route" : "estimated"}</span>
              </p>
              {routeInfo.steps.length > 0 ? (
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs text-emerald-100/75">
                  {routeInfo.steps.map((step, index) => (
                    <li
                      key={`${step.instruction}-${index}`}
                      onMouseEnter={() => setHoveredRouteStep(index)}
                      onMouseLeave={() => setHoveredRouteStep(null)}
                      onClick={() => setActiveRouteStep(index)}
                      className={[
                        "cursor-pointer rounded-md px-1 py-0.5 transition",
                        activeRouteStep === index ? "bg-emerald-400/20 text-emerald-100" : "",
                        hoveredRouteStep === index ? "text-emerald-200" : ""
                      ].join(" ")}
                    >
                      {step.instruction}
                    </li>
                  ))}
                </ol>
              ) : null}
            </div>
          ) : null}
        </div>
        <div className="hidden xl:block">
          <StationDetailPanel station={selected} />
        </div>
      </div>

      <section className="hidden gap-4 lg:grid lg:grid-cols-3">
        {[
          { label: "Visited Stations", value: String(analytics?.visitedStations ?? 0) },
          { label: "Energy Charged", value: `${analytics?.totalChargedKwh ?? 0} kWh` },
          { label: "Monthly Spend", value: `$${analytics?.totalSpent ?? 0}` }
        ].map((metric) => (
          <motion.article
            key={metric.label}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card rounded-2xl p-4"
          >
            <p className="text-xs text-emerald-300">{metric.label}</p>
            <p className="text-2xl font-bold text-white">{metric.value}</p>
          </motion.article>
        ))}
      </section>

      <section className="glass-card space-y-3 rounded-2xl p-4 lg:hidden">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-white">Analytics Snapshot</p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                window.location.href = `/api/analytics/export?days=${timeframeDays}`;
              }}
              className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 px-2.5 py-1 text-xs text-emerald-200"
            >
              <Download size={12} /> CSV
            </button>
            <button
              onClick={() => {
                window.location.href = `/api/analytics/export/pdf?days=${timeframeDays}`;
              }}
              className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 px-2.5 py-1 text-xs text-emerald-200"
            >
              <Download size={12} /> PDF
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-emerald-500/15 bg-black/20 p-2">
            <p className="text-[11px] text-emerald-200/70">Total spent</p>
            <p className="text-sm font-semibold text-white">${analytics?.totalSpent ?? 0}</p>
          </div>
          <div className="rounded-xl border border-emerald-500/15 bg-black/20 p-2">
            <p className="text-[11px] text-emerald-200/70">Total charged</p>
            <p className="text-sm font-semibold text-white">{analytics?.totalChargedKwh ?? 0} kWh</p>
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-[11px] uppercase tracking-wide text-emerald-300">Per Vehicle</p>
          {(analytics?.vehicleSegments ?? []).slice(0, 2).map((item) => (
            <div key={`mobile-vehicle-${item.vehicle}`} className="rounded-xl border border-emerald-500/15 bg-black/20 p-2 text-xs">
              <p className="font-medium text-emerald-100">{item.vehicle}</p>
              <p className="text-emerald-200/70">{item.kwh} kWh • ${item.estSpend}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="hidden gap-4 lg:grid lg:grid-cols-[1.6fr_1fr]">
        <article className="glass-card rounded-3xl p-4">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Charge Statistics</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  window.location.href = `/api/analytics/export?days=${timeframeDays}`;
                }}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-black/20 px-2 py-1 text-xs text-emerald-200"
              >
                <Download size={12} /> Export
              </button>
              <button
                onClick={() => {
                  window.location.href = `/api/analytics/export/pdf?days=${timeframeDays}`;
                }}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-black/20 px-2 py-1 text-xs text-emerald-200"
              >
                <Download size={12} /> PDF
              </button>
              <div className="inline-flex rounded-full border border-emerald-500/20 bg-black/20 p-1 text-xs">
                {[7, 30, 90].map((day) => (
                  <button
                    key={day}
                    onClick={() => setTimeframeDays(day as 7 | 30 | 90)}
                    className={[
                      "rounded-full px-2.5 py-1 transition",
                      timeframeDays === day ? "bg-emerald-400 text-slate-900" : "text-emerald-200/70"
                    ].join(" ")}
                  >
                    {day}d
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="mb-4 grid grid-cols-4 gap-2">
            {[
              { label: "Total spent", value: `$${analytics?.totalSpent ?? 0}` },
              { label: "Total charged", value: `${analytics?.totalChargedKwh ?? 0} kWh` },
              { label: "Visited stations", value: String(analytics?.visitedStations ?? 0) },
              { label: "Cycle count", value: String(analytics?.cycleCount ?? 0) }
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-emerald-500/15 bg-black/20 p-2">
                <p className="text-[11px] text-emerald-200/70">{item.label}</p>
                <p className="text-sm font-semibold text-white">{item.value}</p>
              </div>
            ))}
          </div>
          <div className="flex h-40 items-end gap-1.5 rounded-2xl border border-emerald-500/15 bg-black/20 p-3">
            {(analytics?.days ?? []).map((day) => {
              const height = Math.max(8, Math.min(100, day.kwh * 4));
              return (
                <div
                  key={`bar-${day.date}`}
                  className="w-full rounded-full bg-gradient-to-t from-emerald-400/90 via-teal-300/75 to-fuchsia-300/60"
                  style={{ height: `${height}%` }}
                  title={`${day.date}: ${day.kwh} kWh`}
                  onMouseEnter={() => setHoveredDay(day)}
                  onMouseLeave={() => setHoveredDay(null)}
                />
              );
            })}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-emerald-200/70">Legend: <i className="mx-1 inline-block h-2 w-2 rounded-full bg-emerald-400" />kWh charged per day</span>
            <span className="text-emerald-300/80">
              {hoveredDay ? `${hoveredDay.date}: ${hoveredDay.kwh} kWh` : `Window: ${analytics?.timeframeDays ?? timeframeDays} days`}
            </span>
          </div>
        </article>

        <article className="glass-card rounded-3xl p-4">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Stations List</h3>
            <span className="text-xs text-emerald-200/70">Nearby</span>
          </div>
          <div className="space-y-3">
            {stations.slice(0, 4).map((station) => (
              <button
                key={`desktop-station-${station.id}`}
                onClick={() => setSelected(station)}
                className="w-full rounded-2xl border border-emerald-500/15 bg-black/20 p-3 text-left transition hover:border-emerald-400/50"
              >
                <p className="font-medium text-emerald-100">{station.name}</p>
                <p className="text-xs text-emerald-100/65">{station.distanceKm.toFixed(1)} km • {station.availableChargers}/{station.totalChargers} free</p>
              </button>
            ))}
          </div>
          <div className="mt-5 space-y-3 border-t border-emerald-500/15 pt-4">
            <p className="text-xs uppercase tracking-wide text-emerald-300">Top Stations (Energy)</p>
            {(analytics?.topStations ?? []).slice(0, 3).map((item) => (
              <div key={`station-energy-${item.name}`} className="rounded-xl border border-emerald-500/15 bg-black/20 p-2.5 text-xs">
                <p className="font-medium text-emerald-100">{item.name}</p>
                <p className="text-emerald-200/70">{item.kwh} kWh • {item.reservations} sessions</p>
              </div>
            ))}
            <p className="pt-1 text-xs uppercase tracking-wide text-emerald-300">Top Operators</p>
            {(analytics?.operators ?? []).slice(0, 3).map((item) => (
              <div key={`operator-energy-${item.name}`} className="rounded-xl border border-emerald-500/15 bg-black/20 p-2.5 text-xs">
                <p className="font-medium text-emerald-100">{item.name}</p>
                <p className="text-emerald-200/70">{item.kwh} kWh • {item.sessions} sessions</p>
              </div>
            ))}
            <p className="pt-1 text-xs uppercase tracking-wide text-emerald-300">Per Vehicle</p>
            {(analytics?.vehicleSegments ?? []).slice(0, 3).map((item) => (
              <div key={`vehicle-segment-${item.vehicle}`} className="rounded-xl border border-emerald-500/15 bg-black/20 p-2.5 text-xs">
                <p className="font-medium text-emerald-100">{item.vehicle}</p>
                <p className="text-emerald-200/70">{item.kwh} kWh • {item.sessions} sessions • ${item.estSpend}</p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="glass-card rounded-3xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Best Matches for My Free Time</h2>
          <span className="text-xs text-emerald-200/70">Tomorrow 14:30 - 16:00</span>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {bestMatches.slice(0, 6).map((match) => (
            <motion.button
              key={match.id}
              className="rounded-2xl border border-emerald-500/15 bg-black/20 p-3 text-left transition hover:border-emerald-400/50"
              onClick={() => setSelected(match)}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
            >
              <p className="font-medium text-emerald-100">{match.name}</p>
              <p className="text-xs text-emerald-100/65">
                {match.distanceKm.toFixed(1)} km • {match.availableChargers}/{match.totalChargers} free
              </p>
              <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-400/90 px-2.5 py-1 text-xs font-semibold text-slate-950">
                <Zap size={12} /> Reserve this slot
              </p>
            </motion.button>
          ))}
        </div>
      </section>

      <AnimatePresence>
        {selected ? (
          <motion.section
            initial={{ y: "100%", opacity: 0.6 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 26, stiffness: 260 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.22 }}
            onDragEnd={handleSheetDragEnd}
            style={{ height: SHEET_HEIGHT[sheetMode] }}
            className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl bg-[#061211] p-3 shadow-[0_-18px_40px_rgba(0,0,0,0.6)] xl:hidden"
          >
            <div className="mb-2 flex justify-center">
              <span className="h-1.5 w-16 rounded-full bg-emerald-200/30" />
            </div>
            <div className="mb-3 flex items-center justify-between px-1">
              <p className="text-sm font-semibold text-emerald-100">Station Details</p>
              <div className="flex items-center gap-1">
                <button className="rounded-full border border-emerald-400/20 p-1 text-emerald-200" onClick={() => setSheetMode((prev) => (prev === "full" ? "half" : "full"))}>
                  {sheetMode === "full" ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                </button>
                <button className="rounded-full border border-emerald-400/20 p-1 text-emerald-200" onClick={() => setSelected(undefined)}>
                  <X size={16} />
                </button>
              </div>
            </div>
            <div className="h-[calc(100%-2.75rem)] overflow-y-auto pb-4">
              <StationDetailPanel station={selected} />
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>
    </main>
  );
}
