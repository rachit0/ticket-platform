"use client";

import { useState, useEffect } from "react";
import { BookingForm } from "../../components/booking-form";

interface EventBookingFormProps {
  eventId: number;
  currentPrice: number;
  availableTickets: number;
  eventName: string;
}

export function EventBookingForm({
  eventId,
  currentPrice: initialPrice,
  availableTickets: initialAvailable,
  eventName,
}: EventBookingFormProps) {
  const [currentPrice, setCurrentPrice] = useState(initialPrice);
  const [availableTickets, setAvailableTickets] = useState(initialAvailable);

  // Poll for price updates every 30 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const apiUrl =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
        const res = await fetch(`${apiUrl}/events/${eventId}`);
        if (res.ok) {
          const data = await res.json();
          setCurrentPrice(data.currentPrice);
          setAvailableTickets(data.availableTickets);
        }
      } catch {
        // Silently fail on polling errors
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [eventId]);

  return (
    <BookingForm
      eventId={eventId}
      currentPrice={currentPrice}
      availableTickets={availableTickets}
      eventName={eventName}
    />
  );
}
