# TicketFlow - Dynamic Event Ticketing Platform

A full-stack event ticketing platform with intelligent dynamic pricing. Ticket prices adjust automatically based on time until event, booking velocity, and remaining inventory.

## Prerequisites

- **Node.js** >= 18
- **pnpm** >= 9.0.0 (`npm install -g pnpm`)
- **Docker** & **Docker Compose** (for PostgreSQL and Redis)

## Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Start PostgreSQL and Redis
docker-compose up -d

# 3. Push database schema
pnpm --filter @repo/database db:push

# 4. Seed sample data
pnpm --filter @repo/database db:seed

# 5. Start the development servers
pnpm dev
```

The API will be available at **http://localhost:3001** and the web app at **http://localhost:3000**.

## Running Tests

```bash
# Run all API tests
pnpm --filter api test

# Run tests with coverage report
pnpm --filter api test:coverage

# Run tests in watch mode
pnpm --filter api test:watch
```

The integration and concurrency tests require PostgreSQL to be running.

## Environment Variables

### API (`apps/api/.env`)

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://ticketing:ticketing_pass@localhost:5432/ticketing_db` |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` |
| `API_KEY` | API key for admin routes (POST /events) | `ticketing-api-key-2025` |
| `PORT` | API server port | `3001` |
| `NODE_ENV` | Environment | `development` |
| `PRICING_WEIGHT_TIME` | Weight for time-based pricing rule (0-1) | `0.4` |
| `PRICING_WEIGHT_DEMAND` | Weight for demand-based pricing rule (0-1) | `0.3` |
| `PRICING_WEIGHT_INVENTORY` | Weight for inventory-based pricing rule (0-1) | `0.3` |

### Database (`packages/database/.env`)

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://ticketing:ticketing_pass@localhost:5432/ticketing_db` |

### Web (`apps/web/.env`)

| Variable | Description | Default |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | API base URL | `http://localhost:3001` |

## API Endpoints

### Events

- `GET /events` - List all events with current dynamic pricing
- `GET /events/:id` - Get event details with full price breakdown
- `POST /events` - Create a new event (requires `x-api-key` header)

### Bookings

- `POST /bookings` - Book tickets `{ eventId, userEmail, quantity }`
- `GET /bookings?eventId=X` - List bookings for an event
- `GET /bookings?email=X` - List bookings by user email

### Analytics

- `GET /analytics/events/:id` - Event metrics (sold, revenue, avg price)
- `GET /analytics/summary` - System-wide summary

### Development

- `POST /seed` - Seed database with sample events and bookings
- `GET /health` - Health check

## Architecture

```
ticketing-platform-monorepo/
├── apps/
│   ├── api/          # Express.js REST API (port 3001)
│   └── web/          # Next.js 15 frontend (port 3000)
├── packages/
│   ├── database/     # Drizzle ORM schema, client, seed
│   ├── ui/           # Shared React components
│   ├── eslint-config/
│   └── typescript-config/
├── docker-compose.yml
└── turbo.json
```

The monorepo uses **Turborepo** for build orchestration and **pnpm workspaces** for dependency management. The `@repo/database` package is shared between the API and seed scripts.
