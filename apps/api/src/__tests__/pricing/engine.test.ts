import { describe, it, expect } from "vitest";
import { calculatePrice } from "../../pricing/engine.js";
import type { PricingInput } from "../../pricing/types.js";

describe("Pricing Engine", () => {
  const now = new Date("2025-06-01T12:00:00Z");

  function makeInput(overrides: Partial<PricingInput> = {}): PricingInput {
    return {
      basePrice: 100,
      floorPrice: 50,
      ceilingPrice: 300,
      eventDate: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000), // 60 days away
      totalTickets: 100,
      bookedTickets: 0,
      recentBookingCount: 0,
      weights: { timeWeight: 0.4, demandWeight: 0.3, inventoryWeight: 0.3 },
      now,
      ...overrides,
    };
  }

  it("should return base price when no adjustments apply", () => {
    const result = calculatePrice(makeInput());
    expect(result.finalPrice).toBe(100);
    expect(result.totalAdjustment).toBe(0);
    expect(result.wasClamped).toBe(false);
  });

  it("should apply time-based adjustment with weight", () => {
    // Event 3 days away -> 35% adjustment * 0.4 weight = 14%
    const result = calculatePrice(
      makeInput({
        eventDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
      })
    );
    expect(result.rules.timeBased.adjustment).toBe(0.35);
    expect(result.rules.timeBased.weightedAdjustment).toBeCloseTo(0.14);
  });

  it("should apply demand-based adjustment with weight", () => {
    // 25 recent bookings -> 25% adjustment * 0.3 weight = 7.5%
    const result = calculatePrice(makeInput({ recentBookingCount: 25 }));
    expect(result.rules.demandBased.adjustment).toBe(0.25);
    expect(result.rules.demandBased.weightedAdjustment).toBeCloseTo(0.075);
  });

  it("should apply inventory-based adjustment with weight", () => {
    // 5% remaining -> 40% adjustment * 0.3 weight = 12%
    const result = calculatePrice(
      makeInput({ totalTickets: 100, bookedTickets: 95 })
    );
    expect(result.rules.inventoryBased.adjustment).toBe(0.4);
    expect(result.rules.inventoryBased.weightedAdjustment).toBeCloseTo(0.12);
  });

  it("should combine all adjustments correctly", () => {
    // time: 3 days (35% * 0.4 = 14%)
    // demand: 25 bookings (25% * 0.3 = 7.5%)
    // inventory: 5% remaining (40% * 0.3 = 12%)
    // total: 33.5% -> $133.50
    const result = calculatePrice(
      makeInput({
        eventDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
        recentBookingCount: 25,
        bookedTickets: 95,
      })
    );
    expect(result.totalAdjustment).toBeCloseTo(0.335);
    expect(result.finalPrice).toBeCloseTo(133.5);
  });

  it("should enforce floor price", () => {
    // basePrice $10, floorPrice $50 -> should clamp to $50
    const result = calculatePrice(
      makeInput({
        basePrice: 10,
        floorPrice: 50,
      })
    );
    expect(result.finalPrice).toBe(50);
    expect(result.wasClamped).toBe(true);
  });

  it("should enforce ceiling price", () => {
    // basePrice $200, ceiling $250, max adjustments should clamp
    const result = calculatePrice(
      makeInput({
        basePrice: 200,
        ceilingPrice: 250,
        eventDate: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000), // tomorrow
        recentBookingCount: 30,
        bookedTickets: 95,
      })
    );
    expect(result.finalPrice).toBe(250);
    expect(result.wasClamped).toBe(true);
  });

  it("should handle custom weights", () => {
    // All weight on time, event 3 days away -> 35% * 1.0 = 35%
    const result = calculatePrice(
      makeInput({
        eventDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
        weights: { timeWeight: 1.0, demandWeight: 0, inventoryWeight: 0 },
      })
    );
    expect(result.totalAdjustment).toBeCloseTo(0.35);
    expect(result.finalPrice).toBeCloseTo(135);
  });

  it("should return accurate breakdown for each rule", () => {
    const result = calculatePrice(
      makeInput({
        eventDate: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000),
        recentBookingCount: 8,
        bookedTickets: 70,
      })
    );

    expect(result.rules.timeBased.weight).toBe(0.4);
    expect(result.rules.demandBased.weight).toBe(0.3);
    expect(result.rules.inventoryBased.weight).toBe(0.3);

    expect(result.rules.timeBased.label).toBe("Time-Based Pricing");
    expect(result.rules.demandBased.label).toBe("Demand-Based Pricing");
    expect(result.rules.inventoryBased.label).toBe("Inventory-Based Pricing");
  });

  it("should handle sold-out event", () => {
    const result = calculatePrice(
      makeInput({
        bookedTickets: 100,
        totalTickets: 100,
      })
    );
    expect(result.rules.inventoryBased.adjustment).toBe(0.4);
  });

  it("should handle zero total tickets", () => {
    const result = calculatePrice(
      makeInput({
        totalTickets: 0,
        bookedTickets: 0,
      })
    );
    expect(result.rules.inventoryBased.adjustment).toBe(0);
  });

  it("should round final price to 2 decimal places", () => {
    // Create a scenario that produces a non-round number
    const result = calculatePrice(
      makeInput({
        basePrice: 99.99,
        eventDate: new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000),
        recentBookingCount: 7,
      })
    );
    const decimalPlaces = result.finalPrice.toString().split(".")[1]?.length ?? 0;
    expect(decimalPlaces).toBeLessThanOrEqual(2);
  });

  it("should return basePrice in breakdown", () => {
    const result = calculatePrice(makeInput({ basePrice: 123.45 }));
    expect(result.basePrice).toBe(123.45);
  });

  it("should return floor and ceiling in breakdown", () => {
    const result = calculatePrice(
      makeInput({ floorPrice: 25, ceilingPrice: 500 })
    );
    expect(result.floorPrice).toBe(25);
    expect(result.ceilingPrice).toBe(500);
  });
});
