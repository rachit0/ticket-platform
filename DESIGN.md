# Design Document

## Pricing Algorithm

The dynamic pricing engine uses a **weighted additive model**. Three independent pricing rules each calculate an adjustment factor (0% to 50%), and these are combined using configurable weights:

```
finalPrice = basePrice * (1 + Σ(weight_i * adjustment_i))
finalPrice = clamp(finalPrice, floorPrice, ceilingPrice)
```

**Time-Based Rule** increases prices as the event date approaches (0% for 30+ days, up to +50% for day-of events). **Demand-Based Rule** reacts to booking velocity, checking how many bookings occurred in the last hour (0% for <=5, up to +25% for 20+). **Inventory-Based Rule** applies scarcity pricing based on remaining ticket percentage (0% for 50%+ remaining, up to +40% for <10% remaining).

Each rule is implemented as a pure function, making it deterministic and easily testable without database dependencies. The weights (defaulting to 0.4/0.3/0.3 for time/demand/inventory) are configurable via environment variables, and can also be overridden per-event through the `pricingRules` JSON column. This allows event organizers to emphasize different factors for different event types.

## Concurrency Control

Overselling is prevented using PostgreSQL's `SELECT ... FOR UPDATE` row-level locking within a transaction. When a booking request arrives:

1. A transaction begins
2. The event row is locked with `SELECT ... FOR UPDATE`
3. Available tickets are checked against the requested quantity
4. If sufficient, the event's `bookedTickets` count and `currentPrice` are updated
5. A booking record is inserted
6. The transaction commits

Any concurrent transaction attempting to modify the same event row will wait until the lock is released. This guarantees that ticket counts are never inconsistent, and at most one transaction can decrement availability at a time. The approach was chosen over application-level locking (e.g., Redis distributed locks) because it leverages the database's built-in ACID guarantees with no additional infrastructure complexity.

## Monorepo Architecture

The `@repo/database` package serves as the single source of truth for database schema and client connection. Both the API server and the seed script import from this shared package, ensuring schema consistency. Turborepo orchestrates builds so that the database package is always compiled before dependent apps.

## Trade-offs

- **Polling over WebSockets**: The frontend polls for price updates every 30 seconds. WebSockets would provide real-time updates but add significant complexity. Polling is adequate for this use case since price changes are infrequent.
- **Redis caching with graceful fallback**: If Redis is unavailable, the API continues to function by hitting the database directly. This avoids a hard dependency on Redis while still benefiting from caching when available.
- **Simple API key auth**: A hardcoded API key secures admin routes. A production system would use JWT or OAuth, but this meets the assignment scope.
- **Decimal stored as string**: Drizzle ORM returns PostgreSQL `decimal` columns as strings. We parse to `number` at the service layer. For a financial system, a library like `decimal.js` would be more appropriate to avoid floating-point precision issues.

## Future Improvements

- **WebSocket connections** for real-time price updates on the event detail page
- **Message queue** (e.g., BullMQ) for high-traffic booking processing
- **Rate limiting** to prevent abuse of the booking endpoint
- **Ticket tiers** with separate pricing rules per tier
- **Price history table** to track price changes over time independently of bookings
