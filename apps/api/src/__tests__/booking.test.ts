import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import express from "express";
import { db, events, bookings } from "@repo/database";
import { eq } from "drizzle-orm";
import eventsRouter from "../routes/events.js";
import bookingsRouter from "../routes/bookings.js";

// Create a test app
const app = express();
app.use(express.json());
app.use("/events", eventsRouter);
app.use("/bookings", bookingsRouter);

describe("Booking Integration Test", () => {
  let testEventId: number;

  beforeAll(async () => {
    // Create a test event
    const inserted = await db
      .insert(events)
      .values({
        name: "Integration Test Event",
        description: "A test event for integration testing",
        venue: "Test Venue",
        date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        totalTickets: 50,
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
    // Clean up test data
    await db.delete(bookings).where(eq(bookings.eventId, testEventId));
    await db.delete(events).where(eq(events.id, testEventId));
  });

  it("should fetch event with pricing", async () => {
    const res = await request(app).get(`/events/${testEventId}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(testEventId);
    expect(res.body.currentPrice).toBeDefined();
    expect(res.body.priceBreakdown).toBeDefined();
    expect(res.body.availableTickets).toBe(50);
  });

  it("should book tickets successfully", async () => {
    const res = await request(app)
      .post("/bookings")
      .send({
        eventId: testEventId,
        userEmail: "test@integration.com",
        quantity: 2,
      });

    expect(res.status).toBe(201);
    expect(res.body.booking).toBeDefined();
    expect(res.body.booking.quantity).toBe(2);
    expect(res.body.booking.userEmail).toBe("test@integration.com");
    expect(res.body.event.bookedTickets).toBe(2);
  });

  it("should have updated the event after booking", async () => {
    const res = await request(app).get(`/events/${testEventId}`);
    expect(res.status).toBe(200);
    expect(res.body.bookedTickets).toBe(2);
    expect(res.body.availableTickets).toBe(48);
  });

  it("should list bookings by email", async () => {
    const res = await request(app).get(
      "/bookings?email=test@integration.com"
    );
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
    expect(res.body[0].userEmail).toBe("test@integration.com");
  });

  it("should reject booking with invalid quantity", async () => {
    const res = await request(app)
      .post("/bookings")
      .send({
        eventId: testEventId,
        userEmail: "test@integration.com",
        quantity: 0,
      });

    expect(res.status).toBe(400);
  });

  it("should reject booking with missing fields", async () => {
    const res = await request(app)
      .post("/bookings")
      .send({ eventId: testEventId });

    expect(res.status).toBe(400);
  });

  it("should reject booking for non-existent event", async () => {
    const res = await request(app)
      .post("/bookings")
      .send({
        eventId: 999999,
        userEmail: "test@integration.com",
        quantity: 1,
      });

    expect(res.status).toBe(404);
  });
});
