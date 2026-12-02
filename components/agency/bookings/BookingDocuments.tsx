"use client";
import { useState } from "react";
import { FiMail, FiPrinter } from "react-icons/fi";
import toast from "react-hot-toast";
import { useApp } from "@/context/AppContext";
import type { AgencyBooking } from "@/lib/agency/types";
import { passengers } from "@/lib/agency/data";
import AgencyDataTable from "../ui/AgencyDataTable";
import AgencyDialog from "../ui/AgencyDialog";
import { AgencyButton, AgencyField } from "../ui/AgencyPrimitives";

export default function BookingDocuments({ booking }: { booking: AgencyBooking }) {
  const { lang } = useApp(); const ar = lang === "ar"; const [emailOpen, setEmailOpen] = useState(false); const [email, setEmail] = useState("");
  const documents = [{ id: "itinerary", type: "Itinerary", number: booking.tripId }, ...passengers.slice(0, 2).map((passenger) => ({ id: passenger.id, type: "E-ticket", number: passenger.ticket }))];
  return <><AgencyDataTable rows={documents} columns={[{ key: "type", label: "Document Type", value: (row) => row.type }, { key: "booking", label: "Booking ID", value: () => booking.bookingId }, { key: "number", label: "Document Number", value: (row) => row.number }, { key: "issued", label: "Issued on", value: () => "21 Oct 2025 22:19:03" }, { key: "action", label: "Action", value: () => "", render: (row) => <div className="flex gap-2"><button type="button" aria-label={`${ar ? "إرسال بالبريد" : "Email"} ${row.type}`} onClick={() => setEmailOpen(true)} className="grid min-h-8 w-12 place-items-center rounded bg-[#D3F7F9] text-[#11154F]"><FiMail /></button><button type="button" aria-label={`${ar ? "طباعة" : "Print"} ${row.type}`} onClick={() => window.print()} className="grid min-h-8 w-12 place-items-center rounded bg-[#D3F7F9] text-[#11154F]"><FiPrinter /></button></div> }]} />
    <AgencyDialog open={emailOpen} onClose={() => setEmailOpen(false)} title={ar ? "إرسال المستند" : "Email document"}><form className="space-y-5" onSubmit={(event) => { event.preventDefault(); setEmailOpen(false); setEmail(""); toast.success(ar ? "تمت معاينة الإرسال؛ لم يتم إرسال بريد فعلي" : "Email preview completed; no email was sent"); }}><AgencyField label={ar ? "البريد الإلكتروني" : "Email address"} type="email" required value={email} onChange={(event) => setEmail(event.target.value)} /><AgencyButton type="submit">{ar ? "إرسال" : "Send"}</AgencyButton></form></AgencyDialog>
  </>;
}
