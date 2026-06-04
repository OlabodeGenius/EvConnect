"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import type { ChargeStop } from "@/lib/route-charge-stops";

const ALMATY: [number, number] = [43.238949, 76.889709];
const ASTANA: [number, number] = [51.169392, 71.449074];

type Props = {
  chargeStops?: ChargeStop[];
  onRouteComputed?: (info: { distanceKm: number; durationMinutes: number; coords: [number, number][] }) => void;
};

export function RoutePlannerMap({ chargeStops = [], onRouteComputed }: Props) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const lineRef = useRef<L.Polyline | null>(null);
  const stopsLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    if ((el as unknown as { _leaflet_id?: number })._leaflet_id) {
      delete (el as unknown as { _leaflet_id?: number })._leaflet_id;
    }

    const map = L.map(el, { zoomControl: true, attributionControl: true }).setView(
      [(ALMATY[0] + ASTANA[0]) / 2, (ALMATY[1] + ASTANA[1]) / 2],
      6
    );
    mapRef.current = map;

    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: "&copy; OpenStreetMap &copy; CARTO",
      subdomains: "abcd",
      maxZoom: 19
    }).addTo(map);

    L.marker(ALMATY).addTo(map).bindPopup("Almaty — start");
    L.marker(ASTANA).addTo(map).bindPopup("Astana — destination");

    stopsLayerRef.current = L.layerGroup().addTo(map);

    let cancelled = false;

    const load = async () => {
      const url = `https://router.project-osrm.org/route/v1/driving/${ALMATY[1]},${ALMATY[0]};${ASTANA[1]},${ASTANA[0]}?overview=full&geometries=geojson&steps=true`;
      try {
        const res = await fetch(url);
        const json = await res.json();
        if (cancelled || !json.routes?.[0]) return;
        const coords = json.routes[0].geometry.coordinates.map((c: [number, number]) => [c[1], c[0]] as [number, number]);
        const distanceM = json.routes[0].distance as number;
        const durationS = json.routes[0].duration as number;
        if (lineRef.current) lineRef.current.remove();
        const line = L.polyline(coords, { color: "#34d399", weight: 5, opacity: 0.9 }).addTo(map);
        lineRef.current = line;
        map.fitBounds(line.getBounds(), { padding: [48, 48] });
        onRouteComputed?.({
          distanceKm: Math.round((distanceM / 1000) * 10) / 10,
          durationMinutes: Math.round(durationS / 60),
          coords
        });
      } catch {
        const fallback: [number, number][] = [ALMATY, ASTANA];
        const line = L.polyline(fallback, { color: "#94a3b8", dashArray: "6 8", weight: 4 }).addTo(map);
        lineRef.current = line;
        onRouteComputed?.({ distanceKm: 1200, durationMinutes: 780, coords: fallback });
      }
    };

    void load();

    return () => {
      cancelled = true;
      lineRef.current?.remove();
      stopsLayerRef.current?.clearLayers();
      map.remove();
      mapRef.current = null;
    };
  }, [onRouteComputed]);

  useEffect(() => {
    const layer = stopsLayerRef.current;
    const map = mapRef.current;
    if (!layer || !map) return;

    layer.clearLayers();
    chargeStops.forEach((stop) => {
      L.circleMarker([stop.station.latitude, stop.station.longitude], {
        radius: 8,
        color: "#6ee7b7",
        fillColor: "#34d399",
        fillOpacity: 0.85,
        weight: 2
      })
        .bindPopup(`<strong>~${stop.legKm} km</strong><br/>${stop.station.name}<br/>${stop.reason}`)
        .addTo(layer);
    });
  }, [chargeStops]);

  return <div ref={rootRef} className="h-[min(52vh,420px)] w-full overflow-hidden rounded-2xl border border-emerald-500/15 shadow-inner" />;
}
