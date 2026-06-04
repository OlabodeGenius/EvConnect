import { prisma } from "@/lib/prisma";
import { generateGlobalFallbackStations } from "@/lib/global-fallback";
import { hasDatabaseConfig } from "@/lib/runtime-config";
import { etaMinutes, haversineKm } from "@/lib/utils";
import type { StationResponse } from "@/types/domain";

export type ChargerPick = {
  chargerId: string;
  chargerName: string;
  stationName: string;
  stationId: string;
  distanceKm: number;
};

export async function pickChargerForSlot(params: {
  lat: number;
  lng: number;
  startTime: Date;
  endTime: Date;
  preferUsual?: boolean;
}): Promise<ChargerPick | null> {
  const { lat, lng, startTime, endTime, preferUsual } = params;

  if (!hasDatabaseConfig()) {
    const stations = generateGlobalFallbackStations({ lat, lng, radiusKm: 25 }) as StationResponse[];
    const station = stations.find((s) => s.availableChargers > 0) ?? stations[0];
    if (!station) return null;
    const charger = station.chargers.find((c) => c.status === "AVAILABLE") ?? station.chargers[0];
    if (!charger) return null;
    return {
      chargerId: charger.id,
      chargerName: charger.name,
      stationName: station.name,
      stationId: station.id,
      distanceKm: station.distanceKm
    };
  }

  if (preferUsual) {
    const user = await prisma.user.findFirst({
      where: { email: "demo@chargereserve.app" }
    });
    if (user) {
      const last = await prisma.reservation.findFirst({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        include: { charger: { include: { station: true } } }
      });
      if (last?.charger) {
        const overlap = await prisma.reservation.findFirst({
          where: {
            chargerId: last.chargerId,
            status: "UPCOMING",
            startTime: { lt: endTime },
            endTime: { gt: startTime }
          }
        });
        if (!overlap && last.charger.status === "AVAILABLE") {
          return {
            chargerId: last.charger.id,
            chargerName: last.charger.name,
            stationName: last.charger.station.name,
            stationId: last.charger.station.id,
            distanceKm: haversineKm(lat, lng, last.charger.station.latitude, last.charger.station.longitude)
          };
        }
      }
    }
  }

  const stations = await prisma.chargingStation.findMany({
    include: { chargers: { include: { reservations: true } } }
  });

  let best: ChargerPick | null = null;
  let bestScore = Infinity;

  for (const station of stations) {
    const distanceKm = haversineKm(lat, lng, station.latitude, station.longitude);
    for (const charger of station.chargers) {
      if (charger.status !== "AVAILABLE") continue;
      const busy = charger.reservations.some(
        (b) => b.status === "UPCOMING" && startTime < b.endTime && endTime > b.startTime
      );
      if (busy) continue;

      const dcBonus = charger.speed === "ULTRA_FAST" || charger.speed === "DC_FAST" ? -0.5 : 0;
      const score = distanceKm + dcBonus;
      if (score < bestScore) {
        bestScore = score;
        best = {
          chargerId: charger.id,
          chargerName: charger.name,
          stationName: station.name,
          stationId: station.id,
          distanceKm
        };
      }
    }
  }

  return best;
}

export function formatAssistantSummary(pick: ChargerPick, startTime: Date, endTime: Date) {
  return {
    stationName: pick.stationName,
    chargerName: pick.chargerName,
    distanceKm: Math.round(pick.distanceKm * 10) / 10,
    etaMinutes: etaMinutes(pick.distanceKm),
    startTime: startTime.toISOString(),
    endTime: endTime.toISOString()
  };
}
