import { haversineKm } from "@/lib/utils";
import type { StationResponse } from "@/types/domain";

export type ChargeStop = {
  legKm: number;
  station: StationResponse;
  reason: string;
};

export function sampleRoutePoints(coords: [number, number][], everyKm = 280): { index: number; lat: number; lng: number; legKm: number }[] {
  if (coords.length < 2) return [];

  const points: { index: number; lat: number; lng: number; legKm: number }[] = [];
  let accumulated = 0;
  let nextTarget = everyKm;

  for (let i = 1; i < coords.length; i += 1) {
    const prev = coords[i - 1];
    const cur = coords[i];
    const seg = haversineKm(prev[0], prev[1], cur[0], cur[1]);
    accumulated += seg;

    while (accumulated >= nextTarget) {
      const overshoot = accumulated - nextTarget;
      const ratio = seg > 0 ? 1 - overshoot / seg : 0;
      const lat = prev[0] + (cur[0] - prev[0]) * ratio;
      const lng = prev[1] + (cur[1] - prev[1]) * ratio;
      points.push({ index: i, lat, lng, legKm: nextTarget });
      nextTarget += everyKm;
    }
  }

  return points;
}

export function pickChargeStops(
  samplePoints: { lat: number; lng: number; legKm: number }[],
  stationsByPoint: StationResponse[][]
): ChargeStop[] {
  const stops: ChargeStop[] = [];

  samplePoints.forEach((point, idx) => {
    const candidates = stationsByPoint[idx] ?? [];
    const best = candidates
      .filter((s) => s.availableChargers > 0)
      .sort((a, b) => a.distanceKm - b.distanceKm)[0];

    if (best) {
      stops.push({
        legKm: Math.round(point.legKm),
        station: best,
        reason: best.chargers.some((c) => c.speed === "ULTRA_FAST" || c.speed === "DC_FAST")
          ? "DC fast available — ~35 min top-up"
          : "Level 2 backup — plan longer dwell"
      });
    }
  });

  return stops;
}

export async function fetchStationsNear(lat: number, lng: number, source: "mixed" | "ocm" = "mixed"): Promise<StationResponse[]> {
  const query = new URLSearchParams({
    lat: String(lat),
    lng: String(lng),
    radiusKm: "40",
    availableOnly: "false",
    source
  });
  const res = await fetch(`/api/stations?${query.toString()}`);
  if (!res.ok) return [];
  return (await res.json()) as StationResponse[];
}

export async function buildChargeStops(coords: [number, number][], vehicleRangeKm = 280): Promise<ChargeStop[]> {
  const samples = sampleRoutePoints(coords, vehicleRangeKm);
  if (samples.length === 0) return [];
  const stationsByPoint = await Promise.all(samples.map((p) => fetchStationsNear(p.lat, p.lng, "mixed")));
  return pickChargeStops(samples, stationsByPoint);
}
