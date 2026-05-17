"use client";

import { useState } from "react";

interface Booking {
  id: number;
  eventId: number;
  userEmail: string;
  quantity: number;
  pricePaid: string;
  totalAmount: string;
  createdAt: string;
}

interface EventInfo {
  id: number;
  name: string;
  currentPrice: number;
  venue: string;
  date: string;
}

export default function MyBookingsPage() {
  const [email, setEmail] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [events, setEvents] = useState<Record<number, EventInfo>>({});
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
      const res = await fetch(
        `${apiUrl}/bookings?email=${encodeURIComponent(email)}`
      );
      if (!res.ok) throw new Error("Failed to fetch bookings");
      const data: Booking[] = await res.json();
      setBookings(data);
      setSearched(true);

      // Fetch event details for each unique eventId
      const uniqueEventIds = [...new Set(data.map((b) => b.eventId))];
      const eventMap: Record<number, EventInfo> = {};
      await Promise.all(
        uniqueEventIds.map(async (eventId) => {
          try {
            const eventRes = await fetch(`${apiUrl}/events/${eventId}`);
            if (eventRes.ok) {
              eventMap[eventId] = await eventRes.json();
            }
          } catch {
            // Skip failed event fetches
          }
        })
      );
      setEvents(eventMap);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-light text-slate-100 tracking-tight mb-2">
        My Bookings
      </h1>
      <p className="text-slate-400 mb-8">
        Enter your email to view your booking history.
      </p>

      <form onSubmit={handleSearch} className="flex gap-3 mb-8">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="flex-1 px-4 py-2.5 bg-slate-800 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white font-medium rounded-lg transition-colors"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 mb-6">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {searched && bookings.length === 0 && (
        <div className="text-center py-12">
          <p className="text-slate-400">
            No bookings found for {email}
          </p>
        </div>
      )}

      {bookings.length > 0 && (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const event = events[booking.eventId];
            const pricePaid = parseFloat(booking.pricePaid);
            const currentPrice = event?.currentPrice ?? pricePaid;
            const diff = currentPrice - pricePaid;

            return (
              <div
                key={booking.id}
                className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-5"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-medium text-slate-100">
                      {event?.name ?? `Event #${booking.eventId}`}
                    </h3>
                    {event && (
                      <p className="text-sm text-slate-400">{event.venue}</p>
                    )}
                  </div>
                  <span className="text-xs text-slate-500">
                    #{booking.id}
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-slate-500">Tickets</p>
                    <p className="text-slate-200">{booking.quantity}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Price Paid</p>
                    <p className="text-slate-200">
                      ${pricePaid.toFixed(2)}/each
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Total</p>
                    <p className="text-slate-200 font-medium">
                      ${parseFloat(booking.totalAmount).toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">vs Current</p>
                    <p
                      className={`font-medium ${
                        diff > 0
                          ? "text-emerald-400"
                          : diff < 0
                            ? "text-red-400"
                            : "text-slate-400"
                      }`}
                    >
                      {diff > 0
                        ? `Saved $${diff.toFixed(2)}`
                        : diff < 0
                          ? `+$${Math.abs(diff).toFixed(2)}`
                          : "Same"}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-500 mt-3">
                  Booked on{" "}
                  {new Date(booking.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
