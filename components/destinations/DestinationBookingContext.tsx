"use client";
import { createContext, useContext, useState, type ReactNode } from "react";
export type DestinationPassenger = { firstName: string; lastName: string; passport: string; nationality: string; email: string; phone: string };
type Booking = { destination: string; flightId: string; passenger: DestinationPassenger | null; reference: string | null; discount: number };
type BookingContext = {
  booking: Booking | null;
  selectFlight: (destination: string, flightId: string) => void;
  savePassenger: (destination: string, flightId: string, passenger: DestinationPassenger) => void;
  applyDiscount: (discount: number) => void;
  completePreview: () => void;
};
const Context = createContext<BookingContext | null>(null);
export function DestinationBookingProvider({ children }: { children: ReactNode }) {
  const [booking, setBooking] = useState<Booking | null>(null);
  return <Context.Provider value={{
    booking,
    selectFlight: (destination, flightId) => setBooking({ destination, flightId, passenger: null, reference: null, discount: 0 }),
    savePassenger: (destination, flightId, passenger) => setBooking(current => ({ destination, flightId, passenger, reference: null, discount: current?.destination === destination ? current.discount : 0 })),
    applyDiscount: discount => setBooking(current => current ? { ...current, discount } : current),
    completePreview: () => setBooking(current => current?.passenger ? { ...current, reference: current.reference ?? `KG-${Math.floor(100000 + Math.random() * 900000)}` } : current),
  }}>{children}</Context.Provider>;
}
export function useDestinationBooking() {
  const context = useContext(Context);
  if (!context) throw new Error("Missing destination booking provider");
  return context;
}
