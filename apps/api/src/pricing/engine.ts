import { calculateTimeAdjustment } from "./rules/time-based.js";
import { calculateDemandAdjustment } from "./rules/demand-based.js";
import { calculateInventoryAdjustment } from "./rules/inventory-based.js";
import type { PriceBreakdown, PricingInput } from "./types.js";

export function calculatePrice(input: PricingInput): PriceBreakdown {
  const {
    basePrice,
    floorPrice,
    ceilingPrice,
    eventDate,
    totalTickets,
    bookedTickets,
    recentBookingCount,
    weights,
    now,
  } = input;

  const timeResult = calculateTimeAdjustment(eventDate, now);
  const demandResult = calculateDemandAdjustment(recentBookingCount);
  const inventoryResult = calculateInventoryAdjustment(totalTickets, bookedTickets);

  const weightedTime = weights.timeWeight * timeResult.adjustment;
  const weightedDemand = weights.demandWeight * demandResult.adjustment;
  const weightedInventory = weights.inventoryWeight * inventoryResult.adjustment;

  const totalAdjustment = weightedTime + weightedDemand + weightedInventory;

  let finalPrice = basePrice * (1 + totalAdjustment);

  const wasClamped = finalPrice < floorPrice || finalPrice > ceilingPrice;
  finalPrice = Math.max(floorPrice, Math.min(ceilingPrice, finalPrice));

  // Round to 2 decimal places
  finalPrice = Math.round(finalPrice * 100) / 100;

  return {
    basePrice,
    finalPrice,
    floorPrice,
    ceilingPrice,
    wasClamped,
    totalAdjustment,
    rules: {
      timeBased: {
        ...timeResult,
        weight: weights.timeWeight,
        weightedAdjustment: weightedTime,
      },
      demandBased: {
        ...demandResult,
        weight: weights.demandWeight,
        weightedAdjustment: weightedDemand,
      },
      inventoryBased: {
        ...inventoryResult,
        weight: weights.inventoryWeight,
        weightedAdjustment: weightedInventory,
      },
    },
  };
}
