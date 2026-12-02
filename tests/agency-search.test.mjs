import assert from "node:assert/strict";
import test from "node:test";
import { loadProjectModule } from "./helpers/load-project-module.mjs";

const { matchesBooking, makeCsv } = loadProjectModule("lib/agency/search.ts");
const { initialAgencyBookings } = loadProjectModule("lib/agency/data.ts");
const booking = initialAgencyBookings[0];

test("agency search combines IDs, names, product and booking date filters", () => {
  assert.equal(matchesBooking(booking, { tripId: "r1-aby", firstName: "husain", service: "Flight", from: "2025-10-01", to: "2025-10-31" }), true);
  for (const values of [{ bookingId: "missing" }, { service: "Hotel" }, { from: "2025-11-01" }, { to: "2025-01-01" }, { bookingStatus: "Cancelled" }]) assert.equal(matchesBooking(booking, values), false);
  assert.equal(matchesBooking(booking, { dateType: "Service date", from: "2025-11-01", to: "2025-11-10" }), true);
});
test("transaction filters use actual payment, airline, PNR and ticket values", () => {
  assert.equal(matchesBooking(booking, { payment: "Tap", airline: "Qatar Airways", airlinePnr: "VQQUAF", ticket: "0634118", ticketStatus: "Ticketed" }), true);
  for (const values of [{ payment: "Wallet" }, { airline: "Turkish Airlines" }, { airlinePnr: "unknown" }, { ticket: "missing" }, { ticketStatus: "Void" }]) assert.equal(matchesBooking(booking, values), false);
});
test("CSV exports preserve quoted fields, Unicode and line breaks and neutralize formulas", () => {
  const csv = makeCsv(["Name", "Value"], [['محمد, "أحمد"', "=1+1"], ["Line\nbreak", "+965"]]);
  assert.ok(csv.startsWith("\uFEFF"));
  assert.ok(csv.includes('"محمد, ""أحمد"""'));
  assert.ok(csv.includes('"\'=1+1"'));
  assert.ok(csv.includes('"Line\nbreak"'));
  assert.ok(csv.includes('"\'+965"'));
});
