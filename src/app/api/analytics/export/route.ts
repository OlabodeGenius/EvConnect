import { NextRequest, NextResponse } from "next/server";
import { getAnalytics } from "@/lib/analytics";
import { hasDatabaseConfig } from "@/lib/runtime-config";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const requestedDays = Number(searchParams.get("days") ?? 30);
  const windowDays = [7, 30, 90].includes(requestedDays) ? requestedDays : 30;

  if (!hasDatabaseConfig()) {
    return NextResponse.json({ error: "Database not configured." }, { status: 400 });
  }

  const analytics = await getAnalytics(windowDays);
  const header = "date,kwh,total_spent,total_charged_kwh,visited_stations,cycle_count\n";
  const rows = analytics.days
    .map(
      (day) =>
        `${day.date},${day.kwh},${analytics.totalSpent},${analytics.totalChargedKwh},${analytics.visitedStations},${analytics.cycleCount}`
    )
    .join("\n");

  return new NextResponse(`${header}${rows}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="chargereserve-analytics-${windowDays}d.csv"`
    }
  });
}
