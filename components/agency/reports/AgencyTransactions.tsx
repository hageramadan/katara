"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { transferFields } from "@/lib/agency/data";
import { matchesBooking } from "@/lib/agency/search";
import type { AgencyBooking, SearchValues } from "@/lib/agency/types";
import { useAgency } from "../AgencyProvider";
import AgencySearchForm from "../ui/AgencySearchForm";
import AgencyDataTable, { type AgencyColumn } from "../ui/AgencyDataTable";
import { AgencyCard } from "../ui/AgencyPrimitives";

export default function AgencyTransactions() {
  const { lang } = useApp(); const ar = lang === "ar"; const router = useRouter();
  const { bookings } = useAgency(); const [filters, setFilters] = useState<SearchValues>({});
  const [checked, setChecked] = useState(["ticket", "pay", "barcode", "more"]);
  const columns: AgencyColumn<AgencyBooking>[] = [
    { key: "trip", label: "Trip ID", value: (row) => row.tripId, render: (row) => <Link href={`/agency/bookings/${row.id}`} onClick={(event) => event.stopPropagation()} className="font-medium hover:underline focus-visible:underline">{row.tripId}</Link> }, { key: "booking", label: "Booking ID", value: (row) => row.bookingId },
    { key: "date", label: "Booking Date", value: (row) => `${row.bookingDate} 09:43:12` }, { key: "action", label: "Action Type", value: () => "Sale" }, { key: "status", label: "Booking Status", value: (row) => row.status },
    { key: "pax", label: "Pax Type", value: () => "Adult" }, { key: "title", label: "Title", value: () => "Mr" }, { key: "name", label: "Passenger Name", value: (row) => row.passenger }, { key: "pnr", label: "PNR", value: (row) => row.pnr },
  ];
  return <div className="space-y-5"><h1 className="text-xl font-bold sm:text-2xl">{ar ? "تحويلات الطيران" : "Flight transactions"}</h1>
    <AgencySearchForm fields={transferFields} onSearch={setFilters} extra={<div className="flex flex-wrap gap-x-8 gap-y-3">{[{ key: "ticket", ar: "التذكرة", en: "Ticket" }, { key: "pay", ar: "الدفع عند الشركة", en: "Pay at company" }, { key: "barcode", ar: "باركود", en: "Barcode" }, { key: "more", ar: "المزيد من الفلاتر", en: "More filters" }].map((option) => <label key={option.key} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={checked.includes(option.key)} onChange={() => setChecked((current) => current.includes(option.key) ? current.filter((key) => key !== option.key) : [...current, option.key])} className="size-4 accent-[#11154F]" />{option[lang]}</label>)}</div>} />
    <AgencyCard><AgencyDataTable rows={bookings.filter((booking) => matchesBooking(booking, filters))} columns={columns} tools onRowClick={(booking) => router.push(`/agency/bookings/${booking.id}`)} filename="flight-transactions" /></AgencyCard>
  </div>;
}
