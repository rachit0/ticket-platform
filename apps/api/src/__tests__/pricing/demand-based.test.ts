import { describe, it, expect } from "vitest";
import { calculateDemandAdjustment } from "../../pricing/rules/demand-based.js";

describe("Demand-Based Pricing Rule", () => {
  it("should return 0% adjustment for 0 recent bookings", () => {
    const result = calculateDemandAdjustment(0);
    expect(result.adjustment).toBe(0);
    expect(result.label).toBe("Demand-Based Pricing");
  });

  it("should return 0% adjustment for 3 recent bookings", () => {
    const result = calculateDemandAdjustment(3);
    expect(result.adjustment).toBe(0);
  });

  it("should return 0% adjustment for exactly 5 bookings", () => {
    const result = calculateDemandAdjustment(5);
    expect(result.adjustment).toBe(0);
  });

  it("should return 10% adjustment for 6 bookings", () => {
    const result = calculateDemandAdjustment(6);
    expect(result.adjustment).toBe(0.1);
  });

  it("should return 10% adjustment for 10 bookings", () => {
    const result = calculateDemandAdjustment(10);
    expect(result.adjustment).toBe(0.1);
  });

  it("should return 15% adjustment for 11 bookings", () => {
    const result = calculateDemandAdjustment(11);
    expect(result.adjustment).toBe(0.15);
  });

  it("should return 15% adjustment for 15 bookings", () => {
    const result = calculateDemandAdjustment(15);
    expect(result.adjustment).toBe(0.15);
  });

  it("should return 15% adjustment for 20 bookings", () => {
    const result = calculateDemandAdjustment(20);
    expect(result.adjustment).toBe(0.15);
  });

  it("should return 25% adjustment for 21 bookings", () => {
    const result = calculateDemandAdjustment(21);
    expect(result.adjustment).toBe(0.25);
  });

  it("should return 25% adjustment for 25 bookings", () => {
    const result = calculateDemandAdjustment(25);
    expect(result.adjustment).toBe(0.25);
  });

  it("should return 25% adjustment for 100 bookings", () => {
    const result = calculateDemandAdjustment(100);
    expect(result.adjustment).toBe(0.25);
  });

  it("should include a description with booking count", () => {
    const result = calculateDemandAdjustment(15);
    expect(result.description).toContain("15");
    expect(result.description).toContain("last hour");
  });
});
