import type { AgencyBooking, AgencyUser, SearchField } from "./types";

export const account = { agency: "FL Mahmoud Samir", code: "PL/JY/1194", agencyCode: "A000001735", company: "Al Kazemi Travel Company", entity: "Al Kazemi Travel Branch", wallet: "KWD 0.000", credit: "KWD 0.000", outstanding: "KWD 0.000" };
export const initialAgencyUsers: AgencyUser[] = Array.from({ length: 48 }, (_, index) => ({ id: `250204115138394${893 + index}`, name: index % 3 === 1 ? "Mahmoud Samir" : "Moataz Elrawy", email: index % 3 === 1 ? "mahmoud@example.com" : "moataz@example.com", phone: "1068622014", country: "مصر", city: "القاهرة", role: "Agency User", markup: "Standard", active: index !== 1 }));
export const initialAgencyBookings: AgencyBooking[] = Array.from({ length: 48 }, (_, index) => ({ id: `booking-${index + 1}`, tripId: `R1-ABY-${2545 + index}`, bookingId: `2510212219032854${495 + index}`, passenger: index % 3 === 1 ? "Mr Mohammed Al Enazi" : "Mr HUSAIN ALJUDAI", service: "Flight", bookingDate: "2025-10-13", serviceDate: "2025-11-03", amount: "34.700", paid: "34.700", pending: "0.000", status: "Confirmed", pnr: "8SA6P3", payment: "Tap", airline: "Qatar Airways", airlinePnr: "VQQUAF", ticket: "2353580634118", ticketStatus: "Ticketed" }));
export const passengers = Array.from({ length: 3 }, (_, index) => ({ id: `passenger-${index + 1}`, name: index === 1 ? "Mr Mohammed Al Enazi" : "Mr HUSAIN ALJUDAI", ticket: `2353580634${118 + index}`, route: "KWI-GNY / GNY-KWI", type: "Adult" }));
export const flightLegs = [
  { id: "leg-1", flight: "TK-773", departure: "KWI", arrival: "IST", date: "26 Oct 2025 01:45", pnr: "VQQUAF", cabin: "Economy", status: "Confirmed" },
  { id: "leg-2", flight: "TK-144", departure: "IST", arrival: "GNY", date: "26 Oct 2025 06:20", pnr: "VQQUAF", cabin: "Economy", status: "Confirmed" },
  { id: "leg-3", flight: "TK-774", departure: "GNY", arrival: "KWI", date: "03 Nov 2025 21:10", pnr: "VQQUAF", cabin: "Economy", status: "Confirmed" },
];
export const statementFields: SearchField[] = [
  { key: "tripId", ar: "معرف الرحلة", en: "Trip ID" }, { key: "bookingId", ar: "معرف الحجز", en: "Booking ID" },
  { key: "service", ar: "المنتج", en: "Product", type: "select", options: ["Flight", "Hotel"] },
  { key: "payment", ar: "طريقة الدفع", en: "Payment method", type: "select", options: ["Wallet", "Tap", "Credit"] },
  { key: "dateType", ar: "نوع التاريخ", en: "Date type", type: "select", options: ["Booking date", "Service date"] },
  { key: "from", ar: "التاريخ من", en: "Date from", type: "date" }, { key: "to", ar: "التاريخ إلى", en: "Date to", type: "date" },
];
export const transferFields: SearchField[] = [
  { key: "tripId", ar: "معرف الرحلة", en: "Trip ID" }, { key: "firstName", ar: "الاسم الأول Pax", en: "Pax first name" }, { key: "lastName", ar: "الاسم الأخير Pax", en: "Pax last name" },
  { key: "bookingStatus", ar: "حالة الحجز", en: "Booking status", type: "select", options: ["Confirmed", "On Hold", "Cancelled"] },
  { key: "ticket", ar: "رقم التذكرة", en: "Ticket number" }, { key: "ticketStatus", ar: "حالة التذكرة", en: "Ticket status", type: "select", options: ["Ticketed", "Void"] },
  { key: "airline", ar: "شركة الطيران", en: "Airline", type: "select", options: ["Qatar Airways", "Turkish Airlines"] }, { key: "pnr", ar: "مزود PNR", en: "Provider PNR" }, { key: "airlinePnr", ar: "معرف الطيران PNR", en: "Airline PNR" },
  { key: "dateType", ar: "نوع التاريخ", en: "Date type", type: "select", options: ["Booking date", "Service date"] }, { key: "from", ar: "التاريخ من", en: "Date from", type: "date" }, { key: "to", ar: "التاريخ إلى", en: "Date to", type: "date" },
];
