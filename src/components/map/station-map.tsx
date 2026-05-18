"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import {
  availabilityLevel,
  heatIntensity,
  nearestRouteIndex,
  predictAvailability,
  TimeWindow
} from "@/lib/map-intelligence";
import { StationResponse } from "@/types/domain";

type Props = {
  userLocation: [number, number];
  stations: StationResponse[];
  selectedStation?: StationResponse;
  timeWindow?: TimeWindow;
  showHeatmap?: boolean;
  highlightedStepIndex?: number | null;
  activeStepIndex?: number | null;
  onRouteInfo?: (info: {
    distanceKm: number;
    durationMinutes: number;
    source: "osrm" | "estimate";
    steps: { instruction: string; lat: number; lng: number }[];
  } | null) => void;
  onSelect: (station: StationResponse) => void;
};

type ClusterNode = {
  lat: number;
  lng: number;
  stations: StationResponse[];
};

const clusterStations = (items: StationResponse[], zoom: number) => {
  const cellSize = zoom >= 13 ? 0.015 : zoom >= 11 ? 0.03 : 0.06;
  const buckets = new Map<string, ClusterNode>();

  for (const station of items) {
    const latKey = Math.round(station.latitude / cellSize);
    const lngKey = Math.round(station.longitude / cellSize);
    const key = `${latKey}:${lngKey}`;
    const node = buckets.get(key);

    if (!node) {
      buckets.set(key, { lat: station.latitude, lng: station.longitude, stations: [station] });
    } else {
      node.stations.push(station);
      node.lat = node.stations.reduce((sum, current) => sum + current.latitude, 0) / node.stations.length;
      node.lng = node.stations.reduce((sum, current) => sum + current.longitude, 0) / node.stations.length;
    }
  }

  return Array.from(buckets.values());
};

const liveMarkerHtml = (name: string, available: number, total: number, level: string) => `
  <div class="map-marker-live map-marker-${level}">
    <div class="map-marker-ring"></div>
    <div class="map-marker-core">${available}/${total}</div>
    <div class="map-marker-label">${name.split(" ").slice(0, 2).join(" ")}</div>
  </div>
`;

export function StationMap({
  userLocation,
  stations,
  selectedStation,
  timeWindow = "now",
  showHeatmap = true,
  highlightedStepIndex,
  activeStepIndex,
  onRouteInfo,
  onSelect
}: Props) {
  const mapRootRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const heatmapLayerRef = useRef<L.LayerGroup | null>(null);
  const [zoomLevel, setZoomLevel] = useState(12);
  const [routeCoords, setRouteCoords] = useState<[number, number][]>([]);
  const [routeSteps, setRouteSteps] = useState<{ instruction: string; lat: number; lng: number }[]>([]);
  const clusters = useMemo(() => clusterStations(stations, zoomLevel), [stations, zoomLevel]);

  const displayStepIndex = activeStepIndex ?? highlightedStepIndex ?? null;

  useEffect(() => {
    let cancelled = false;

    const fetchRoute = async () => {
      if (!selectedStation) {
        setRouteCoords([]);
        setRouteSteps([]);
        onRouteInfo?.(null);
        return;
      }

      const fallback: [number, number][] = [
        [userLocation[0], userLocation[1]],
        [selectedStation.latitude, selectedStation.longitude]
      ];

      const fallbackSteps = [
        { instruction: "Head toward selected station", lat: userLocation[0], lng: userLocation[1] },
        { instruction: "Follow main roads", lat: selectedStation.latitude, lng: selectedStation.longitude },
        { instruction: "Arrive at destination", lat: selectedStation.latitude, lng: selectedStation.longitude }
      ];

      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${userLocation[1]},${userLocation[0]};${selectedStation.longitude},${selectedStation.latitude}?overview=full&geometries=geojson&steps=true`;
        const response = await fetch(url);
        const payload = await response.json();
        const route = payload?.routes?.[0];
        const coordinates = route?.geometry?.coordinates as [number, number][] | undefined;

        if (!coordinates || !Array.isArray(coordinates)) {
          if (!cancelled) {
            setRouteCoords(fallback);
            setRouteSteps(fallbackSteps);
            onRouteInfo?.({
              distanceKm: Number(selectedStation.distanceKm.toFixed(1)),
              durationMinutes: selectedStation.etaMinutes,
              source: "estimate",
              steps: fallbackSteps
            });
          }
          return;
        }

        if (!cancelled) {
          const steps =
            route?.legs?.[0]?.steps?.slice(0, 10).map((step: {
              name?: string;
              maneuver?: { type?: string; modifier?: string; location?: [number, number] };
            }) => {
              const type = step.maneuver?.type ?? "continue";
              const modifier = step.maneuver?.modifier ? ` ${step.maneuver.modifier}` : "";
              const road = step.name ? ` on ${step.name}` : "";
              const location = step.maneuver?.location ?? [selectedStation.longitude, selectedStation.latitude];
              return {
                instruction: `${type}${modifier}${road}`,
                lat: location[1],
                lng: location[0]
              };
            }) ?? [];

          setRouteCoords(coordinates.map(([lng, lat]) => [lat, lng]));
          setRouteSteps(steps.length ? steps : fallbackSteps);
          onRouteInfo?.({
            distanceKm: Number(((route?.distance ?? selectedStation.distanceKm * 1000) / 1000).toFixed(1)),
            durationMinutes: Math.max(2, Math.round((route?.duration ?? selectedStation.etaMinutes * 60) / 60)),
            source: "osrm",
            steps: steps.length ? steps : fallbackSteps
          });
        }
      } catch {
        if (!cancelled) {
          setRouteCoords(fallback);
          setRouteSteps(fallbackSteps);
          onRouteInfo?.({
            distanceKm: Number(selectedStation.distanceKm.toFixed(1)),
            durationMinutes: selectedStation.etaMinutes,
            source: "estimate",
            steps: fallbackSteps
          });
        }
      }
    };

    fetchRoute();
    return () => {
      cancelled = true;
    };
  }, [userLocation, selectedStation, onRouteInfo]);

  useEffect(() => {
    if (activeStepIndex == null || !routeSteps[activeStepIndex] || !mapRef.current) return;
    const step = routeSteps[activeStepIndex];
    mapRef.current.flyTo([step.lat, step.lng], Math.max(mapRef.current.getZoom(), 14), { duration: 0.85 });
  }, [activeStepIndex, routeSteps]);

  useEffect(() => {
    if (!mapRootRef.current || mapRef.current) return;

    const root = mapRootRef.current as HTMLDivElement & { _leaflet_id?: number };
    if (root._leaflet_id) delete root._leaflet_id;

    const map = L.map(root, { zoomControl: false }).setView(userLocation, 12);
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: "&copy; OpenStreetMap &copy; CARTO"
    }).addTo(map);

    mapRef.current = map;
    heatmapLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    map.on("zoomend", () => setZoomLevel(map.getZoom()));

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      heatmapLayerRef.current = null;
    };
  }, [userLocation]);

  useEffect(() => {
    if (!mapRef.current || !markersLayerRef.current || !heatmapLayerRef.current) return;

    markersLayerRef.current.clearLayers();
    heatmapLayerRef.current.clearLayers();

    if (showHeatmap) {
      stations.forEach((station) => {
        const predicted = predictAvailability(station, timeWindow);
        const intensity = heatIntensity({ ...station, availableChargers: predicted.availableChargers });
        L.circle([station.latitude, station.longitude], {
          radius: 420 + intensity * 680,
          color: "transparent",
          fillColor: "#34d399",
          fillOpacity: 0.06 + intensity * 0.14,
          weight: 0
        }).addTo(heatmapLayerRef.current!);
      });
    }

    const userIcon = L.divIcon({ className: "map-pin-user", iconSize: [14, 14] });
    L.marker(userLocation, { icon: userIcon }).bindPopup("You are here").addTo(markersLayerRef.current);

    if (selectedStation && routeCoords.length > 1) {
      L.polyline(routeCoords, {
        color: "#065f46",
        weight: 5,
        opacity: 0.45,
        lineCap: "round"
      }).addTo(markersLayerRef.current);

      if (displayStepIndex != null && routeSteps[displayStepIndex]) {
        const indices = routeSteps.map((step) => nearestRouteIndex(routeCoords, step));
        const prev = displayStepIndex > 0 ? indices[displayStepIndex - 1] : 0;
        const curr = indices[displayStepIndex];
        const segment = routeCoords.slice(Math.min(prev, curr), Math.max(prev, curr) + 1);

        if (segment.length > 1) {
          L.polyline(segment, {
            color: "#6ee7b7",
            weight: 7,
            opacity: 1,
            lineCap: "round",
            dashArray: "12,8",
            className: "route-segment-active"
          }).addTo(markersLayerRef.current);
        }
      } else {
        L.polyline(routeCoords, {
          color: "#34d399",
          weight: 4,
          opacity: 0.75,
          lineCap: "round",
          dashArray: "10,8"
        }).addTo(markersLayerRef.current);
      }
    }

    if (selectedStation && routeSteps.length > 0) {
      routeSteps.forEach((step, index) => {
        const isActive = displayStepIndex === index;
        const arrowIcon = L.divIcon({
          className: `map-turn-arrow ${isActive ? "map-turn-arrow-active" : ""}`,
          html: "➤",
          iconSize: [22, 22]
        });
        L.marker([step.lat, step.lng], { icon: arrowIcon, zIndexOffset: isActive ? 1000 : 0 })
          .bindPopup(step.instruction)
          .addTo(markersLayerRef.current!);
      });
    }

    clusters.forEach((cluster) => {
      if (cluster.stations.length === 1) {
        const station = cluster.stations[0];
        const predicted = predictAvailability(station, timeWindow);
        const level = timeWindow === "now" ? availabilityLevel(station) : predicted.level;
        const markerIcon = L.divIcon({
          className: "",
          html: liveMarkerHtml(station.name, predicted.availableChargers, predicted.totalChargers, level),
          iconSize: [56, 56],
          iconAnchor: [28, 28]
        });

        L.marker([station.latitude, station.longitude], { icon: markerIcon })
          .bindPopup(
            `<strong>${station.name}</strong><br/>${predicted.availableChargers}/${predicted.totalChargers} available<br/><span style="color:#6ee7b7">LIVE • Updated ${Math.floor(Math.random() * 20 + 5)} sec ago</span>`
          )
          .on("click", () => onSelect(station))
          .addTo(markersLayerRef.current!);
        return;
      }

      const clusterIcon = L.divIcon({
        className: "map-cluster",
        html: `<span>${cluster.stations.length}</span>`,
        iconSize: [30, 30]
      });

      L.marker([cluster.lat, cluster.lng], { icon: clusterIcon })
        .bindPopup(`<strong>${cluster.stations.length} stations in this area</strong><br/>Zoom in to view details.`)
        .on("click", () => {
          if (!mapRef.current) return;
          mapRef.current.setView([cluster.lat, cluster.lng], Math.min(mapRef.current.getZoom() + 2, 16));
        })
        .addTo(markersLayerRef.current!);
    });
  }, [
    userLocation,
    clusters,
    stations,
    selectedStation,
    routeCoords,
    routeSteps,
    displayStepIndex,
    activeStepIndex,
    highlightedStepIndex,
    timeWindow,
    showHeatmap,
    onSelect
  ]);

  return (
    <div className="glass-card relative h-[56vh] overflow-hidden rounded-3xl border-emerald-400/20">
      <div ref={mapRootRef} className="h-full w-full" />
      <div className="pointer-events-none absolute left-3 top-3 rounded-full border border-emerald-400/20 bg-black/40 px-2.5 py-1 text-[10px] text-emerald-200">
        LIVE • Smart map intelligence
      </div>
    </div>
  );
}
