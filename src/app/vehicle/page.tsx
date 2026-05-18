import { ChargingRing } from "@/components/vehicle/charging-ring";
import { ChargingInsightsPanel } from "@/components/vehicle/charging-insights-panel";

export default function VehiclePage() {
  return (
    <main className="space-y-5">
      <section className="glass-card rounded-3xl p-5">
        <p className="text-sm text-emerald-300">Charging Session</p>
        <h2 className="text-2xl font-bold text-white">Mega Plaza Almaty - Stall #4</h2>
        <p className="mt-1 text-xs text-emerald-100/65">Live session monitoring with efficiency insights</p>
      </section>

      <ChargingRing soc={65} timeRemaining="00:22:45" />

      <div className="grid gap-3 md:grid-cols-2">
        <div className="glass-card rounded-2xl p-4">
          <p className="text-xs text-emerald-300">Energy Delivered</p>
          <p className="text-2xl font-bold text-white">42.5 kWh</p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-xs text-emerald-300">Current Power</p>
          <p className="text-2xl font-bold text-white">48 kW</p>
        </div>
      </div>

      <ChargingInsightsPanel />

      <div className="glass-card rounded-2xl p-4">
        <p className="text-xs text-emerald-300">Estimated Cost</p>
        <p className="text-2xl font-bold text-white">$18.50</p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <button className="rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-4 py-3 font-semibold text-slate-900">Extend Session</button>
        <button className="rounded-xl border border-slate-600 px-4 py-3 text-slate-200">Stop Charging</button>
      </div>
    </main>
  );
}
