export default function EventsLoading() {
  return (
    <main className="max-w-7xl mx-auto px-6 py-12">
      <div className="mb-8">
        <div className="h-8 w-48 bg-slate-700/50 rounded animate-pulse" />
        <div className="h-5 w-72 bg-slate-700/30 rounded animate-pulse mt-2" />
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-6 space-y-4"
          >
            <div className="flex justify-between">
              <div className="space-y-2 flex-1">
                <div className="h-5 w-3/4 bg-slate-700/50 rounded animate-pulse" />
                <div className="h-4 w-1/2 bg-slate-700/30 rounded animate-pulse" />
              </div>
              <div className="h-6 w-16 bg-slate-700/50 rounded animate-pulse" />
            </div>
            <div className="h-4 w-2/3 bg-slate-700/30 rounded animate-pulse" />
            <div className="h-2 w-full bg-slate-700/50 rounded-full animate-pulse" />
          </div>
        ))}
      </div>
    </main>
  );
}
