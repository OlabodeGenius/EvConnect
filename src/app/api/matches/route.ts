import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { etaMinutes, haversineKm } from "@/lib/utils";
import { generateGlobalFallbackStations } from "@/lib/global-fallback";
import { hasDatabaseConfig } from "@/lib/runtime-config";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat") ?? 43.238949);
  const lng = Number(searchParams.get("lng") ?? 76.889709);
  const startTime = new Date(String(searchParams.get("startTime")));
  const endTime = new Date(String(searchParams.get("endTime")));

  if (!hasDatabaseConfig()) {
    return NextResponse.json(generateGlobalFallbackStations({ lat, lng, radiusKm: 25 }));
  }

  const stations = await prisma.chargingStation
    .findMany({ include: { chargers: { include: { reservations: true } }, reviews: true } })
    .catch(() => []);

  const matches = stations
    .map((station) => {
      const distanceKm = haversineKm(lat, lng, station.latitude, station.longitude);
      const openChargers = station.chargers.filter((charger) =>
        charger.status === "AVAILABLE" &&
        !charger.reservations.some(
          (booking) =>
            booking.status === "UPCOMING" &&
            startTime < booking.endTime &&
            endTime > booking.startTime
        )
      );
      return {
        ...station,
        chargers: openChargers,
        totalChargers: station.chargers.length,
        availableChargers: openChargers.length,
        distanceKm,
        etaMinutes: etaMinutes(distanceKm)
      };
    })
    .filter((station) => station.availableChargers > 0)
    .sort((a, b) => a.distanceKm - b.distanceKm || b.availableChargers - a.availableChargers);

  if (matches.length === 0) {
    return NextResponse.json(generateGlobalFallbackStations({ lat, lng, radiusKm: 25 }));
  }

  return NextResponse.json(matches);
}
