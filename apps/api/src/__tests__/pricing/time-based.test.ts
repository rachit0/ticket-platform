import { describe, it, expect } from "vitest";
import { calculateTimeAdjustment } from "../../pricing/rules/time-based.js";

describe("Time-Based Pricing Rule", () => {
  const now = new Date("2025-06-01T12:00:00Z");

  function daysFromNow(days: number): Date {
    return new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  }

  it("should return 0% adjustment for event 30+ days away", () => {
    const result = calculateTimeAdjustment(daysFromNow(35), now);
    expect(result.adjustment).toBe(0);
    expect(result.label).toBe("Time-Based Pricing");
  });

  it("should return 0% adjustment for event exactly 31 days away", () => {
    const result = calculateTimeAdjustment(daysFromNow(31), now);
    expect(result.adjustment).toBe(0);
  });

  it("should return 10% adjustment for event 15 days away", () => {
    const result = calculateTimeAdjustment(daysFromNow(15), now);
    expect(result.adjustment).toBe(0.1);
  });

  it("should return 10% adjustment for event 21 days away", () => {
    const result = calculateTimeAdjustment(daysFromNow(21), now);
    expect(result.adjustment).toBe(0.1);
  });

  it("should return 10% adjustment for event 30 days away", () => {
    const result = calculateTimeAdjustment(daysFromNow(30), now);
    expect(result.adjustment).toBe(0.1);
  });

  it("should return 20% adjustment for event 14 days away", () => {
    const result = calculateTimeAdjustment(daysFromNow(14), now);
    expect(result.adjustment).toBe(0.2);
  });

  it("should return 20% adjustment for event 8 days away", () => {
    const result = calculateTimeAdjustment(daysFromNow(8), now);
    expect(result.adjustment).toBe(0.2);
  });

  it("should return 35% adjustment for event 7 days away", () => {
    const result = calculateTimeAdjustment(daysFromNow(7), now);
    expect(result.adjustment).toBe(0.35);
  });

  it("should return 35% adjustment for event 3 days away", () => {
    const result = calculateTimeAdjustment(daysFromNow(3), now);
    expect(result.adjustment).toBe(0.35);
  });

  it("should return 35% adjustment for event 5 days away", () => {
    const result = calculateTimeAdjustment(daysFromNow(5), now);
    expect(result.adjustment).toBe(0.35);
  });

  it("should return 50% adjustment for event tomorrow", () => {
    const result = calculateTimeAdjustment(daysFromNow(1), now);
    expect(result.adjustment).toBe(0.5);
    expect(result.description).toContain("tomorrow");
  });

  it("should return 50% adjustment for event today", () => {
    // Event is 2 hours from now (same day)
    const sameDay = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    const result = calculateTimeAdjustment(sameDay, now);
    expect(result.adjustment).toBe(0.5);
    expect(result.description).toContain("tomorrow");
  });

  it("should return 50% adjustment for event 2 days away", () => {
    const result = calculateTimeAdjustment(daysFromNow(2), now);
    expect(result.adjustment).toBe(0.5);
  });

  it("should handle event in the past gracefully", () => {
    const pastDate = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);
    const result = calculateTimeAdjustment(pastDate, now);
    expect(result.adjustment).toBe(0.5);
    expect(result.description).toContain("today");
  });

  it("should use current time if now is not provided", () => {
    const futureDate = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);
    const result = calculateTimeAdjustment(futureDate);
    expect(result.adjustment).toBe(0);
  });

  it("should include a description", () => {
    const result = calculateTimeAdjustment(daysFromNow(10), now);
    expect(result.description).toBeTruthy();
    expect(result.description.length).toBeGreaterThan(0);
  });
});
