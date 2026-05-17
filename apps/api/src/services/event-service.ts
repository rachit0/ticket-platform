import { db, events, bookings, sql } from "@repo/database";
import { eq, and, gte } from "drizzle-orm";
import { calculatePrice } from "../pricing/engine.js";
import { config } from "../config.js";
import type { PriceBreakdown, PricingWeights } from "../pricing/types.js";
import { getCached, setCache, invalidateCache } from "./cache.js";

function getWeights(
  eventPricingRules?: { timeWeight?: number; demandWeight?: number; inventoryWeight?: number } | null
): PricingWeights {
  return {
    timeWeight: eventPricingRules?.timeWeight ?? config.pricing.weightTime,
    demandWeight: eventPricingRules?.demandWeight ?? config.pricing.weightDemand,
    inventoryWeight: eventPricingRules?.inventoryWeight ?? config.pricing.weightInventory,
  };
}

async function getRecentBookingCount(eventId: number): Promise<number> {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const result = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(bookings)
    .where(
      and(
        eq(bookings.eventId, eventId),
        gte(bookings.createdAt, oneHourAgo)
      )
    );
  return result[0]?.count ?? 0;
}

export interface EventWithPricing {
  id: number;
  name: string;
  description: string | null;
  venue: string;
  date: Date;
  totalTickets: number;
  bookedTickets: number;
  availableTickets: number;
  basePrice: number;
  currentPrice: number;
  floorPrice: number;
  ceilingPrice: number;
  priceBreakdown?: PriceBreakdown;
  createdAt: Date;
  updatedAt: Date;
}

export async function getAllEvents(): Promise<EventWithPricing[]> {
  const cached = await getCached<EventWithPricing[]>("events:all");
  if (cached) return cached;

  const allEvents = await db.select().from(events);

  const result: EventWithPricing[] = await Promise.all(
    allEvents.map(async (event) => {
      const recentBookingCount = await getRecentBookingCount(event.id);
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

      return {
        id: event.id,
        name: event.name,
        description: event.description,
        venue: event.venue,
        date: event.date,
        totalTickets: event.totalTickets,
        bookedTickets: event.bookedTickets,
        availableTickets: event.totalTickets - event.bookedTickets,
        basePrice: parseFloat(event.basePrice),
        currentPrice: breakdown.finalPrice,
        floorPrice: parseFloat(event.floorPrice),
        ceilingPrice: parseFloat(event.ceilingPrice),
        createdAt: event.createdAt,
        updatedAt: event.updatedAt,
      };
    })
  );

  await setCache("events:all", result, 30);
  return result;
}

export async function getEventById(
  id: number
): Promise<(EventWithPricing & { priceBreakdown: PriceBreakdown }) | null> {
  const cached = await getCached<EventWithPricing & { priceBreakdown: PriceBreakdown }>(
    `events:${id}`
  );
  if (cached) return cached;

  const event = await db.select().from(events).where(eq(events.id, id));

  if (event.length === 0) return null;

  const e = event[0]!;
  const recentBookingCount = await getRecentBookingCount(e.id);
  const weights = getWeights(e.pricingRules);
  const breakdown = calculatePrice({
    basePrice: parseFloat(e.basePrice),
    floorPrice: parseFloat(e.floorPrice),
    ceilingPrice: parseFloat(e.ceilingPrice),
    eventDate: e.date,
    totalTickets: e.totalTickets,
    bookedTickets: e.bookedTickets,
    recentBookingCount,
    weights,
  });

  const result = {
    id: e.id,
    name: e.name,
    description: e.description,
    venue: e.venue,
    date: e.date,
    totalTickets: e.totalTickets,
    bookedTickets: e.bookedTickets,
    availableTickets: e.totalTickets - e.bookedTickets,
    basePrice: parseFloat(e.basePrice),
    currentPrice: breakdown.finalPrice,
    floorPrice: parseFloat(e.floorPrice),
    ceilingPrice: parseFloat(e.ceilingPrice),
    priceBreakdown: breakdown,
    createdAt: e.createdAt,
    updatedAt: e.updatedAt,
  };

  await setCache(`events:${id}`, result, 15);
  return result;
}

export async function createEvent(data: {
  name: string;
  description?: string;
  venue: string;
  date: string;
  totalTickets: number;
  basePrice: number;
  floorPrice: number;
  ceilingPrice: number;
  pricingRules?: { timeWeight?: number; demandWeight?: number; inventoryWeight?: number };
}) {
  const inserted = await db
    .insert(events)
    .values({
      name: data.name,
      description: data.description,
      venue: data.venue,
      date: new Date(data.date),
      totalTickets: data.totalTickets,
      basePrice: data.basePrice.toFixed(2),
      currentPrice: data.basePrice.toFixed(2),
      floorPrice: data.floorPrice.toFixed(2),
      ceilingPrice: data.ceilingPrice.toFixed(2),
      pricingRules: data.pricingRules,
    })
    .returning();

  await invalidateCache("events:*");
  return inserted[0];
}
