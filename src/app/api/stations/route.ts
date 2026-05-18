import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { etaMinutes, haversineKm } from "@/lib/utils";
import { generateGlobalFallbackStations } from "@/lib/global-fallback";
import { hasDatabaseConfig } from "@/lib/runtime-config";
import { fetchOpenChargeMapStations, mergeStationLists } from "@/lib/openchargemap";
import type { StationResponse } from "@/types/domain";

function applyFilters(
  items: StationResponse[],
  lat: number,
  lng: number,
  radiusKm: number,
  availableOnly: boolean,
  connectorType?: string,
  speed?: string,
  operator?: string
): StationResponse[] {
  return items
    .map((station) => {
      const distanceKm = haversineKm(lat, lng, station.latitude, station.longitude);
      const chargers = station.chargers.filter(
        (charger) =>
          (!connectorType || charger.connectorType === connectorType) && (!speed || charger.speed === speed)
      );
      const availableChargers = chargers.filter((charger) => charger.status === "AVAILABLE").length;
      const matchesOperator = !operator || station.operator.toLowerCase().includes(operator.toLowerCase());
      if (!matchesOperator) return null;
      return {
        ...station,
        chargers,
        distanceKm,
        etaMinutes: etaMinutes(distanceKm),
        totalChargers: chargers.length,
        availableChargers
      };
    })
    .filter((s): s is StationResponse => s !== null)
    .filter((station) => station.distanceKm <= radiusKm)
    .filter((station) => (availableOnly ? station.availableChargers > 0 : true))
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

async function stationsFromDatabase(
  lat: number,
  lng: number,
  radiusKm: number,
  availableOnly: boolean,
  connectorType?: string,
  speed?: string,
  operator?: string
): Promise<StationResponse[]> {
  const stations = await prisma.chargingStation
    .findMany({
      where: operator ? { operator: { contains: operator, mode: "insensitive" } } : undefined,
      include: { chargers: true, reviews: true }
    })
    .catch(() => []);

  const mapped: StationResponse[] = stations.map((station) => ({
    id: station.id,
    name: station.name,
    address: station.address,
    operator: station.operator,
    latitude: station.latitude,
    longitude: station.longitude,
    amenities: station.amenities,
    photos: station.photos,
    reviews: station.reviews.map((r) => ({
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt.toISOString()
    })),
    distanceKm: 0,
    etaMinutes: 0,
    chargers: station.chargers.map((c) => ({
      id: c.id,
      name: c.name,
      connectorType: c.connectorType,
      speed: c.speed,
      powerKw: c.powerKw,
      voltage: c.voltage,
      currentAmp: c.currentAmp,
      status: c.status
    })),
    totalChargers: station.chargers.length,
    availableChargers: station.chargers.filter((c) => c.status === "AVAILABLE").length
  }));

  return applyFilters(mapped, lat, lng, radiusKm, availableOnly, connectorType, speed, operator);
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat") ?? 43.238949);
  const lng = Number(searchParams.get("lng") ?? 76.889709);
  const radiusKm = Number(searchParams.get("radiusKm") ?? 25);
  const connectorType = searchParams.get("connectorType") || undefined;
  const speed = searchParams.get("speed") || undefined;
  const operator = searchParams.get("operator") || undefined;
  const availableOnly = searchParams.get("availableOnly") === "true";
  const source = (searchParams.get("source") ?? "default").toLowerCase();

  const fallback = generateGlobalFallbackStations({ lat, lng, radiusKm });
  const ocm = () => fetchOpenChargeMapStations({ lat, lng, radiusKm });

  if (source === "ocm") {
    const external = await ocm();
    const list = external.length ? external : fallback;
    return NextResponse.json(applyFilters(list, lat, lng, radiusKm, availableOnly, connectorType, speed, operator));
  }

  if (!hasDatabaseConfig()) {
    if (source === "mixed") {
      const external = await ocm();
      const merged = external.length ? mergeStationLists(fallback, external) : fallback;
      return NextResponse.json(applyFilters(merged, lat, lng, radiusKm, availableOnly, connectorType, speed, operator));
    }
    return NextResponse.json(applyFilters(fallback, lat, lng, radiusKm, availableOnly, connectorType, speed, operator));
  }

  const dbList = await stationsFromDatabase(lat, lng, radiusKm, availableOnly, connectorType, speed, operator);

  if (source === "mixed") {
    const external = await ocm();
    const merged = external.length ? mergeStationLists(dbList, external) : dbList;
    const filled = merged.length ? merged : fallback;
    return NextResponse.json(applyFilters(filled, lat, lng, radiusKm, availableOnly, connectorType, speed, operator));
  }

  if (dbList.length === 0) {
    return NextResponse.json(applyFilters(fallback, lat, lng, radiusKm, availableOnly, connectorType, speed, operator));
  }

  return NextResponse.json(dbList);
}
