interface PriceRule {
  label: string;
  description: string;
  adjustment: number;
  weight: number;
  weightedAdjustment: number;
}

interface PriceBreakdownProps {
  basePrice: number;
  finalPrice: number;
  floorPrice: number;
  ceilingPrice: number;
  wasClamped: boolean;
  rules: {
    timeBased: PriceRule;
    demandBased: PriceRule;
    inventoryBased: PriceRule;
  };
  totalAdjustment: number;
}

function RuleBar({ rule }: { rule: PriceRule }) {
  const percentage = rule.adjustment * 100;
  const barWidth = Math.min(percentage * 2, 100); // Scale for visibility

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-300 font-medium">{rule.label}</span>
        <span
          className={`font-mono text-xs ${
            rule.adjustment > 0 ? "text-amber-400" : "text-slate-500"
          }`}
        >
          {rule.adjustment > 0 ? "+" : ""}
          {percentage.toFixed(0)}% (weight: {(rule.weight * 100).toFixed(0)}%)
        </span>
      </div>
      <div className="w-full bg-slate-700/50 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-500 ${
            rule.adjustment > 0.2
              ? "bg-red-500"
              : rule.adjustment > 0
                ? "bg-amber-500"
                : "bg-slate-600"
          }`}
          style={{ width: `${barWidth}%` }}
        />
      </div>
      <p className="text-xs text-slate-500">{rule.description}</p>
    </div>
  );
}

export function PriceBreakdown({
  basePrice,
  finalPrice,
  floorPrice,
  ceilingPrice,
  wasClamped,
  rules,
  totalAdjustment,
}: PriceBreakdownProps) {
  return (
    <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-6">
      <h3 className="text-lg font-medium text-slate-100 mb-4">
        Price Breakdown
      </h3>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider">
            Base Price
          </p>
          <p className="text-xl font-semibold text-slate-300">
            ${basePrice.toFixed(2)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider">
            Current Price
          </p>
          <p className="text-xl font-semibold text-white">
            ${finalPrice.toFixed(2)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider">
            Price Range
          </p>
          <p className="text-sm text-slate-400">
            ${floorPrice.toFixed(2)} - ${ceilingPrice.toFixed(2)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider">
            Total Adjustment
          </p>
          <p
            className={`text-sm font-medium ${
              totalAdjustment > 0 ? "text-amber-400" : "text-slate-400"
            }`}
          >
            {totalAdjustment > 0 ? "+" : ""}
            {(totalAdjustment * 100).toFixed(1)}%
          </p>
        </div>
      </div>

      {wasClamped && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg px-4 py-2 mb-4">
          <p className="text-xs text-amber-400">
            Price was clamped to stay within the configured range.
          </p>
        </div>
      )}

      <div className="space-y-4">
        <RuleBar rule={rules.timeBased} />
        <RuleBar rule={rules.demandBased} />
        <RuleBar rule={rules.inventoryBased} />
      </div>
    </div>
  );
}
