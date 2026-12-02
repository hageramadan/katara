"use client";
import { useApp } from "@/context/AppContext";
import type { AgencyBooking } from "@/lib/agency/types";
import { DetailGrid } from "../ui/AgencyPrimitives";
import AgencyDataTable from "../ui/AgencyDataTable";

export default function BookingPayment({ booking }: { booking: AgencyBooking }) {
  const { lang } = useApp(); const ar = lang === "ar";
  return <div className="space-y-6"><DetailGrid items={[{ label: ar ? "إجمالي المبلغ المستحق" : "Total amount due", value: "KWD 122.800" }, { label: ar ? "المبلغ المستلم" : "Amount received", value: "KWD 122.800" }, { label: ar ? "المبلغ المستحق" : "Outstanding amount", value: "KWD 0.000" }]} />
    <AgencyDataTable rows={[{ id: "payment-1" }, { id: "payment-2" }]} columns={[["Booking ID", booking.bookingId], ["Agency Net", "KWD 122.800"], ["Invoice number", "INV-eca4a142-9c08-4f99-ac4d-f33e7b5a8a8b"], ["Payment Mode", "Tap"], ["Payment Txn ID", "2510211022312432310"], ["Payment Date", "21 Oct 2025"], ["Payment Amount", "KWD 122.800"]].map(([label, value]) => ({ key: label, label, value: () => value }))} />
  </div>;
}
