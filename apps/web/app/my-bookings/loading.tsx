export default function MyBookingsLoading() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-12">
      <div className="h-8 w-36 bg-slate-700/50 rounded animate-pulse mb-2" />
      <div className="h-4 w-64 bg-slate-700/30 rounded animate-pulse mb-8" />
      <div className="flex gap-3 mb-8">
        <div className="flex-1 h-11 bg-slate-700/30 rounded-lg animate-pulse" />
        <div className="w-24 h-11 bg-slate-700/50 rounded-lg animate-pulse" />
      </div>
    </main>
  );
}
