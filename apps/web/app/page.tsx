import Link from "next/link";

export default function Home() {
  return (
    <main className="max-w-5xl mx-auto px-6 py-16">
      <div className="space-y-12">
        <div className="space-y-4">
          <h1 className="text-5xl font-light text-slate-100 tracking-tight">
            Dynamic Event Pricing
          </h1>
          <p className="text-lg text-slate-400 leading-relaxed max-w-2xl">
            A platform for managing events with intelligent pricing algorithms.
            Prices adjust in real-time based on demand, time to event, and
            inventory levels.
          </p>
          <div className="flex gap-4 pt-4">
            <Link
              href="/events"
              className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg transition-colors"
            >
              Browse Events
            </Link>
            <Link
              href="/my-bookings"
              className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-slate-200 font-medium rounded-lg transition-colors"
            >
              My Bookings
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-6">
            <div className="text-2xl mb-3">Clock</div>
            <h3 className="text-lg font-medium text-slate-200 mb-2">
              Time-Based Pricing
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Prices increase as the event date approaches. Book early for the
              best deals.
            </p>
          </div>

          <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-6">
            <div className="text-2xl mb-3">Trend</div>
            <h3 className="text-lg font-medium text-slate-200 mb-2">
              Demand-Based Pricing
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Popular events see price surges based on recent booking velocity
              in the last hour.
            </p>
          </div>

          <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-6">
            <div className="text-2xl mb-3">Tickets</div>
            <h3 className="text-lg font-medium text-slate-200 mb-2">
              Inventory-Based Pricing
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              As tickets sell out, scarcity drives prices up. Fewer tickets
              remaining means higher prices.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
