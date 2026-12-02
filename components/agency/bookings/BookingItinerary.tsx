"use client";
import { FiDownload } from "react-icons/fi";
import type { ReactNode } from "react";
import { useApp } from "@/context/AppContext";
import type { AgencyBooking } from "@/lib/agency/types";
import { useAgency } from "../AgencyProvider";
import { AgencyButton } from "../ui/AgencyPrimitives";
import FlightSegmentsTable from "./FlightSegmentsTable";

export default function BookingItinerary({ booking }: { booking: AgencyBooking }) {
  const { lang } = useApp(); const ar = lang === "ar"; const { cancelledLegs } = useAgency();
  function importPnr() {
    const url = URL.createObjectURL(new Blob([`PNR: ${booking.pnr}\nBooking ID: ${booking.bookingId}\nTrip: KWI-GNY-KWI\nPassenger: ${booking.passenger}`], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = `${booking.pnr}-itinerary.txt`; link.click(); URL.revokeObjectURL(url);
  }
  return <div className="space-y-8 pt-2 sm:space-y-10">
    <dl className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-x-6 gap-y-7 lg:grid-cols-4">
      <ItineraryDetail label={ar ? "معرف الحجز" : "Booking ID"} value={booking.bookingId} />
      <ItineraryDetail label="PNR" value={booking.pnr} />
      <ItineraryDetail label={ar ? "حالة الحجز" : "Booking status"} value={<span className={booking.status === "Cancelled" ? "text-red-600" : "text-[#49B820]"}>{booking.status === "Cancelled" ? (ar ? "ملغي" : "Cancelled") : (ar ? "مؤكد" : "Confirmed")}</span>} />
      <ItineraryDetail label={ar ? "تاريخ الحجز" : "Booking date"} value="21 Oct 2025 22:19:03" />
    </dl>
    <dl className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-6 lg:grid-cols-4"><ItineraryDetail label={ar ? "وضع الحجز" : "Booking mode"} value={ar ? "أونلاين" : "Online"} /></dl>
    <div className="grid grid-cols-1 min-[360px]:grid-cols-2 items-end gap-x-6 gap-y-7 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto]">
      <dl><ItineraryDetail label={ar ? "الرحلة" : "Routing"} value="KWI-GNY-KWI" /></dl>
      <dl><ItineraryDetail label={ar ? "الركاب" : "Passengers"} value={ar ? "بالغ واحد" : "1 Adult"} /></dl>
      <dl><ItineraryDetail label={ar ? "النوع" : "Trip type"} value={ar ? "ذهاب وعودة" : "Round trip"} /></dl>
      <dl><ItineraryDetail label={ar ? "حجز عن طريق" : "Booked by"} value="Mahmoud Samir" /></dl>
      <AgencyButton onClick={importPnr} className="min-h-12 w-full text-sm min-[360px]:col-span-2 sm:w-auto sm:justify-self-start sm:text-base lg:col-span-1" dir="ltr"><FiDownload className="size-5" />Import PNR</AgencyButton>
    </div>
    <FlightSegmentsTable flightLabel="Import PNR" cancelled={cancelledLegs[booking.id] ?? []} />
  </div>;
}

function ItineraryDetail({ label, value }: { label: string; value: ReactNode }) {
  return <div className="min-w-0"><dt className="mb-3 text-sm text-[#A4A4A4] sm:text-base">{label}</dt><dd className="break-words text-sm font-semibold leading-6 text-[#161616] sm:text-base">{typeof value === "string" ? <bdi>{value}</bdi> : value}</dd></div>;
}
