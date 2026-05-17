import type { PricingRuleResult } from "../types.js";

export function calculateTimeAdjustment(
  eventDate: Date,
  now: Date = new Date()
): PricingRuleResult {
  const msPerDay = 24 * 60 * 60 * 1000;
  const daysUntilEvent = Math.max(
    0,
    Math.ceil((eventDate.getTime() - now.getTime()) / msPerDay)
  );

  let adjustment: number;
  let description: string;

  if (daysUntilEvent > 30) {
    adjustment = 0;
    description = `Event is ${daysUntilEvent} days away - no time premium`;
  } else if (daysUntilEvent > 14) {
    adjustment = 0.1;
    description = `Event is ${daysUntilEvent} days away - slight time premium (+10%)`;
  } else if (daysUntilEvent > 7) {
    adjustment = 0.2;
    description = `Event is ${daysUntilEvent} days away - moderate time premium (+20%)`;
  } else if (daysUntilEvent > 2) {
    adjustment = 0.35;
    description = `Event is ${daysUntilEvent} days away - high time premium (+35%)`;
  } else {
    adjustment = 0.5;
    description = `Event is ${daysUntilEvent <= 0 ? "today" : "tomorrow"} - maximum time premium (+50%)`;
  }

  return {
    adjustment,
    label: "Time-Based Pricing",
    description,
  };
}
