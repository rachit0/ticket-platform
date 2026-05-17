import Link from "next/link";

export function Navbar() {
  return (
    <header className="border-b border-slate-700/50 backdrop-blur-sm bg-slate-900/80 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link
          href="/"
          className="text-xl font-semibold tracking-tight text-slate-100 hover:text-white transition-colors"
        >
          TicketFlow
        </Link>
        <nav className="flex items-center gap-6">
          <Link
            href="/events"
            className="text-sm text-slate-400 hover:text-slate-100 transition-colors"
          >
            Events
          </Link>
          <Link
            href="/my-bookings"
            className="text-sm text-slate-400 hover:text-slate-100 transition-colors"
          >
            My Bookings
          </Link>
        </nav>
      </div>
    </header>
  );
}
