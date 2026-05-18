import { ChargerSpeed, ChargerStatus, ConnectorType } from "@prisma/client";
import { etaMinutes, haversineKm } from "@/lib/utils";

type FallbackInput = {
  lat: number;
  lng: number;
  radiusKm: number;
};

const connectors = [ConnectorType.CCS, ConnectorType.CHADEMO, ConnectorType.TYPE2, ConnectorType.TESLA_NACS];
const speeds = [ChargerSpeed.LEVEL2, ChargerSpeed.DC_FAST, ChargerSpeed.ULTRA_FAST];

export function generateGlobalFallbackStations({ lat, lng, radiusKm }: FallbackInput) {
  const stationCount = Math.max(6, Math.min(15, Math.round(radiusKm / 3)));
  const results = [];

  for (let i = 0; i < stationCount; i += 1) {
    const ring = 0.012 + (i % 5) * 0.01;
    const angle = (i / stationCount) * Math.PI * 2;
    const stationLat = lat + Math.cos(angle) * ring;
    const stationLng = lng + Math.sin(angle) * ring;
    const distanceKm = haversineKm(lat, lng, stationLat, stationLng);

    const chargers = Array.from({ length: 3 }).map((_, idx) => {
      const status = idx === 1 && i % 4 === 0 ? ChargerStatus.OCCUPIED : ChargerStatus.AVAILABLE;
      return {
        id: `fallback-charger-${i}-${idx}`,
        name: `Port ${String.fromCharCode(65 + idx)}${idx + 1}`,
        connectorType: connectors[(i + idx) % connectors.length],
        speed: speeds[(i + idx) % speeds.length],
        powerKw: [22, 90, 180, 250][(i + idx) % 4],
        voltage: [400, 500, 800][(i + idx) % 3],
        currentAmp: [55, 160, 250, 320][(i + idx) % 4],
        status
      };
    });

    const availableChargers = chargers.filter((charger) => charger.status === ChargerStatus.AVAILABLE).length;
    results.push({
      id: `fallback-station-${i}`,
      name: `ChargeReserve Nearby Hub ${i + 1}`,
      address: `Near your current area (${stationLat.toFixed(4)}, ${stationLng.toFixed(4)})`,
      city: "Local Area",
      operator: ["GlobalCharge", "EcoVolt", "ChargeReserve Network"][i % 3],
      latitude: stationLat,
      longitude: stationLng,
      amenities: ["WiFi", "Restroom", "Cafe"],
      photos: [],
      reviews: [{ rating: 5, comment: "Fast and reliable.", createdAt: new Date().toISOString() }],
      chargers,
      totalChargers: chargers.length,
      availableChargers,
      distanceKm,
      etaMinutes: etaMinutes(distanceKm)
    });
  }

  return results.sort((a, b) => a.distanceKm - b.distanceKm);
}
