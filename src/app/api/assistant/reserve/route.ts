import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { parseAssistantMessage } from "@/lib/assistant-intent";
import { formatAssistantSummary, pickChargerForSlot } from "@/lib/assistant-reserve";
import { prisma } from "@/lib/prisma";
import { hasDatabaseConfig } from "@/lib/runtime-config";

const DEMO_USER_ID = "demo-user";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const message = typeof body.message === "string" ? body.message : "";
  const lat = Number(body.lat ?? 43.238949);
  const lng = Number(body.lng ?? 76.889709);

  const intent = message ? parseAssistantMessage(message) : null;

  let startTime: Date;
  let durationMinutes: number;
  let preferUsual = false;
  let whenLabel = "";

  if (intent?.kind === "reserve") {
    startTime = intent.startTime;
    durationMinutes = intent.durationMinutes;
    preferUsual = intent.preferUsual;
    whenLabel = intent.when;
  } else if (body.startTime) {
    startTime = new Date(body.startTime);
    durationMinutes = Number(body.durationMinutes ?? 60);
    preferUsual = Boolean(body.preferUsual);
    whenLabel = startTime.toLocaleString();
  } else {
    return NextResponse.json(
      {
        error: "Could not understand request.",
        suggestion: 'Say something like: “Reserve my usual charger tomorrow at 6pm”.',
        intent: intent ?? { kind: "unknown" }
      },
      { status: 400 }
    );
  }

  if (Number.isNaN(startTime.getTime())) {
    return NextResponse.json({ error: "Invalid start time." }, { status: 400 });
  }

  const endTime = new Date(startTime.getTime() + durationMinutes * 60_000);
  const pick = await pickChargerForSlot({ lat, lng, startTime, endTime, preferUsual });

  if (!pick) {
    return NextResponse.json(
      { error: "No available charger found for that time. Try another slot or location." },
      { status: 409 }
    );
  }

  if (!hasDatabaseConfig()) {
    const reservationId = `CR-DEMO-${Date.now()}`;
    const qrCodeDataUrl = await QRCode.toDataURL(reservationId);
    return NextResponse.json({
      ok: true,
      mode: "demo",
      reservationId,
      qrCodeDataUrl,
      when: whenLabel,
      durationMinutes,
      message: "Reservation created in demo mode. Set DATABASE_URL to persist.",
      ...formatAssistantSummary(pick, startTime, endTime),
      chargerId: pick.chargerId
    });
  }

  const overlap = await prisma.reservation.findFirst({
    where: {
      chargerId: pick.chargerId,
      status: "UPCOMING",
      startTime: { lt: endTime },
      endTime: { gt: startTime }
    }
  });

  if (overlap) {
    return NextResponse.json({ error: "Selected charger was just booked. Try again." }, { status: 409 });
  }

  const user = await prisma.user.findFirst({
    where: { OR: [{ id: DEMO_USER_ID }, { email: "demo@chargereserve.app" }] }
  });
  if (!user) {
    return NextResponse.json({ error: "Demo user not found. Run prisma db seed." }, { status: 400 });
  }

  const reservation = await prisma.reservation.create({
    data: {
      userId: user.id,
      chargerId: pick.chargerId,
      startTime,
      endTime,
      status: "UPCOMING"
    }
  });

  const qrCodeDataUrl = await QRCode.toDataURL(`CR-${reservation.id}`);
  await prisma.reservation.update({
    where: { id: reservation.id },
    data: { qrCodeDataUrl }
  });

  return NextResponse.json({
    ok: true,
    mode: "database",
    reservationId: `CR-${reservation.id}`,
    qrCodeDataUrl,
    when: whenLabel,
    durationMinutes,
    message: "Reservation confirmed.",
    ...formatAssistantSummary(pick, startTime, endTime),
    chargerId: pick.chargerId
  });
}
