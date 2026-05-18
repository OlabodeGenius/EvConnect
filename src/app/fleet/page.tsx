export default function FleetPage() {
  return (
    <main className="space-y-5">
      <section className="glass-card rounded-3xl p-5">
        <p className="text-sm text-emerald-300">Phase 3 · Fleet dashboard</p>
        <h2 className="text-2xl font-bold text-white">Depot readiness</h2>
        <p className="mt-1 text-xs text-emerald-100/65">Sample metrics for a mixed L2 + DC fleet. Wire to your telematics API when ready.</p>
      </section>

      <div className="grid gap-3 md:grid-cols-4">
        {[
          { label: "Vehicles online", value: "18 / 22", hint: "4 in maintenance" },
          { label: "Sessions today", value: "37", hint: "+12% vs 7d avg" },
          { label: "Energy delivered", value: "1.9 MWh", hint: "Depot + public" },
          { label: "CO₂ avoided (est.)", value: "820 kg", hint: "Grid mix model" }
        ].map((card) => (
          <div key={card.label} className="glass-card rounded-2xl p-4">
            <p className="text-xs text-emerald-300">{card.label}</p>
            <p className="mt-1 text-2xl font-bold text-white">{card.value}</p>
            <p className="text-[11px] text-emerald-100/55">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="glass-card rounded-2xl p-4">
          <p className="text-xs uppercase tracking-wide text-emerald-300">Utilization by depot</p>
          <div className="mt-4 space-y-3">
            {[
              { name: "Almaty HQ", pct: 78 },
              { name: "Astana hub", pct: 64 },
              { name: "Shymkent yard", pct: 52 }
            ].map((row) => (
              <div key={row.name}>
                <div className="flex justify-between text-sm text-emerald-100">
                  <span>{row.name}</span>
                  <span>{row.pct}%</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-400" style={{ width: `${row.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <p className="text-xs uppercase tracking-wide text-emerald-300">Upcoming fleet reservations</p>
          <ul className="mt-3 space-y-2 text-sm text-emerald-100/80">
            <li className="rounded-xl border border-emerald-500/10 bg-black/20 px-3 py-2">Van #12 · DC fast · Tomorrow 06:30</li>
            <li className="rounded-xl border border-emerald-500/10 bg-black/20 px-3 py-2">Sedan fleet · L2 overnight · Tonight 22:00</li>
            <li className="rounded-xl border border-emerald-500/10 bg-black/20 px-3 py-2">Bus #03 · Ultra-fast · Fri 14:15</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
