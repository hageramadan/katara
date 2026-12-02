"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import toast from "react-hot-toast";
import { useApp } from "@/context/AppContext";
import { passengers } from "@/lib/agency/data";
import { useAgency } from "../AgencyProvider";
import { AgencyButton, AgencyCard, AgencyField } from "../ui/AgencyPrimitives";
import AgencyDataTable from "../ui/AgencyDataTable";

export default function BookingVoid({ bookingId }: { bookingId: string }) {
  const { lang } = useApp(); const ar = lang === "ar"; const router = useRouter();
  const { bookings, voidedTickets, voidTickets } = useAgency(); const booking = bookings.find((item) => item.id === bookingId);
  const available = passengers.filter((passenger) => !voidedTickets.includes(`${bookingId}:${passenger.ticket}`));
  const [selected, setSelected] = useState(available.map((passenger) => passenger.ticket));
  if (!booking) return <AgencyCard title={ar ? "الحجز غير موجود" : "Booking not found"}><Link href="/agency/bookings">{ar ? "العودة" : "Back"}</Link></AgencyCard>;
  return <AgencyCard><div className="mb-7 border-b border-[#ECEEF2] pb-5"><Link href={`/agency/bookings/${bookingId}`} className="inline-flex items-center gap-2 text-base font-bold">{ar ? <FiArrowRight /> : <FiArrowLeft />}Void</Link></div>
    <div className="space-y-6"><AgencyField label={ar ? "معرف الرحلة" : "Booking ID"} value={booking.bookingId} readOnly />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={available.length > 0 && available.every((passenger) => selected.includes(passenger.ticket))} disabled={!available.length} onChange={(event) => setSelected(event.target.checked ? available.map((passenger) => passenger.ticket) : [])} className="size-4 accent-[#11154F]" />{ar ? "تحديد الكل" : "Select all"}</label>
      <AgencyDataTable rows={passengers} columns={[
        { key: "select", label: "", value: () => "", render: (row) => <input type="checkbox" checked={selected.includes(row.ticket)} disabled={voidedTickets.includes(`${bookingId}:${row.ticket}`)} onChange={() => setSelected((current) => current.includes(row.ticket) ? current.filter((ticket) => ticket !== row.ticket) : [...current, row.ticket])} aria-label={`${ar ? "تحديد التذكرة" : "Select ticket"} ${row.ticket}`} className="size-4 accent-[#11154F]" /> },
        { key: "id", label: "Booking ID", value: () => booking.bookingId }, { key: "routing", label: "Routing", value: (row) => row.route }, { key: "type", label: "Pax Type", value: (row) => row.type }, { key: "name", label: "Name", value: (row) => row.name }, { key: "ticket", label: "Ticket Number", value: (row) => row.ticket }, { key: "status", label: "Ticket Status", value: (row) => voidedTickets.includes(`${bookingId}:${row.ticket}`) ? "Void" : "Ticketed" },
      ]} />
      <div className="flex justify-end"><AgencyButton disabled={!selected.length} onClick={() => { voidTickets(selected.map((ticket) => `${bookingId}:${ticket}`)); toast.success(ar ? "تم تنفيذ Void للتذاكر المحددة داخل المعاينة" : "Selected tickets voided in this preview"); router.push(`/agency/bookings/${bookingId}`); }}>Void Now</AgencyButton></div>
    </div>
  </AgencyCard>;
}
