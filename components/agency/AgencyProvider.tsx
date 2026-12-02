"use client";
import { createContext, useContext, useState, type ReactNode } from "react";
import { initialAgencyBookings, initialAgencyUsers } from "@/lib/agency/data";
import type { AgencyUser } from "@/lib/agency/types";

function useAgencyState() {
  const [users, setUsers] = useState(initialAgencyUsers);
  const [bookings, setBookings] = useState(initialAgencyBookings);
  const [voidedTickets, setVoidedTickets] = useState<string[]>([]);
  const [cancelledLegs, setCancelledLegs] = useState<Record<string, string[]>>({});
  return {
    users, bookings, voidedTickets, cancelledLegs,
    saveUser: (user: AgencyUser) => setUsers((current) => current.some((item) => item.id === user.id) ? current.map((item) => item.id === user.id ? user : item) : [user, ...current]),
    toggleUser: (id: string) => setUsers((current) => current.map((user) => user.id === id ? { ...user, active: !user.active } : user)),
    cancelBooking: (id: string, legs: string[]) => {
      const next = [...new Set([...(cancelledLegs[id] ?? []), ...legs])];
      setCancelledLegs((current) => ({ ...current, [id]: next }));
      if (next.length === 3) setBookings((current) => current.map((booking) => booking.id === id ? { ...booking, status: "Cancelled" } : booking));
    },
    voidTickets: (ids: string[]) => {
      const next = [...new Set([...voidedTickets, ...ids])];
      setVoidedTickets(next);
      setBookings((current) => current.map((booking) => next.includes(`${booking.id}:${booking.ticket}`) ? { ...booking, ticketStatus: "Void" } : booking));
    },
  };
}
const AgencyContext = createContext<ReturnType<typeof useAgencyState> | null>(null);
export function AgencyProvider({ children }: { children: ReactNode }) {
  const value = useAgencyState();
  return <AgencyContext.Provider value={value}>{children}</AgencyContext.Provider>;
}
export function useAgency() {
  const value = useContext(AgencyContext);
  if (!value) throw new Error("AgencyProvider is required");
  return value;
}
