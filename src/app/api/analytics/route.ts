import { NextRequest, NextResponse } from "next/server";
import { startOfDay, subDays } from "date-fns";
import { getAnalytics } from "@/lib/analytics";
import { hasDatabaseConfig } from "@/lib/runtime-config";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const requestedDays = Number(searchParams.get("days") ?? 30);
  const windowDays = [7, 30, 90].includes(requestedDays) ? requestedDays : 30;
  if (!hasDatabaseConfig()) {
    return NextResponse.json({
      timeframeDays: windowDays,
      totalSpent: 0,
      totalChargedKwh: 0,
      visitedStations: 0,
      cycleCount: 0,
      days: Array.from({ length: windowDays }).map((_, index) => ({
        date: startOfDay(subDays(new Date(), windowDays - 1 - index)).toISOString().slice(0, 10),
        kwh: 0
      })),
      topStations: [],
      operators: [],
      vehicleSegments: []
    });
  }

  return NextResponse.json(await getAnalytics(windowDays));
}
