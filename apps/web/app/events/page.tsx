import { EventCard } from "../components/event-card";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

async function getEvents() {
  const res = await fetch(`${API_URL}/events`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch events");
  return res.json();
}

export default async function EventsPage() {
  let events;
  try {
    events = await getEvents();
  } catch {
    return (
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center py-16">
          <h2 className="text-2xl font-light text-slate-300 mb-4">
            Unable to load events
          </h2>
          <p className="text-slate-500">
            Make sure the API server is running on {API_URL}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-light text-slate-100 tracking-tight">
          Upcoming Events
        </h1>
        <p className="text-slate-400 mt-2">
          {events.length} events available. Prices update dynamically.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map(
          (event: {
            id: number;
            name: string;
            venue: string;
            date: string;
            currentPrice: number;
            basePrice: number;
            totalTickets: number;
            bookedTickets: number;
            availableTickets: number;
          }) => (
            <EventCard key={event.id} {...event} />
          )
        )}
      </div>
    </main>
  );
}
