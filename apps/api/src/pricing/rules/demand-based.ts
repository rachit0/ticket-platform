import type { PricingRuleResult } from "../types.js";

export function calculateDemandAdjustment(
  recentBookingCount: number
): PricingRuleResult {
  let adjustment: number;
  let description: string;

  if (recentBookingCount <= 5) {
    adjustment = 0;
    description = `${recentBookingCount} bookings in the last hour - no demand premium`;
  } else if (recentBookingCount <= 10) {
    adjustment = 0.1;
    description = `${recentBookingCount} bookings in the last hour - moderate demand (+10%)`;
  } else if (recentBookingCount <= 20) {
    adjustment = 0.15;
    description = `${recentBookingCount} bookings in the last hour - high demand (+15%)`;
  } else {
    adjustment = 0.25;
    description = `${recentBookingCount} bookings in the last hour - very high demand (+25%)`;
  }

  return {
    adjustment,
    label: "Demand-Based Pricing",
    description,
  };
}
