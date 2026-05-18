import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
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
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([842, 595]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  page.drawText(`ChargeReserve Analytics Report (${windowDays} days)`, {
    x: 36,
    y: 560,
    size: 20,
    font: bold,
    color: rgb(0.05, 0.45, 0.35)
  });

  const rows = [
    `Total spent: $${analytics.totalSpent}`,
    `Total charged: ${analytics.totalChargedKwh} kWh`,
    `Visited stations: ${analytics.visitedStations}`,
    `Cycle count: ${analytics.cycleCount}`
  ];
  rows.forEach((row, idx) => {
    page.drawText(row, { x: 36, y: 520 - idx * 24, size: 13, font });
  });

  page.drawText("Top Stations", { x: 36, y: 410, size: 14, font: bold });
  analytics.topStations.slice(0, 5).forEach((station, idx) => {
    page.drawText(`${idx + 1}. ${station.name} - ${station.kwh} kWh (${station.reservations} sessions)`, {
      x: 36,
      y: 388 - idx * 18,
      size: 11,
      font
    });
  });

  page.drawText("Per Vehicle", { x: 420, y: 410, size: 14, font: bold });
  analytics.vehicleSegments.slice(0, 5).forEach((vehicle, idx) => {
    page.drawText(`${vehicle.vehicle}: ${vehicle.kwh} kWh / $${vehicle.estSpend}`, {
      x: 420,
      y: 388 - idx * 18,
      size: 11,
      font
    });
  });

  page.drawText("Daily Energy (first 20 days shown)", { x: 36, y: 270, size: 12, font: bold });
  analytics.days.slice(0, 20).forEach((day, idx) => {
    const col = idx < 10 ? 36 : 290;
    const row = idx < 10 ? idx : idx - 10;
    page.drawText(`${day.date}: ${day.kwh} kWh`, {
      x: col,
      y: 248 - row * 16,
      size: 10,
      font
    });
  });

  const bytes = await pdf.save();
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="chargereserve-analytics-${windowDays}d.pdf"`
    }
  });
}
