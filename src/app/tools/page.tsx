import Link from "next/link";
import { Map, ShipWheel, Sparkles } from "lucide-react";
import { auth } from "@/auth";

export default async function ToolsPage() {
  const session = await auth();

  return (
    <main className="space-y-5">
      <section className="glass-card rounded-3xl p-5">
        <p className="text-sm text-emerald-300">Phase 3</p>
        <h2 className="text-2xl font-bold text-white">Tools hub</h2>
        <p className="mt-1 text-xs text-emerald-100/65">
          Signed in: {session?.user?.email ?? "guest"} — fleet and planner are available without auth; production can gate APIs.
        </p>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <Link href="/planner" className="glass-card group rounded-2xl p-5 transition hover:border-emerald-400/30">
          <Map className="mb-3 text-emerald-400" size={28} />
          <h3 className="font-semibold text-white">Route planner</h3>
          <p className="mt-1 text-xs text-emerald-100/65">Almaty → Astana OSRM corridor.</p>
        </Link>
        <Link href="/fleet" className="glass-card group rounded-2xl p-5 transition hover:border-emerald-400/30">
          <ShipWheel className="mb-3 text-emerald-400" size={28} />
          <h3 className="font-semibold text-white">Fleet dashboard</h3>
          <p className="mt-1 text-xs text-emerald-100/65">Utilization and depot readiness sample view.</p>
        </Link>
        <Link href="/assistant" className="glass-card group rounded-2xl p-5 transition hover:border-emerald-400/30">
          <Sparkles className="mb-3 text-emerald-400" size={28} />
          <h3 className="font-semibold text-white">AI assistant</h3>
          <p className="mt-1 text-xs text-emerald-100/65">Demo intent parser for reservations and routes.</p>
        </Link>
      </div>
    </main>
  );
}
