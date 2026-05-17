import Link from "next/link";
import { PriceBreakdown } from "../../components/price-breakdown";
import { EventBookingForm } from "./booking-form";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

async function getEvent(id: string) {
  const res = await fetch(`${API_URL}/events/${id}`, {
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json();
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = await getEvent(id);

  if (!event) {
    return (
      <main className="max-w-4xl mx-auto px-6 py-12 text-center">
        <h2 className="text-2xl font-light text-slate-300 mb-4">
          Event not found
        </h2>
        <Link
          href="/events"
          className="text-blue-400 hover:text-blue-300 transition-colors"
        >
          Back to events
        </Link>
      </main>
    );
  }

  const eventDate = new Date(event.date);

  return (
    <main className="max-w-4xl mx-auto px-6 py-12">
      <Link
        href="/events"
        className="text-sm text-slate-400 hover:text-slate-300 transition-colors mb-6 inline-block"
      >
        &larr; Back to events
      </Link>

      <div className="grid lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 space-y-6">
          <div>
            <h1 className="text-3xl font-light text-slate-100 tracking-tight mb-2">
              {event.name}
            </h1>
            <div className="flex flex-wrap gap-4 text-sm text-slate-400">
              <span>{event.venue}</span>
              <span>
                {eventDate.toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
              <span>
                {eventDate.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          </div>

          {event.description && (
            <p className="text-slate-400 leading-relaxed">
              {event.description}
            </p>
          )}

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-4">
              <p className="text-xs text-slate-500 uppercase tracking-wider">
                Available
              </p>
              <p className="text-2xl font-semibold text-slate-100">
                {event.availableTickets}
              </p>
              <p className="text-xs text-slate-500">
                of {event.totalTickets}
              </p>
            </div>
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-4">
              <p className="text-xs text-slate-500 uppercase tracking-wider">
                Current Price
              </p>
              <p className="text-2xl font-semibold text-white">
                ${event.currentPrice.toFixed(2)}
              </p>
              <p className="text-xs text-slate-500">
                per ticket
              </p>
            </div>
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-4">
              <p className="text-xs text-slate-500 uppercase tracking-wider">
                Base Price
              </p>
              <p className="text-2xl font-semibold text-slate-300">
                ${event.basePrice.toFixed(2)}
              </p>
              <p className="text-xs text-slate-500">
                starting
              </p>
            </div>
          </div>

          {event.priceBreakdown && (
            <PriceBreakdown {...event.priceBreakdown} />
          )}
        </div>

        <div className="lg:col-span-2">
          <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-6 sticky top-24">
            <h2 className="text-lg font-medium text-slate-100 mb-4">
              Book Tickets
            </h2>
            <EventBookingForm
              eventId={event.id}
              currentPrice={event.currentPrice}
              availableTickets={event.availableTickets}
              eventName={event.name}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
