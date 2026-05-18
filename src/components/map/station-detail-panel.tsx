"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { StationResponse } from "@/types/domain";
import { ReservationForm } from "@/components/reservations/reservation-form";

type Props = {
  station?: StationResponse;
};

export function StationDetailPanel({ station }: Props) {
  const [photoIndex, setPhotoIndex] = useState(0);

  useEffect(() => {
    setPhotoIndex(0);
  }, [station?.id]);

  if (!station) {
    return (
      <div className="glass-card rounded-3xl border-dashed p-5 text-sm text-emerald-100/80">
        Select a station marker to view details and reserve.
      </div>
    );
  }

  return (
    <div className="glass-card space-y-4 rounded-3xl p-4">
      <div className="relative h-44 overflow-hidden rounded-2xl border border-emerald-500/15 bg-black/20">
        {station.photos.length > 0 ? (
          <Image
            src={station.photos[photoIndex % station.photos.length]}
            alt={`${station.name} photo`}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-emerald-100/70">No station photos yet</div>
        )}
        {station.photos.length > 1 ? (
          <>
            <button
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full border border-emerald-400/20 bg-black/40 p-1 text-emerald-100"
              onClick={() => setPhotoIndex((prev) => (prev - 1 + station.photos.length) % station.photos.length)}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-emerald-400/20 bg-black/40 p-1 text-emerald-100"
              onClick={() => setPhotoIndex((prev) => (prev + 1) % station.photos.length)}
            >
              <ChevronRight size={16} />
            </button>
          </>
        ) : null}
      </div>
      <div>
        <h3 className="text-lg font-semibold text-white">{station.name}</h3>
        <p className="text-sm text-emerald-100/70">{station.address}</p>
        <p className="text-sm text-emerald-200/80">
          {station.distanceKm.toFixed(1)} km away • ~{station.etaMinutes} mins
        </p>
      </div>
      <div className="text-sm text-emerald-100/80">
        <p className="font-medium text-emerald-300">Amenities</p>
        <p>{station.amenities.join(" • ")}</p>
      </div>
      <div className="space-y-3">
        {station.chargers.map((charger) => (
          <div key={charger.id} className="rounded-2xl border border-emerald-500/15 bg-black/20 p-3">
            <p className="font-medium text-emerald-100">{charger.name}</p>
            <p className="text-xs text-emerald-100/60">
              {charger.connectorType} • {charger.speed} • {charger.powerKw}kW • {charger.voltage}V/{charger.currentAmp}A
            </p>
            <p className="mb-2 text-xs text-emerald-300">Status: {charger.status}</p>
            <ReservationForm chargerId={charger.id} />
          </div>
        ))}
      </div>
    </div>
  );
}
