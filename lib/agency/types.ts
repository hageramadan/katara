export type AgencyUser = { id: string; name: string; email: string; phone: string; country: string; city: string; role: string; markup: string; active: boolean };
export type AgencyBooking = { id: string; tripId: string; bookingId: string; passenger: string; service: string; bookingDate: string; serviceDate: string; amount: string; paid: string; pending: string; status: "Confirmed" | "Cancelled"; pnr: string; payment: string; airline: string; airlinePnr: string; ticket: string; ticketStatus: string };
export type BookingTab = "itinerary" | "passengers" | "cost" | "payment" | "documents";
export type SearchField = { key: string; ar: string; en: string; type?: "date" | "select"; options?: string[] };
export type SearchValues = Record<string, string>;
