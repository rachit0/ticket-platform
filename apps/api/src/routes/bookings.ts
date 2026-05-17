import { Router } from "express";
import { createBooking, getBookings, BookingError } from "../services/booking-service.js";

const router = Router();

// POST /bookings - Book tickets (concurrency-safe)
router.post("/", async (req, res, next) => {
  try {
    const { eventId, userEmail, quantity } = req.body;

    if (!eventId || !userEmail || !quantity) {
      res.status(400).json({
        error: "Missing required fields: eventId, userEmail, quantity",
      });
      return;
    }

    const result = await createBooking({
      eventId: parseInt(eventId, 10),
      userEmail,
      quantity: parseInt(quantity, 10),
    });

    res.status(201).json(result);
  } catch (err) {
    if (err instanceof BookingError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    next(err);
  }
});

// GET /bookings - Filter by eventId or email
router.get("/", async (req, res, next) => {
  try {
    const eventId = req.query.eventId
      ? parseInt(req.query.eventId as string, 10)
      : undefined;
    const email = req.query.email as string | undefined;

    const bookingsList = await getBookings({ eventId, email });
    res.json(bookingsList);
  } catch (err) {
    next(err);
  }
});

export default router;
