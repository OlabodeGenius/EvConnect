import { etaMinutes, haversineKm } from "@/lib/utils";
import type { StationResponse } from "@/types/domain";

type OcmConnection = {
  PowerKW?: number | null;
  ConnectionType?: { Title?: string | null } | null;
  StatusType?: { Title?: string | null } | null;
};

type OcmPoi = {
  ID: number;
  AddressInfo: {
    Title?: string;
    AddressLine1?: string;
    Town?: string;
    Latitude: number;
    Longitude: number;
  };
  OperatorInfo?: { Title?: string } | null;
  Connections?: OcmConnection[] | null;
};

function mapConnectionToConnector(title?: string | null): string {
  const t = (title ?? "").toLowerCase();
  if (t.includes("ccs")) return "CCS";
  if (t.includes("chademo")) return "CHADEMO";
  if (t.includes("type 2") || t.includes("type2")) return "TYPE2";
  if (t.includes("nacs") || t.includes("tesla")) return "TESLA_NACS";
  return "TYPE2";
}

function mapPowerToSpeed(kw: number): string {
  if (kw >= 150) return "ULTRA_FAST";
  if (kw >= 50) return "DC_FAST";
  return "LEVEL2";
}

function mapStatus(conn: OcmConnection): string {
  const s = conn.StatusType?.Title?.toLowerCase() ?? "";
  if (s.includes("operational") || s.includes("available") || s === "") return "AVAILABLE";
  if (s.includes("occupied") || s.includes("in use")) return "OCCUPIED";
  return "OUT_OF_SERVICE";
}

export function mapOcmToStations(pois: OcmPoi[], originLat: number, originLng: number): StationResponse[] {
  return pois.map((poi) => {
    const connections = poi.Connections ?? [];
    const chargers = connections.map((c, index) => {
      const kw = c.PowerKW ?? 22;
      return {
        id: `ocm-${poi.ID}-${index}`,
        name: c.ConnectionType?.Title ?? `Connector ${index + 1}`,
        connectorType: mapConnectionToConnector(c.ConnectionType?.Title),
        speed: mapPowerToSpeed(kw),
        powerKw: kw,
        voltage: 400,
        currentAmp: Math.round((kw * 1000) / 400),
        status: mapStatus(c)
      };
    });

    const availableChargers = chargers.filter((ch) => ch.status === "AVAILABLE").length;
    const lat = poi.AddressInfo.Latitude;
    const lng = poi.AddressInfo.Longitude;
    const distanceKm = haversineKm(originLat, originLng, lat, lng);

    const name = poi.AddressInfo.Title ?? poi.AddressInfo.Town ?? "Charging location";
    const address = [poi.AddressInfo.AddressLine1, poi.AddressInfo.Town].filter(Boolean).join(", ") || "Address from OpenChargeMap";

    return {
      id: `ocm-${poi.ID}`,
      name,
      address,
      operator: poi.OperatorInfo?.Title ?? "OpenChargeMap",
      latitude: lat,
      longitude: lng,
      amenities: [],
      photos: [],
      reviews: [],
      distanceKm,
      etaMinutes: etaMinutes(distanceKm),
      chargers: chargers.length ? chargers : [
        {
          id: `ocm-${poi.ID}-default`,
          name: "Unknown connector",
          connectorType: "TYPE2",
          speed: "LEVEL2",
          powerKw: 22,
          voltage: 230,
          currentAmp: 32,
          status: "AVAILABLE"
        }
      ],
      totalChargers: chargers.length || 1,
      availableChargers: chargers.length ? availableChargers : 1
    };
  });
}

export async function fetchOpenChargeMapStations(params: {
  lat: number;
  lng: number;
  radiusKm: number;
  maxResults?: number;
}): Promise<StationResponse[]> {
  const key = process.env.OPENCHARGEMAP_API_KEY;
  if (!key) return [];

  const maxResults = params.maxResults ?? 40;
  const url = new URL("https://api.openchargemap.io/v3/poi/");
  url.searchParams.set("output", "json");
  url.searchParams.set("key", key);
  url.searchParams.set("latitude", String(params.lat));
  url.searchParams.set("longitude", String(params.lng));
  url.searchParams.set("distance", String(params.radiusKm));
  url.searchParams.set("distanceunit", "KM");
  url.searchParams.set("maxresults", String(maxResults));

  const res = await fetch(url.toString(), {
    headers: { "User-Agent": "ChargeReserve/1.0 (EV planner)" },
    next: { revalidate: 300 }
  });

  if (!res.ok) return [];

  const data = (await res.json()) as OcmPoi[];
  if (!Array.isArray(data)) return [];
  return mapOcmToStations(data, params.lat, params.lng).sort((a, b) => a.distanceKm - b.distanceKm);
}

export function mergeStationLists(primary: StationResponse[], secondary: StationResponse[]): StationResponse[] {
  const out: StationResponse[] = [...primary];
  const dup = (a: StationResponse, b: StationResponse) => haversineKm(a.latitude, a.longitude, b.latitude, b.longitude) < 0.35;

  for (const s of secondary) {
    if (!out.some((p) => dup(p, s))) out.push(s);
  }
  return out.sort((a, b) => a.distanceKm - b.distanceKm);
}
