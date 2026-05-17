import { Router } from "express";
import { db, events, bookings, sql } from "@repo/database";
import { eq, desc } from "drizzle-orm";
import { getCached, setCache } from "../services/cache.js";

const router = Router();

// GET /analytics/events/:id - Analytics for a single event
router.get("/events/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id!, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid event ID" });
      return;
    }

    const cacheKey = `analytics:event:${id}`;
    const cached = await getCached(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const event = await db.select().from(events).where(eq(events.id, id));
    if (event.length === 0) {
      res.status(404).json({ error: "Event not found" });
      return;
    }

    const e = event[0]!;

    const bookingStats = await db
      .select({
        totalSold: sql<number>`coalesce(sum(${bookings.quantity}), 0)::int`,
        totalRevenue: sql<string>`coalesce(sum(${bookings.totalAmount}), 0)::numeric(10,2)`,
        bookingCount: sql<number>`count(*)::int`,
        avgPricePerTicket: sql<string>`coalesce(avg(${bookings.pricePaid}::numeric), 0)::numeric(10,2)`,
      })
      .from(bookings)
      .where(eq(bookings.eventId, id));

    const priceHistory = await db
      .select({
        pricePaid: bookings.pricePaid,
        quantity: bookings.quantity,
        createdAt: bookings.createdAt,
      })
      .from(bookings)
      .where(eq(bookings.eventId, id))
      .orderBy(desc(bookings.createdAt))
      .limit(50);

    const stats = bookingStats[0]!;
    const result = {
      eventId: e.id,
      eventName: e.name,
      totalSold: stats.totalSold,
      totalRevenue: parseFloat(stats.totalRevenue),
      averagePricePerTicket: parseFloat(stats.avgPricePerTicket),
      bookingCount: stats.bookingCount,
      remainingTickets: e.totalTickets - e.bookedTickets,
      totalTickets: e.totalTickets,
      occupancyRate:
        Math.round((e.bookedTickets / e.totalTickets) * 10000) / 100,
      currentPrice: parseFloat(e.currentPrice),
      basePrice: parseFloat(e.basePrice),
      priceHistory: priceHistory.map((b) => ({
        price: parseFloat(b.pricePaid),
        quantity: b.quantity,
        timestamp: b.createdAt,
      })),
    };

    await setCache(cacheKey, result, 60);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /analytics/summary - Overall summary
router.get("/summary", async (_req, res, next) => {
  try {
    const cacheKey = "analytics:summary";
    const cached = await getCached(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const eventStats = await db
      .select({
        totalEvents: sql<number>`count(*)::int`,
      })
      .from(events);

    const bookingStats = await db
      .select({
        totalBookings: sql<number>`count(*)::int`,
        totalRevenue: sql<string>`coalesce(sum(${bookings.totalAmount}), 0)::numeric(10,2)`,
        totalTicketsSold: sql<number>`coalesce(sum(${bookings.quantity}), 0)::int`,
      })
      .from(bookings);

    const mostPopular = await db
      .select({
        eventId: bookings.eventId,
        name: events.name,
        bookingCount: sql<number>`count(*)::int`,
        ticketsSold: sql<number>`coalesce(sum(${bookings.quantity}), 0)::int`,
      })
      .from(bookings)
      .innerJoin(events, eq(bookings.eventId, events.id))
      .groupBy(bookings.eventId, events.name)
      .orderBy(desc(sql`sum(${bookings.quantity})`))
      .limit(1);

    const result = {
      totalEvents: eventStats[0]!.totalEvents,
      totalBookings: bookingStats[0]!.totalBookings,
      totalRevenue: parseFloat(bookingStats[0]!.totalRevenue),
      totalTicketsSold: bookingStats[0]!.totalTicketsSold,
      mostPopularEvent: mostPopular[0] ?? null,
    };

    await setCache(cacheKey, result, 60);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
