"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import type { StationResponse } from "@/types/domain";

type ChargerRow = {
  id: string;
  status: string;
};

function patchStations(stations: StationResponse[], row: ChargerRow): StationResponse[] {
  return stations.map((station) => {
    const chargers = station.chargers.map((c) => (c.id === row.id ? { ...c, status: row.status } : c));
    const availableChargers = chargers.filter((c) => c.status === "AVAILABLE").length;
    if (chargers === station.chargers) return station;
    return { ...station, chargers, availableChargers, totalChargers: chargers.length };
  });
}

export function useChargerRealtime(enabled: boolean) {
  const queryClient = useQueryClient();
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setConnected(false);
      return;
    }

    const client = createSupabaseBrowserClient();
    if (!client) return;

    const channel = client
      .channel("charger-status")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "Charger" },
        (payload: { new: Record<string, unknown> }) => {
          const row = payload.new as ChargerRow;
          if (!row?.id || !row?.status) return;

          queryClient.setQueriesData<StationResponse[]>({ queryKey: ["stations"] }, (old) =>
            old ? patchStations(old, row) : old
          );
        }
      )
      .subscribe((status: string) => setConnected(status === "SUBSCRIBED"));

    return () => {
      setConnected(false);
      void client.removeChannel(channel);
    };
  }, [enabled, queryClient]);

  return { connected };
}
