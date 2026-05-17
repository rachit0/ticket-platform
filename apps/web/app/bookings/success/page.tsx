"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import Link from "next/link";

interface BookingDetails {
  id: number;
  eventId: number;
  userEmail: string;
  quantity: number;
  pricePaid: string;
  totalAmount: string;
  createdAt: string;
}

interface EventDetails {
  name: string;
  currentPrice: number;
  venue: string;
  date: string;
}

function BookingSuccessContent() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId");
  const eventId = searchParams.get("eventId");

  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [event, setEvent] = useState<EventDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

      try {
        const [bookingsRes, eventRes] = await Promise.all([
          fetch(`${apiUrl}/bookings?eventId=${eventId}`),
          fetch(`${apiUrl}/events/${eventId}`),
        ]);

        if (bookingsRes.ok) {
          const bookingsData = await bookingsRes.json();
          const found = bookingsData.find(
            (b: BookingDetails) => b.id === parseInt(bookingId || "0", 10)
          );
          setBooking(found || null);
        }

        if (eventRes.ok) {
          const eventData = await eventRes.json();
          setEvent(eventData);
        }
      } catch {
        // Handle error silently
      } finally {
        setLoading(false);
      }
    }

    if (bookingId && eventId) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [bookingId, eventId]);

  if (loading) {
    return (
      <main className="max-w-2xl mx-auto px-6 py-16 text-center">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 bg-slate-700/50 rounded mx-auto" />
          <div className="h-4 w-64 bg-slate-700/30 rounded mx-auto" />
        </div>
      </main>
    );
  }

  if (!booking || !event) {
    return (
      <main className="max-w-2xl mx-auto px-6 py-16 text-center">
        <h2 className="text-2xl font-light text-slate-300 mb-4">
          Booking not found
        </h2>
        <Link
          href="/events"
          className="text-blue-400 hover:text-blue-300 transition-colors"
        >
          Browse events
        </Link>
      </main>
    );
  }

  const pricePaid = parseFloat(booking.pricePaid);
  const currentPrice = event.currentPrice;
  const savedPerTicket = currentPrice - pricePaid;
  const gotDeal = savedPerTicket > 0;

  return (
    <main className="max-w-2xl mx-auto px-6 py-16">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-500/20 rounded-full mb-4">
          <svg
            className="w-8 h-8 text-emerald-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h1 className="text-3xl font-light text-slate-100 tracking-tight">
          Booking Confirmed
        </h1>
        <p className="text-slate-400 mt-2">Booking #{booking.id}</p>
      </div>

      <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-6 space-y-4">
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider">
            Event
          </p>
          <p className="text-lg text-slate-100">{event.name}</p>
          <p className="text-sm text-slate-400">{event.venue}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider">
              Tickets
            </p>
            <p className="text-lg text-slate-100">{booking.quantity}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider">
              Email
            </p>
            <p className="text-sm text-slate-300">{booking.userEmail}</p>
          </div>
        </div>

        <div className="border-t border-slate-700/50 pt-4">
          <div className="flex justify-between mb-2">
            <span className="text-slate-400">Price per ticket</span>
            <span className="text-slate-100">${pricePaid.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-lg font-semibold">
            <span className="text-slate-200">Total</span>
            <span className="text-white">
              ${parseFloat(booking.totalAmount).toFixed(2)}
            </span>
          </div>
        </div>

        <div
          className={`border-t border-slate-700/50 pt-4 ${
            gotDeal
              ? "bg-emerald-500/5 -mx-6 -mb-6 px-6 pb-6 rounded-b-xl"
              : "bg-amber-500/5 -mx-6 -mb-6 px-6 pb-6 rounded-b-xl"
          }`}
        >
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider">
                Current price is now
              </p>
              <p className="text-lg font-semibold text-slate-200">
                ${currentPrice.toFixed(2)}
              </p>
            </div>
            <div
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                gotDeal
                  ? "bg-emerald-500/20 text-emerald-400"
                  : savedPerTicket < 0
                    ? "bg-red-500/20 text-red-400"
                    : "bg-slate-700 text-slate-400"
              }`}
            >
              {gotDeal
                ? `You saved $${savedPerTicket.toFixed(2)}/ticket`
                : savedPerTicket < 0
                  ? `Price dropped $${Math.abs(savedPerTicket).toFixed(2)}/ticket`
                  : "Same price"}
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-4 mt-8">
        <Link
          href="/events"
          className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg transition-colors"
        >
          Browse More Events
        </Link>
        <Link
          href="/my-bookings"
          className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-slate-200 font-medium rounded-lg transition-colors"
        >
          View All Bookings
        </Link>
      </div>
    </main>
  );
}

export default function BookingSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="max-w-2xl mx-auto px-6 py-16 text-center">
          <div className="animate-pulse space-y-4">
            <div className="h-8 w-48 bg-slate-700/50 rounded mx-auto" />
            <div className="h-4 w-64 bg-slate-700/30 rounded mx-auto" />
          </div>
        </main>
      }
    >
      <BookingSuccessContent />
    </Suspense>
  );
}
