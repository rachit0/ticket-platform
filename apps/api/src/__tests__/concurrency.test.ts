import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import express from "express";
import { db, events, bookings } from "@repo/database";
import { eq } from "drizzle-orm";
import bookingsRouter from "../routes/bookings.js";

// Create a test app
const app = express();
app.use(express.json());
app.use("/bookings", bookingsRouter);

describe("Concurrency Control Test", () => {
  let testEventId: number;

  beforeAll(async () => {
    // Create a test event with exactly 1 ticket
    const inserted = await db
      .insert(events)
      .values({
        name: "Concurrency Test Event",
        description: "Event with exactly 1 ticket for concurrency testing",
        venue: "Test Venue",
        date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        totalTickets: 1,
        bookedTickets: 0,
        basePrice: "100.00",
        currentPrice: "100.00",
        floorPrice: "50.00",
        ceilingPrice: "300.00",
      })
      .returning();

    testEventId = inserted[0]!.id;
  });

  afterAll(async () => {
    await db.delete(bookings).where(eq(bookings.eventId, testEventId));
    await db.delete(events).where(eq(events.id, testEventId));
  });

  it("should allow only 1 booking when 5 concurrent requests compete for 1 ticket", async () => {
    // Fire 5 simultaneous booking requests
    const requests = Array.from({ length: 5 }, (_, i) =>
      request(app)
        .post("/bookings")
        .send({
          eventId: testEventId,
          userEmail: `concurrent-user-${i}@test.com`,
          quantity: 1,
        })
    );

    const results = await Promise.all(requests);

    const successes = results.filter((r) => r.status === 201);
    const conflicts = results.filter((r) => r.status === 409);

    // Exactly 1 should succeed
    expect(successes.length).toBe(1);

    // The rest should be 409 Conflict
    expect(conflicts.length).toBe(4);

    // Verify event state: all tickets sold
    const eventRows = await db
      .select()
      .from(events)
      .where(eq(events.id, testEventId));
    const event = eventRows[0]!;
    expect(event.bookedTickets).toBe(event.totalTickets);

    // Verify only 1 booking record exists
    const bookingRows = await db
      .select()
      .from(bookings)
      .where(eq(bookings.eventId, testEventId));
    expect(bookingRows.length).toBe(1);
  });
});
