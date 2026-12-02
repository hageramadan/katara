"use client";
import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { passengers } from "@/lib/agency/data";
import type { AgencyBooking } from "@/lib/agency/types";
import { useAgency } from "../AgencyProvider";
import AgencyDataTable, { type AgencyColumn } from "../ui/AgencyDataTable";
import AgencyDialog from "../ui/AgencyDialog";
import { AgencyButton, DetailGrid } from "../ui/AgencyPrimitives";

export default function BookingPassengers({ booking }: { booking: AgencyBooking }) {
  const { lang } = useApp(); const ar = lang === "ar"; const { voidedTickets } = useAgency();
  const [selected, setSelected] = useState<(typeof passengers)[number] | null>(null);
  const columns: AgencyColumn<(typeof passengers)[number]>[] = [
    { key: "booking", label: "Booking ID", value: () => booking.bookingId }, { key: "routing", label: "Routing", value: (row) => row.route, render: (row) => <span className="whitespace-pre-line">{row.route.replace(" / ", "\n")}</span> }, { key: "type", label: "Pax Type", value: (row) => row.type }, { key: "name", label: "Name", value: (row) => row.name }, { key: "ticket", label: "Ticket Number", value: (row) => row.ticket },
    { key: "status", label: "Ticket Status", value: (row) => voidedTickets.includes(`${booking.id}:${row.ticket}`) ? "Void" : "Ticketed", render: (row) => <span className={voidedTickets.includes(`${booking.id}:${row.ticket}`) ? "text-red-600" : ""}>{voidedTickets.includes(`${booking.id}:${row.ticket}`) ? "Void" : "Ticketed"}</span> }, { key: "ssr", label: "SSR Check", value: () => "Done" }, { key: "view", label: "SSR Details", value: () => "", render: (row) => <AgencyButton className="min-h-8! px-3! py-1! text-xs!" onClick={() => setSelected(row)}>{ar ? "مشاهدة" : "View"}</AgencyButton> },
  ];
  return <><AgencyDataTable rows={passengers} columns={columns} /><AgencyDialog open={Boolean(selected)} onClose={() => setSelected(null)} title={ar ? "تفاصيل الراكب" : "Passenger details"}>{selected && <DetailGrid items={[{ label: ar ? "الاسم" : "Name", value: selected.name }, { label: ar ? "التذكرة" : "Ticket", value: selected.ticket }, { label: "SSR", value: "Checked · Done" }, { label: ar ? "المسار" : "Routing", value: selected.route }, { label: ar ? "الأمتعة" : "Baggage", value: "45 KG" }, { label: ar ? "الوجبات" : "Meal", value: ar ? "وجبة عادية" : "Standard meal" }]} />}</AgencyDialog></>;
}
