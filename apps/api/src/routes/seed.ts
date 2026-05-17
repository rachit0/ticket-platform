import { Router } from "express";
import { db, events, bookings } from "@repo/database";
import { invalidateCache } from "../services/cache.js";
import { sql } from "drizzle-orm";

const router = Router();

// POST /seed - Seed the database with sample data
router.post("/", async (_req, res, next) => {
  try {
    const now = new Date();

    // Clear existing data
    await db.delete(bookings);
    await db.delete(events);

    const sampleEvents = [
      {
        name: "Summer Music Festival",
        description:
          "A three-day outdoor music festival featuring top artists from around the world.",
        venue: "Central Park Amphitheater",
        date: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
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
          "Annual technology conference with keynote speakers and workshops.",
        venue: "Convention Center Hall A",
        date: new Date(now.getTime() + 21 * 24 * 60 * 60 * 1000),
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
          "Watch the Champions League Final on a giant screen with fellow fans.",
        venue: "Downtown Sports Bar & Arena",
        date: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000),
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
          "An evening of laughs with three acclaimed comedians.",
        venue: "The Laugh Factory",
        date: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000),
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
          "The City Philharmonic presents an evening of Beethoven and Mozart.",
        venue: "Grand Concert Hall",
        date: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000),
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
          "Watch 10 startups pitch to a panel of VCs. Network with founders and investors.",
        venue: "Innovation Hub Rooftop",
        date: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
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

    await invalidateCache("events:*");
    await invalidateCache("analytics:*");

    res.json({
      message: "Database seeded successfully",
      events: insertedEvents.length,
      bookings: insertedBookings.length,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
