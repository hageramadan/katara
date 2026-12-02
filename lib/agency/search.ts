import type { AgencyBooking, SearchValues } from "./types";

export function matchesBooking(booking: AgencyBooking, values: SearchValues): boolean {
  const includes = (value: string, query?: string) => !query || value.toLowerCase().includes(query.trim().toLowerCase());
  const date = values.dateType === "Service date" ? booking.serviceDate : booking.bookingDate;
  return includes(booking.tripId, values.tripId) && includes(booking.bookingId, values.bookingId)
    && includes(booking.service, values.service) && includes(booking.passenger, values.firstName)
    && includes(booking.passenger, values.lastName) && includes(booking.pnr, values.pnr)
    && includes(booking.payment, values.payment) && includes(booking.airline, values.airline)
    && includes(booking.airlinePnr, values.airlinePnr) && includes(booking.ticket, values.ticket)
    && includes(booking.ticketStatus, values.ticketStatus)
    && (!values.bookingStatus || booking.status === values.bookingStatus)
    && (!values.from || date >= values.from) && (!values.to || date <= values.to);
}

export function makeCsv(headers: string[], rows: string[][]): string {
  const cell = (value: string) => `"${(/^[=+@\-\t\r]/.test(value) ? "'" : "") + value.replace(/"/g, '""')}"`;
  return "\uFEFF" + [headers, ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
}
