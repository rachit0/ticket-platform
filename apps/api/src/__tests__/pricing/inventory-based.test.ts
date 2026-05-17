import { describe, it, expect } from "vitest";
import { calculateInventoryAdjustment } from "../../pricing/rules/inventory-based.js";

describe("Inventory-Based Pricing Rule", () => {
  it("should return 0% adjustment when 100% tickets remaining", () => {
    const result = calculateInventoryAdjustment(100, 0);
    expect(result.adjustment).toBe(0);
    expect(result.label).toBe("Inventory-Based Pricing");
  });

  it("should return 0% adjustment when 60% remaining", () => {
    const result = calculateInventoryAdjustment(100, 40);
    expect(result.adjustment).toBe(0);
  });

  it("should return 0% adjustment when exactly 50% remaining", () => {
    const result = calculateInventoryAdjustment(100, 50);
    expect(result.adjustment).toBe(0);
  });

  it("should return 10% adjustment when 40% remaining", () => {
    const result = calculateInventoryAdjustment(100, 60);
    expect(result.adjustment).toBe(0.1);
  });

  it("should return 10% adjustment when 30% remaining", () => {
    const result = calculateInventoryAdjustment(100, 70);
    expect(result.adjustment).toBe(0.1);
  });

  it("should return 15% adjustment when 25% remaining", () => {
    const result = calculateInventoryAdjustment(100, 75);
    expect(result.adjustment).toBe(0.15);
  });

  it("should return 15% adjustment when 20% remaining", () => {
    const result = calculateInventoryAdjustment(100, 80);
    expect(result.adjustment).toBe(0.15);
  });

  it("should return 25% adjustment when 15% remaining", () => {
    const result = calculateInventoryAdjustment(100, 85);
    expect(result.adjustment).toBe(0.25);
  });

  it("should return 25% adjustment when 10% remaining", () => {
    const result = calculateInventoryAdjustment(100, 90);
    expect(result.adjustment).toBe(0.25);
  });

  it("should return 40% adjustment when 5% remaining", () => {
    const result = calculateInventoryAdjustment(100, 95);
    expect(result.adjustment).toBe(0.4);
  });

  it("should return 40% adjustment when 1% remaining", () => {
    const result = calculateInventoryAdjustment(1000, 990);
    expect(result.adjustment).toBe(0.4);
  });

  it("should handle 0 total tickets", () => {
    const result = calculateInventoryAdjustment(0, 0);
    expect(result.adjustment).toBe(0);
    expect(result.description).toBe("No tickets available");
  });

  it("should handle sold-out events (0 remaining)", () => {
    const result = calculateInventoryAdjustment(100, 100);
    expect(result.adjustment).toBe(0.4);
  });

  it("should include remaining percentage in description", () => {
    const result = calculateInventoryAdjustment(200, 100);
    expect(result.description).toContain("50%");
  });
});
