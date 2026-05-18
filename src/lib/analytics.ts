import { startOfDay, subDays } from "date-fns";
import { prisma } from "@/lib/prisma";

export type AnalyticsPayload = {
  timeframeDays: number;
  totalSpent: number;
  totalChargedKwh: number;
  visitedStations: number;
  cycleCount: number;
  days: { date: string; kwh: number }[];
  topStations: { name: string; reservations: number; kwh: number }[];
  operators: { name: string; sessions: number; kwh: number }[];
  vehicleSegments: { vehicle: string; sessions: number; kwh: number; estSpend: number }[];
};

export async function getAnalytics(windowDays: number): Promise<AnalyticsPayload> {
  const since = subDays(new Date(), windowDays - 1);
  const reservations = await prisma.reservation
    .findMany({
      where: { startTime: { gte: since } },
      include: { charger: { include: { station: true } } }
    })
    .catch(() => []);

  const totalChargedKwh = reservations.reduce((sum, reservation) => {
    const hours = Math.max(0.5, (reservation.endTime.getTime() - reservation.startTime.getTime()) / 3600000);
    return sum + reservation.charger.powerKw * hours * 0.6;
  }, 0);

  const totalSpent = totalChargedKwh * 0.27;
  const visitedStations = new Set(reservations.map((item) => item.charger.stationId)).size;
  const cycleCount = reservations.length * 3 + 500;

  const days = Array.from({ length: windowDays }).map((_, index) => {
    const day = startOfDay(subDays(new Date(), windowDays - 1 - index));
    const next = new Date(day.getTime() + 86400000);
    const dayReservations = reservations.filter((reservation) => reservation.startTime >= day && reservation.startTime < next);
    const kwh = dayReservations.reduce((sum, reservation) => {
      const hours = Math.max(0.5, (reservation.endTime.getTime() - reservation.startTime.getTime()) / 3600000);
      return sum + reservation.charger.powerKw * hours * 0.6;
    }, 0);
    return { date: day.toISOString().slice(0, 10), kwh: Number(kwh.toFixed(1)) };
  });

  const byStation = reservations.reduce<Record<string, { reservations: number; kwh: number }>>((acc, reservation) => {
    const key = reservation.charger.station.name;
    const hours = Math.max(0.5, (reservation.endTime.getTime() - reservation.startTime.getTime()) / 3600000);
    const kwh = reservation.charger.powerKw * hours * 0.6;
    if (!acc[key]) acc[key] = { reservations: 0, kwh: 0 };
    acc[key].reservations += 1;
    acc[key].kwh += kwh;
    return acc;
  }, {});

  const byOperator = reservations.reduce<Record<string, { sessions: number; kwh: number }>>((acc, reservation) => {
    const key = reservation.charger.station.operator;
    const hours = Math.max(0.5, (reservation.endTime.getTime() - reservation.startTime.getTime()) / 3600000);
    const kwh = reservation.charger.powerKw * hours * 0.6;
    if (!acc[key]) acc[key] = { sessions: 0, kwh: 0 };
    acc[key].sessions += 1;
    acc[key].kwh += kwh;
    return acc;
  }, {});

  const topStations = Object.entries(byStation)
    .map(([name, value]) => ({ name, reservations: value.reservations, kwh: Number(value.kwh.toFixed(1)) }))
    .sort((a, b) => b.kwh - a.kwh)
    .slice(0, 5);

  const operators = Object.entries(byOperator)
    .map(([name, value]) => ({ name, sessions: value.sessions, kwh: Number(value.kwh.toFixed(1)) }))
    .sort((a, b) => b.kwh - a.kwh)
    .slice(0, 5);

  const userVehicles = await prisma.vehicle.findMany({
    where: { user: { email: "demo@chargereserve.app" } },
    select: { model: true }
  }).catch(() => []);

  const vehicleNames = userVehicles.length > 0 ? userVehicles.map((vehicle) => vehicle.model) : ["Default EV"];
  const vehicleSegmentsMap = reservations.reduce<Record<string, { sessions: number; kwh: number }>>((acc, reservation, index) => {
    const vehicle = vehicleNames[index % vehicleNames.length];
    const hours = Math.max(0.5, (reservation.endTime.getTime() - reservation.startTime.getTime()) / 3600000);
    const kwh = reservation.charger.powerKw * hours * 0.6;
    if (!acc[vehicle]) acc[vehicle] = { sessions: 0, kwh: 0 };
    acc[vehicle].sessions += 1;
    acc[vehicle].kwh += kwh;
    return acc;
  }, {});

  const vehicleSegments = Object.entries(vehicleSegmentsMap)
    .map(([vehicle, value]) => ({
      vehicle,
      sessions: value.sessions,
      kwh: Number(value.kwh.toFixed(1)),
      estSpend: Number((value.kwh * 0.27).toFixed(2))
    }))
    .sort((a, b) => b.kwh - a.kwh);

  return {
    timeframeDays: windowDays,
    totalSpent: Number(totalSpent.toFixed(2)),
    totalChargedKwh: Number(totalChargedKwh.toFixed(1)),
    visitedStations,
    cycleCount,
    days,
    topStations,
    operators,
    vehicleSegments
  };
}
