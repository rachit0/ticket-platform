import Link from "next/link";
import { PriceBadge } from "./price-badge";

interface EventCardProps {
  id: number;
  name: string;
  venue: string;
  date: string;
  currentPrice: number;
  basePrice: number;
  totalTickets: number;
  bookedTickets: number;
  availableTickets: number;
}

export function EventCard({
  id,
  name,
  venue,
  date,
  currentPrice,
  basePrice,
  totalTickets,
  bookedTickets,
  availableTickets,
}: EventCardProps) {
  const occupancy = (bookedTickets / totalTickets) * 100;
  const eventDate = new Date(date);
  const isSoldOut = availableTickets <= 0;

  return (
    <Link href={`/events/${id}`}>
      <div className="group bg-slate-800/40 border border-slate-700/50 rounded-xl p-6 hover:bg-slate-800/60 hover:border-slate-600/50 transition-all duration-300 cursor-pointer">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0 mr-4">
            <h3 className="text-lg font-medium text-slate-100 truncate group-hover:text-white transition-colors">
              {name}
            </h3>
            <p className="text-sm text-slate-400 mt-1">{venue}</p>
          </div>
          <PriceBadge currentPrice={currentPrice} basePrice={basePrice} />
        </div>

        <div className="flex items-center gap-4 text-sm text-slate-400 mb-4">
          <span>
            {eventDate.toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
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

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">
              {isSoldOut
                ? "Sold out"
                : `${availableTickets} tickets left`}
            </span>
            <span className="text-slate-500">
              {occupancy.toFixed(0)}% booked
            </span>
          </div>
          <div className="w-full bg-slate-700/50 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-500 ${
                occupancy >= 90
                  ? "bg-red-500"
                  : occupancy >= 70
                    ? "bg-amber-500"
                    : "bg-emerald-500"
              }`}
              style={{ width: `${Math.min(occupancy, 100)}%` }}
            />
          </div>
        </div>
      </div>
    </Link>
  );
}
