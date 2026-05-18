import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { hasDatabaseConfig } from "@/lib/runtime-config";

const DEMO_USER_ID = "demo-user";

export async function GET() {
  if (!hasDatabaseConfig()) {
    const start = new Date(Date.now() + 25 * 60_000);
    const end = new Date(start.getTime() + 60 * 60_000);
    return NextResponse.json([
      {
        id: "demo-reminder-1",
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        charger: { name: "Stall #4", station: { name: "Mega Plaza Almaty" } }
      }
    ]);
  }

  const user = await prisma.user.findFirst({ where: { OR: [{ id: DEMO_USER_ID }, { email: "demo@chargereserve.app" }] } });
  if (!user) return NextResponse.json([]);

  const reservations = await prisma.reservation.findMany({
    where: { userId: user.id, status: "UPCOMING", startTime: { gte: new Date() } },
    include: { charger: { include: { station: true } } },
    orderBy: { startTime: "asc" },
    take: 10
  });

  return NextResponse.json(
    reservations.map((r) => ({
      id: r.id,
      startTime: r.startTime.toISOString(),
      endTime: r.endTime.toISOString(),
      charger: { name: r.charger.name, station: { name: r.charger.station.name } }
    }))
  );
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const startTime = new Date(body.startTime);
  const endTime = new Date(startTime.getTime() + Number(body.durationMinutes) * 60000);
  const chargerId = String(body.chargerId);

  if (Number.isNaN(startTime.getTime())) {
    return NextResponse.json({ error: "Invalid start time" }, { status: 400 });
  }

  if (!hasDatabaseConfig()) {
    const reservationId = `CR-DEMO-${Date.now()}`;
    const qrCodeDataUrl = await QRCode.toDataURL(reservationId);
    return NextResponse.json({
      reservationId,
      qrCodeDataUrl,
      startTime,
      endTime,
      message: "Running in demo mode. Configure DATABASE_URL to persist reservations."
    });
  }

  const overlap = await prisma.reservation.findFirst({
    where: {
      chargerId,
      status: "UPCOMING",
      startTime: { lt: endTime },
      endTime: { gt: startTime }
    }
  });

  if (overlap) {
    return NextResponse.json({ error: "This slot has already been reserved." }, { status: 409 });
  }

  const user = await prisma.user.findFirst({ where: { OR: [{ id: DEMO_USER_ID }, { email: "demo@chargereserve.app" }] } });
  if (!user) return NextResponse.json({ error: "Seed demo user not found." }, { status: 400 });

  const reservation = await prisma.reservation.create({
    data: {
      userId: user.id,
      chargerId,
      startTime,
      endTime,
      status: "UPCOMING"
    }
  });

  const qrCodeDataUrl = await QRCode.toDataURL(`CR-${reservation.id}`);
  await prisma.reservation.update({ where: { id: reservation.id }, data: { qrCodeDataUrl } });

  return NextResponse.json({
    reservationId: `CR-${reservation.id}`,
    qrCodeDataUrl,
    startTime,
    endTime
  });
}
