import { Router } from "express";
import { getAllEvents, getEventById, createEvent } from "../services/event-service.js";
import { requireApiKey } from "../middleware/auth.js";

const router = Router();

// GET /events - List all events with current pricing
router.get("/", async (_req, res, next) => {
  try {
    const eventsList = await getAllEvents();
    res.json(eventsList);
  } catch (err) {
    next(err);
  }
});

// GET /events/:id - Single event with full price breakdown
router.get("/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id!, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid event ID" });
      return;
    }

    const event = await getEventById(id);
    if (!event) {
      res.status(404).json({ error: "Event not found" });
      return;
    }

    res.json(event);
  } catch (err) {
    next(err);
  }
});

// POST /events - Create a new event (requires API key)
router.post("/", requireApiKey, async (req, res, next) => {
  try {
    const { name, description, venue, date, totalTickets, basePrice, floorPrice, ceilingPrice, pricingRules } = req.body;

    if (!name || !venue || !date || !totalTickets || !basePrice || !floorPrice || !ceilingPrice) {
      res.status(400).json({
        error: "Missing required fields: name, venue, date, totalTickets, basePrice, floorPrice, ceilingPrice",
      });
      return;
    }

    const event = await createEvent({
      name,
      description,
      venue,
      date,
      totalTickets,
      basePrice: parseFloat(basePrice),
      floorPrice: parseFloat(floorPrice),
      ceilingPrice: parseFloat(ceilingPrice),
      pricingRules,
    });

    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
});

export default router;
