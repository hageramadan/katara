"use client";
import { useApp } from "@/context/AppContext";
import { passengers } from "@/lib/agency/data";
import type { AgencyBooking } from "@/lib/agency/types";
import { DetailGrid } from "../ui/AgencyPrimitives";
import AgencyDataTable, { type AgencyColumn } from "../ui/AgencyDataTable";

export default function BookingCost({ booking }: { booking: AgencyBooking }) {
  const { lang } = useApp(); const ar = lang === "ar";
  const columns: AgencyColumn<(typeof passengers)[number]>[] = [
    { key: "type", label: "Pax Type", value: (row) => row.type }, { key: "name", label: "Name", value: (row) => row.name },
    ...[["Base Fare", "49.000"], ["Taxes", "73.750"], ["Trans. Fee", "0.000"], ["Discount", "0.000"], ["Commission", "0.000"], ["VAT", "0.000"], ["Agency Net", "122.750"], ["A. User Markup", "122.750"], ["Booking Total", "122.750"]].map(([label, value]) => ({ key: label, label, value: () => value })),
  ];
  return <div className="space-y-6"><DetailGrid columns={5} items={[
    { label: ar ? "معرف الحجز" : "Booking ID", value: booking.bookingId }, { label: ar ? "النوع" : "Type", value: ar ? "رحلة ذهاب وعودة" : "Round trip" }, { label: ar ? "العملة" : "Currency", value: "KWD" }, { label: ar ? "الركاب" : "Passengers", value: ar ? "1 بالغ" : "1 Adult" }, { label: ar ? "مكتب زائد" : "Office markup", value: "KWD 0.00" },
    { label: ar ? "رقم الفاتورة" : "Invoice number", value: "INV-eca4a142-9c08-4f99-ac4d-f33e7b5a8a8b" }, { label: ar ? "رسوم PG" : "PG fees", value: "KWD 0.00" },
  ]} /><div className="border-t border-[#ECEEF2] pt-6"><DetailGrid columns={5} items={[{ label: ar ? "الرحلة" : "Routing", value: "KWI-GNY-KWI" }, { label: ar ? "نوع الاسترداد" : "Refund type", value: ar ? "غير قابل للاسترداد" : "Non-refundable" }, { label: "TMC adjustment", value: "KWD 0.050" }, { label: ar ? "أرباح الوكالة" : "Agency earnings", value: "KWD 122.800" }, { label: ar ? "مجموع الحجز" : "Booking total", value: "KWD 122.800" }]} /></div><AgencyDataTable rows={passengers.slice(0, 2)} columns={columns} /></div>;
}
