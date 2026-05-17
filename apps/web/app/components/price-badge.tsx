interface PriceBadgeProps {
  currentPrice: number;
  basePrice: number;
}

export function PriceBadge({ currentPrice, basePrice }: PriceBadgeProps) {
  const priceDiff = ((currentPrice - basePrice) / basePrice) * 100;
  const isHigher = priceDiff > 1;
  const isLower = priceDiff < -1;

  return (
    <div className="flex flex-col items-end">
      <span className="text-lg font-semibold text-slate-100">
        ${currentPrice.toFixed(2)}
      </span>
      {(isHigher || isLower) && (
        <span
          className={`text-xs font-medium ${
            isHigher ? "text-red-400" : "text-emerald-400"
          }`}
        >
          {isHigher ? "+" : ""}
          {priceDiff.toFixed(0)}% vs base
        </span>
      )}
    </div>
  );
}
