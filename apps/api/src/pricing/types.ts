export interface PricingRuleResult {
  adjustment: number;
  label: string;
  description: string;
}

export interface PriceBreakdown {
  basePrice: number;
  finalPrice: number;
  floorPrice: number;
  ceilingPrice: number;
  wasClamped: boolean;
  rules: {
    timeBased: PricingRuleResult & { weight: number; weightedAdjustment: number };
    demandBased: PricingRuleResult & { weight: number; weightedAdjustment: number };
    inventoryBased: PricingRuleResult & { weight: number; weightedAdjustment: number };
  };
  totalAdjustment: number;
}

export interface PricingWeights {
  timeWeight: number;
  demandWeight: number;
  inventoryWeight: number;
}

export interface PricingInput {
  basePrice: number;
  floorPrice: number;
  ceilingPrice: number;
  eventDate: Date;
  totalTickets: number;
  bookedTickets: number;
  recentBookingCount: number;
  weights: PricingWeights;
  now?: Date;
}
