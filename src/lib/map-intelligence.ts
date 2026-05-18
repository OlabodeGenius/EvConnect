import { StationResponse } from "@/types/domain";

export type AvailabilityLevel = "high" | "moderate" | "low";

export type TimeWindow = "now" | "plus2h" | "evening" | "tomorrow";

const windowOffsetHours: Record<TimeWindow, number> = {
  now: 0,
  plus2h: 2,
  evening: 6,
  tomorrow: 24
};

export function availabilityLevel(station: StationResponse): AvailabilityLevel {
  const ratio = station.totalChargers > 0 ? station.availableChargers / station.totalChargers : 0;
  if (ratio >= 0.5) return "high";
  if (ratio >= 0.2) return "moderate";
  return "low";
}

export function predictAvailability(station: StationResponse, window: TimeWindow) {
  const offset = windowOffsetHours[window];
  const seed = station.id.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const drift = Math.floor((seed + offset * 7) % Math.max(1, station.totalChargers));
  const predictedAvailable = Math.max(0, station.availableChargers - Math.floor(offset / 3) - (drift % 2));
  const clamped = Math.min(station.totalChargers, predictedAvailable);
  return {
    availableChargers: clamped,
    totalChargers: station.totalChargers,
    level: clamped / Math.max(1, station.totalChargers) >= 0.5 ? "high" : clamped / Math.max(1, station.totalChargers) >= 0.2 ? "moderate" : "low"
  } as { availableChargers: number; totalChargers: number; level: AvailabilityLevel };
}

export function heatIntensity(station: StationResponse) {
  const utilization = 1 - station.availableChargers / Math.max(1, station.totalChargers);
  return Math.min(1, utilization * 0.7 + station.totalChargers * 0.04);
}

export function reliabilityScore(station: StationResponse) {
  const reviews = station.reviews ?? [];
  const avg = reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 4.2;
  const availabilityBoost = station.availableChargers / Math.max(1, station.totalChargers);
  return Math.round(Math.min(99, 78 + avg * 4 + availabilityBoost * 8));
}

export function scoreRecommendation(station: StationResponse, batteryPct = 35) {
  const rel = reliabilityScore(station);
  const distanceScore = Math.max(0, 100 - station.distanceKm * 8);
  const availabilityScore = (station.availableChargers / Math.max(1, station.totalChargers)) * 100;
  const speedScore = station.chargers.some((c) => c.speed === "ULTRA_FAST" || c.speed === "DC_FAST") ? 95 : 70;
  const batteryUrgency = batteryPct < 25 ? 1.15 : batteryPct < 45 ? 1.05 : 1;
  const queueRisk = station.availableChargers <= 1 ? 0.85 : 1;
  const score = (distanceScore * 0.28 + availabilityScore * 0.3 + speedScore * 0.17 + rel * 0.25) * batteryUrgency * queueRisk;
  return {
    score: Math.round(Math.min(99, score)),
    reliability: rel,
    noQueuePredicted: station.availableChargers >= 2,
    fastestCompletion: speedScore >= 90
  };
}

export function getTopRecommendation(stations: StationResponse[], batteryPct = 35) {
  if (!stations.length) return null;
  const ranked = [...stations]
    .map((station) => ({ station, ...scoreRecommendation(station, batteryPct) }))
    .sort((a, b) => b.score - a.score);
  return ranked[0];
}

export function nearestRouteIndex(coords: [number, number][], point: { lat: number; lng: number }) {
  let best = 0;
  let bestDist = Infinity;
  coords.forEach(([lat, lng], index) => {
    const dist = (lat - point.lat) ** 2 + (lng - point.lng) ** 2;
    if (dist < bestDist) {
      bestDist = dist;
      best = index;
    }
  });
  return best;
}
