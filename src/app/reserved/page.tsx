import { format } from "date-fns";
import QRCode from "qrcode";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { hasDatabaseConfig } from "@/lib/runtime-config";
import { computeReservationConfidence } from "@/lib/reservation-confidence";
import { ConfidenceRing } from "@/components/reservations/confidence-ring";
import { PredictiveScheduleHeatmap } from "@/components/reservations/predictive-schedule-heatmap";

export default async function ReservedPage() {
  const user = hasDatabaseConfig() ? await prisma.user.findFirst({ where: { email: "demo@chargereserve.app" } }) : null;
  const reservations = user
    ? await prisma.reservation.findMany({
        where: { userId: user.id, status: "UPCOMING" },
        include: { charger: { include: { station: true } } },
        orderBy: { startTime: "asc" },
        take: 2
      })
    : [];

  const primary = reservations[0];
  const hour = primary ? primary.startTime.getHours() : 18;
  const confidence = computeReservationConfidence({
    uptimeScore: 94,
    trafficScore: hour >= 17 && hour <= 20 ? 78 : 90,
    etaAccuracyScore: 91,
    overlapRiskScore: 96,
    congestionScore: hour >= 17 && hour <= 20 ? 82 : 92
  });

  const qrValue = primary ? `CR-${primary.id}` : "CR-DEMO-RESERVATION";
  const qrDataUrl = await QRCode.toDataURL(qrValue, {
    width: 180,
    margin: 1,
    color: { dark: "#04110d", light: "#e8fff4" }
  });

  return (
    <main className="space-y-5">
      <section className="glass-card rounded-3xl p-5">
        <p className="text-sm text-emerald-300">New Reservation</p>
        <h2 className="text-2xl font-bold text-white">Step 2 of 3: Schedule Selection</h2>
        <p className="mt-1 text-xs text-emerald-100/65">Secure reservation with predictive confidence scoring</p>
      </section>

      <ConfidenceRing score={confidence.score} label={confidence.label} />

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <section className="glass-card space-y-3 rounded-3xl p-4">
          <p className="text-xs uppercase tracking-wide text-emerald-300">Station Details</p>
          {reservations.length === 0 ? (
            <p className="text-sm text-emerald-100/70">No upcoming reservation yet. Reserve from Explore tab.</p>
          ) : (
            reservations.map((reservation) => (
              <div key={reservation.id} className="rounded-2xl border border-emerald-500/15 bg-black/20 p-3">
                <p className="font-semibold text-emerald-100">{reservation.charger.station.name}</p>
                <p className="text-sm text-emerald-100/70">{reservation.charger.name}</p>
                <p className="text-xs text-emerald-200/80">
                  {format(reservation.startTime, "PPpp")} - {format(reservation.endTime, "pp")}
                </p>
              </div>
            ))
          )}
          <div className="rounded-2xl border border-emerald-500/15 bg-black/20 p-3">
            <p className="text-sm text-emerald-100">Estimated Cost</p>
            <p className="text-2xl font-bold text-emerald-300">$14.50</p>
            <p className="text-xs text-emerald-100/65">Pricing based on peak-hour tariff and selected charger speed.</p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl border border-emerald-500/15 bg-black/20 p-2">
              <p className="text-emerald-200/70">Uptime factor</p>
              <p className="font-semibold text-white">{confidence.factors.uptime}%</p>
            </div>
            <div className="rounded-xl border border-emerald-500/15 bg-black/20 p-2">
              <p className="text-emerald-200/70">Overlap risk</p>
              <p className="font-semibold text-white">{confidence.factors.overlap}% safe</p>
            </div>
          </div>
        </section>

        <PredictiveScheduleHeatmap />
      </div>

      <section className="glass-card rounded-3xl p-4">
        <div className="grid gap-3 md:grid-cols-[120px_1fr_1fr]">
          <div className="neon-ring flex h-[120px] items-center justify-center rounded-2xl bg-white p-2 text-xs text-slate-900">
            <Image src={qrDataUrl} alt="Reservation QR code" width={120} height={120} className="h-full w-full rounded-lg object-cover" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-emerald-300">Vehicle</p>
            <p className="font-semibold text-emerald-100">Tesla Model 3 (Gray)</p>
            <p className="text-sm text-emerald-100/70">Connector: CCS Combo 1</p>
            <p className="mt-2 text-xs text-emerald-300">Trust indicator: Secure reservation • Anti double-booking enabled</p>
          </div>
          <div className="flex items-end">
            <button className="w-full rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-4 py-3 font-semibold text-slate-900 shadow-[0_0_24px_rgba(52,211,153,0.25)]">
              Confirm & Pay
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
