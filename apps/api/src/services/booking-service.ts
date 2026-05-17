import { db, events, bookings, sql } from "@repo/database";
import { eq, and, gte, desc } from "drizzle-orm";
import { calculatePrice } from "../pricing/engine.js";
import { config } from "../config.js";
import { invalidateCache } from "./cache.js";
import type { PricingWeights } from "../pricing/types.js";

function getWeights(
  eventPricingRules?: { timeWeight?: number; demandWeight?: number; inventoryWeight?: number } | null
): PricingWeights {
  return {
    timeWeight: eventPricingRules?.timeWeight ?? config.pricing.weightTime,
    demandWeight: eventPricingRules?.demandWeight ?? config.pricing.weightDemand,
    inventoryWeight: eventPricingRules?.inventoryWeight ?? config.pricing.weightInventory,
  };
}

export interface BookingResult {
  booking: {
    id: number;
    eventId: number;
    userEmail: string;
    quantity: number;
    pricePaid: string;
    totalAmount: string;
    createdAt: Date;
  };
  event: {
    name: string;
    bookedTickets: number;
    totalTickets: number;
  };
}

export async function createBooking(data: {
  eventId: number;
  userEmail: string;
  quantity: number;
}): Promise<BookingResult> {
  const { eventId, userEmail, quantity } = data;

  if (quantity < 1 || quantity > 10) {
    throw new BookingError("Quantity must be between 1 and 10", 400);
  }

  // Use a raw SQL transaction with SELECT FOR UPDATE for concurrency control
  const result = await db.transaction(async (tx) => {
    // Lock the event row
    const lockedEvents = await tx
      .select()
      .from(events)
      .where(eq(events.id, eventId))
      .for("update");

    if (lockedEvents.length === 0) {
      throw new BookingError("Event not found", 404);
    }

    const event = lockedEvents[0]!;
    const available = event.totalTickets - event.bookedTickets;

    if (available < quantity) {
      throw new BookingError(
        `Not enough tickets available. Only ${available} remaining.`,
        409
      );
    }

    // Calculate current price
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentResult = await tx
      .select({ count: sql<number>`count(*)::int` })
      .from(bookings)
      .where(
        and(
          eq(bookings.eventId, eventId),
          gte(bookings.createdAt, oneHourAgo)
        )
      );
    const recentBookingCount = recentResult[0]?.count ?? 0;
    const weights = getWeights(event.pricingRules);

    const breakdown = calculatePrice({
      basePrice: parseFloat(event.basePrice),
      floorPrice: parseFloat(event.floorPrice),
      ceilingPrice: parseFloat(event.ceilingPrice),
      eventDate: event.date,
      totalTickets: event.totalTickets,
      bookedTickets: event.bookedTickets,
      recentBookingCount,
      weights,
    });

    const pricePaid = breakdown.finalPrice;
    const totalAmount = Math.round(pricePaid * quantity * 100) / 100;

    // Update booked count and current price
    await tx
      .update(events)
      .set({
        bookedTickets: event.bookedTickets + quantity,
        currentPrice: pricePaid.toFixed(2),
        updatedAt: new Date(),
      })
      .where(eq(events.id, eventId));

    // Insert the booking
    const newBooking = await tx
      .insert(bookings)
      .values({
        eventId,
        userEmail,
        quantity,
        pricePaid: pricePaid.toFixed(2),
        totalAmount: totalAmount.toFixed(2),
      })
      .returning();

    return {
      booking: newBooking[0]!,
      event: {
        name: event.name,
        bookedTickets: event.bookedTickets + quantity,
        totalTickets: event.totalTickets,
      },
    };
  });

  // Invalidate caches after successful booking
  await invalidateCache("events:*");
  await invalidateCache("analytics:*");

  return result;
}

export async function getBookings(filters: {
  eventId?: number;
  email?: string;
}) {
  let query = db.select().from(bookings).$dynamic();

  const conditions = [];
  if (filters.eventId) {
    conditions.push(eq(bookings.eventId, filters.eventId));
  }
  if (filters.email) {
    conditions.push(eq(bookings.userEmail, filters.email));
  }

  if (conditions.length > 0) {
    query = query.where(and(...conditions));
  }

  return query.orderBy(desc(bookings.createdAt));
}

export class BookingError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "BookingError";
  }
}
