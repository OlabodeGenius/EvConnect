import { ChargingIntelligence } from "@/components/profile/charging-intelligence";
import { ProfileAuthButtons } from "@/components/profile/profile-auth-buttons";

export default function ProfilePage() {
  return (
    <main className="space-y-5">
      <section className="glass-card rounded-3xl p-5">
        <div className="flex items-center gap-3">
          <div className="h-14 w-14 rounded-full bg-emerald-600/50" />
          <div>
            <h2 className="text-3xl font-bold text-white">Alex Rivera</h2>
            <p className="text-sm text-emerald-300">Premium Member</p>
          </div>
        </div>
      </section>

      <ChargingIntelligence />

      <section className="glass-card rounded-3xl p-4">
        <p className="mb-3 text-xs uppercase tracking-wide text-emerald-300">Managed Vehicles</p>
        <div className="space-y-3">
          <div className="rounded-2xl border border-emerald-500/15 bg-black/20 p-3">
            <p className="font-semibold text-emerald-100">Model 3 Performance</p>
            <p className="text-sm text-emerald-100/65">82 kWh Battery</p>
            <div className="mt-3 h-2 rounded-full bg-slate-800">
              <div className="h-full w-[64%] rounded-full bg-emerald-400" />
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <div className="glass-card rounded-2xl p-4">
          <p className="text-xs text-emerald-300">Upcoming</p>
          <p className="mt-1 font-semibold text-emerald-100">Supercharge - Downtown</p>
          <p className="text-sm text-emerald-100/65">Stall #4 - 14:30 Today</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button className="rounded-xl border border-red-500/40 py-2 text-sm text-red-300">Cancel</button>
            <button className="rounded-xl bg-emerald-400 py-2 text-sm font-semibold text-slate-900">Go Now</button>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <p className="text-xs text-emerald-300">Past</p>
          <p className="mt-1 font-semibold text-emerald-100">Westside Hub</p>
          <p className="text-sm text-emerald-100/65">Stall #2 - Yesterday 09:00</p>
          <button className="mt-3 w-full rounded-xl border border-emerald-500/20 py-2 text-sm text-emerald-200">Reschedule</button>
        </div>
      </section>

      <ProfileAuthButtons />
    </main>
  );
}
