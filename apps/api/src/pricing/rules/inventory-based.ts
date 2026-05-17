import type { PricingRuleResult } from "../types.js";

export function calculateInventoryAdjustment(
  totalTickets: number,
  bookedTickets: number
): PricingRuleResult {
  if (totalTickets <= 0) {
    return {
      adjustment: 0,
      label: "Inventory-Based Pricing",
      description: "No tickets available",
    };
  }

  const remainingPercent = ((totalTickets - bookedTickets) / totalTickets) * 100;

  let adjustment: number;
  let description: string;

  if (remainingPercent >= 50) {
    adjustment = 0;
    description = `${remainingPercent.toFixed(0)}% tickets remaining - no scarcity premium`;
  } else if (remainingPercent >= 30) {
    adjustment = 0.1;
    description = `${remainingPercent.toFixed(0)}% tickets remaining - slight scarcity (+10%)`;
  } else if (remainingPercent >= 20) {
    adjustment = 0.15;
    description = `${remainingPercent.toFixed(0)}% tickets remaining - moderate scarcity (+15%)`;
  } else if (remainingPercent >= 10) {
    adjustment = 0.25;
    description = `${remainingPercent.toFixed(0)}% tickets remaining - high scarcity (+25%)`;
  } else {
    adjustment = 0.4;
    description = `${remainingPercent.toFixed(0)}% tickets remaining - critical scarcity (+40%)`;
  }

  return {
    adjustment,
    label: "Inventory-Based Pricing",
    description,
  };
}
