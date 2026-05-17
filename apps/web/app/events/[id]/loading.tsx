export default function EventDetailLoading() {
  return (
    <main className="max-w-4xl mx-auto px-6 py-12">
      <div className="h-4 w-24 bg-slate-700/30 rounded animate-pulse mb-6" />

      <div className="grid lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 space-y-6">
          <div className="space-y-2">
            <div className="h-8 w-3/4 bg-slate-700/50 rounded animate-pulse" />
            <div className="h-4 w-1/2 bg-slate-700/30 rounded animate-pulse" />
          </div>
          <div className="h-20 bg-slate-700/20 rounded animate-pulse" />
          <div className="grid grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-4 space-y-2"
              >
                <div className="h-3 w-16 bg-slate-700/30 rounded animate-pulse" />
                <div className="h-7 w-20 bg-slate-700/50 rounded animate-pulse" />
              </div>
            ))}
          </div>
          <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-6 space-y-4">
            <div className="h-5 w-32 bg-slate-700/50 rounded animate-pulse" />
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-4 w-full bg-slate-700/30 rounded animate-pulse" />
                <div className="h-2 w-full bg-slate-700/50 rounded-full animate-pulse" />
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-2">
          <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-6 space-y-4">
            <div className="h-5 w-24 bg-slate-700/50 rounded animate-pulse" />
            <div className="h-10 w-full bg-slate-700/30 rounded animate-pulse" />
            <div className="h-10 w-full bg-slate-700/30 rounded animate-pulse" />
            <div className="h-16 w-full bg-slate-700/20 rounded animate-pulse" />
            <div className="h-12 w-full bg-slate-700/50 rounded-lg animate-pulse" />
          </div>
        </div>
      </div>
    </main>
  );
}
