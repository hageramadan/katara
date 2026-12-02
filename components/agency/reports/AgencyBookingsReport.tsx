"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { statementFields } from "@/lib/agency/data";
import { matchesBooking } from "@/lib/agency/search";
import { formatAgencyDate } from "@/lib/agency/format";
import type { AgencyBooking, SearchValues } from "@/lib/agency/types";
import { useAgency } from "../AgencyProvider";
import AccountSummary from "../AccountSummary";
import AgencyDataTable, { type AgencyColumn } from "../ui/AgencyDataTable";
import AgencySearchForm from "../ui/AgencySearchForm";
import { AgencyCard } from "../ui/AgencyPrimitives";

export default function AgencyBookingsReport({ bookingsPage = false }: { bookingsPage?: boolean }) {
  const { lang } = useApp(); const ar = lang === "ar";
  const router = useRouter(); const { bookings } = useAgency();
  const [search, setSearch] = useState<SearchValues>({});
  const columns: AgencyColumn<AgencyBooking>[] = [
    { key: "trip", label: "Trip ID", value: (row) => row.tripId, render: (row) => <Link href={`/agency/bookings/${row.id}`} onClick={(event) => event.stopPropagation()} className="font-medium hover:underline focus-visible:underline">{row.tripId}</Link> }, { key: "booking", label: "Booking ID", value: (row) => row.bookingId },
    { key: "service", label: "Service Type", value: (row) => row.service }, { key: "date", label: "Booking Date", value: (row) => formatAgencyDate(row.bookingDate) }, { key: "serviceDate", label: "Service Date", value: (row) => formatAgencyDate(row.serviceDate) },
    { key: "amount", label: "Booking Amount", value: (row) => row.amount }, { key: "paid", label: "Paid Amount", value: (row) => row.paid }, { key: "pending", label: "Pending Amount", value: (row) => row.pending },
    { key: "status", label: "Status", value: (row) => row.status, render: (row) => <span className={row.status === "Cancelled" ? "text-red-600" : "text-green-600"}>{row.status}</span> },
  ];
  return <div className="space-y-5"><h1 className="text-xl font-bold text-[#202124] sm:text-2xl">{bookingsPage ? (ar ? "حجوزات الطيران" : "Flight bookings") : (ar ? "بيان العميل" : "Client statement")}</h1>
    {!bookingsPage && <AccountSummary />}
    <AgencySearchForm fields={statementFields} onSearch={setSearch} />
    <AgencyCard><AgencyDataTable rows={bookings.filter((booking) => matchesBooking(booking, search))} columns={columns} tools onRowClick={(booking) => router.push(`/agency/bookings/${booking.id}`)} filename="client-statement" /></AgencyCard>
  </div>;
}
