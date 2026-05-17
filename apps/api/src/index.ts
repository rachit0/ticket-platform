import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { errorHandler } from "./middleware/error-handler.js";
import eventsRouter from "./routes/events.js";
import bookingsRouter from "./routes/bookings.js";
import analyticsRouter from "./routes/analytics.js";
import seedRouter from "./routes/seed.js";

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Routes
app.use("/events", eventsRouter);
app.use("/bookings", bookingsRouter);
app.use("/analytics", analyticsRouter);
app.use("/seed", seedRouter);

// Error handler
app.use(errorHandler);

const server = app.listen(config.port, () => {
  console.log(`API server running on port ${config.port}`);
});

export { app, server };
