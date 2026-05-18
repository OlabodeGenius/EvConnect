"use client";

import { useEffect, useState } from "react";
import { differenceInMinutes, format } from "date-fns";
import { Bell } from "lucide-react";

type Reservation = {
  id: string;
  startTime: string;
  endTime: string;
  charger: { name: string; station: { name: string } };
};

export function ReservationReminders() {
  const [items, setItems] = useState<Reservation[]>([]);
  const [notified, setNotified] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/reservations");
      if (!res.ok) return;
      const data = (await res.json()) as Reservation[];
      setItems(Array.isArray(data) ? data : []);
    };
    void load();
    const id = setInterval(load, 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;

    const tick = () => {
      const now = new Date();
      for (const r of items) {
        const start = new Date(r.startTime);
        const mins = differenceInMinutes(start, now);
        if (mins > 0 && mins <= 30 && !notified.has(r.id)) {
          const msg = `Charging in ${mins} min — ${r.charger.station.name} (${r.charger.name})`;
          setToast(msg);
          setNotified((prev) => new Set(prev).add(r.id));
          if (Notification.permission === "granted") {
            new Notification("ChargeReserve", { body: msg });
          }
        }
      }
    };

    const interval = setInterval(tick, 30_000);
    tick();
    return () => clearInterval(interval);
  }, [items, notified]);

  const enablePush = async () => {
    if (!("Notification" in window)) return;
    await Notification.requestPermission();
  };

  if (items.length === 0 && !toast) return null;

  return (
    <div className="glass-card rounded-2xl p-3 text-sm text-emerald-100/85">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-xs uppercase tracking-wide text-emerald-300">
          <Bell size={14} />
          Upcoming reminders
        </span>
        <button type="button" onClick={enablePush} className="text-[11px] text-emerald-400 underline-offset-2 hover:underline">
          Enable browser alerts
        </button>
      </div>
      {toast ? <p className="mt-2 rounded-lg border border-emerald-400/25 bg-emerald-950/40 px-2 py-1 text-xs text-emerald-200">{toast}</p> : null}
      <ul className="mt-2 space-y-1 text-xs text-emerald-100/70">
        {items.slice(0, 3).map((r) => (
          <li key={r.id}>
            {format(new Date(r.startTime), "PPp")} — {r.charger.station.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
