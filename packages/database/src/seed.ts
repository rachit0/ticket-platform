import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { events, bookings } from "./schema.js";

const connectionString = process.env.DATABASE_URL!;
const client = postgres(connectionString);
const db = drizzle(client);

async function seed() {
  console.log("Seeding database...");

  // Clear existing data
  await db.delete(bookings);
  await db.delete(events);

  const now = new Date();

  const sampleEvents = [
    {
      name: "Summer Music Festival",
      description:
        "A three-day outdoor music festival featuring top artists from around the world. Enjoy live performances, food trucks, and art installations.",
      venue: "Central Park Amphitheater",
      date: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      totalTickets: 500,
      bookedTickets: 420,
      basePrice: "75.00",
      currentPrice: "75.00",
      floorPrice: "50.00",
      ceilingPrice: "200.00",
    },
    {
      name: "Tech Conference 2025",
      description:
        "Annual technology conference with keynote speakers, workshops, and networking opportunities. Topics include AI, cloud computing, and web development.",
      venue: "Convention Center Hall A",
      date: new Date(now.getTime() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
      totalTickets: 300,
      bookedTickets: 90,
      basePrice: "150.00",
      currentPrice: "150.00",
      floorPrice: "100.00",
      ceilingPrice: "400.00",
    },
    {
      name: "Champions League Final Screening",
      description:
        "Watch the Champions League Final on a giant screen with fellow fans. Includes food and drinks.",
      venue: "Downtown Sports Bar & Arena",
      date: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000), // tomorrow
      totalTickets: 200,
      bookedTickets: 185,
      basePrice: "30.00",
      currentPrice: "30.00",
      floorPrice: "20.00",
      ceilingPrice: "80.00",
    },
    {
      name: "Stand-Up Comedy Night",
      description:
        "An evening of laughs with three acclaimed comedians. Includes two complimentary drinks.",
      venue: "The Laugh Factory",
      date: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
      totalTickets: 150,
      bookedTickets: 60,
      basePrice: "45.00",
      currentPrice: "45.00",
      floorPrice: "30.00",
      ceilingPrice: "120.00",
    },
    {
      name: "Classical Orchestra Performance",
      description:
        "The City Philharmonic presents an evening of Beethoven and Mozart. Black-tie optional.",
      venue: "Grand Concert Hall",
      date: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000), // 45 days from now
      totalTickets: 800,
      bookedTickets: 120,
      basePrice: "95.00",
      currentPrice: "95.00",
      floorPrice: "60.00",
      ceilingPrice: "250.00",
    },
    {
      name: "Startup Pitch Night",
      description:
        "Watch 10 startups pitch to a panel of VCs. Network with founders and investors over cocktails.",
      venue: "Innovation Hub Rooftop",
      date: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
      totalTickets: 100,
      bookedTickets: 72,
      basePrice: "25.00",
      currentPrice: "25.00",
      floorPrice: "15.00",
      ceilingPrice: "60.00",
    },
  ];

  const insertedEvents = await db
    .insert(events)
    .values(sampleEvents)
    .returning();

  console.log(`Inserted ${insertedEvents.length} events`);

  // Add some pre-seeded bookings to demonstrate demand
  const sampleBookings = [
    {
      eventId: insertedEvents[0]!.id,
      userEmail: "alice@example.com",
      quantity: 2,
      pricePaid: "75.00",
      totalAmount: "150.00",
    },
    {
      eventId: insertedEvents[0]!.id,
      userEmail: "bob@example.com",
      quantity: 4,
      pricePaid: "80.00",
      totalAmount: "320.00",
    },
    {
      eventId: insertedEvents[1]!.id,
      userEmail: "carol@example.com",
      quantity: 1,
      pricePaid: "150.00",
      totalAmount: "150.00",
    },
    {
      eventId: insertedEvents[2]!.id,
      userEmail: "dave@example.com",
      quantity: 3,
      pricePaid: "35.00",
      totalAmount: "105.00",
    },
    {
      eventId: insertedEvents[3]!.id,
      userEmail: "alice@example.com",
      quantity: 2,
      pricePaid: "45.00",
      totalAmount: "90.00",
    },
  ];

  const insertedBookings = await db
    .insert(bookings)
    .values(sampleBookings)
    .returning();

  console.log(`Inserted ${insertedBookings.length} bookings`);
  console.log("Seeding complete!");

  await client.end();
}

seed().catch((e) => {
  console.error("Seed failed:", e);
  process.exit(1);
});
