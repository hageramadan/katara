"use client";
import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import type { BookingTab } from "@/lib/agency/types";
import { useAgency } from "../AgencyProvider";
import { AgencyButton, AgencyCard } from "../ui/AgencyPrimitives";
import BookingSummary from "./BookingSummary";
import BookingItinerary from "./BookingItinerary";
import BookingPassengers from "./BookingPassengers";
import BookingCost from "./BookingCost";
import BookingPayment from "./BookingPayment";
import BookingDocuments from "./BookingDocuments";
import BookingCancellation from "./BookingCancellation";

const tabs: { id: BookingTab; ar: string; en: string }[] = [ { id: "itinerary", ar: "مسار الرحلة", en: "Itinerary" }, { id: "passengers", ar: "الركاب", en: "Passengers" }, { id: "cost", ar: "التكلفة", en: "Cost" }, { id: "payment", ar: "الدفع", en: "Payment" }, { id: "documents", ar: "المستندات", en: "Documents" } ];
export default function AgencyBookingDetails({ bookingId }: { bookingId: string }) {
  const { lang } = useApp(); const ar = lang === "ar"; const { bookings } = useAgency();
  const booking = bookings.find((item) => item.id === bookingId);
  const [tab, setTab] = useState<BookingTab>("itinerary"); const [cancelOpen, setCancelOpen] = useState(false);
  if (!booking) return <AgencyCard title={ar ? "الحجز غير موجود" : "Booking not found"}><Link href="/agency/bookings" className="text-sm underline">{ar ? "العودة للحجوزات" : "Back to bookings"}</Link></AgencyCard>;
  return <div className="space-y-5"><BookingSummary booking={booking} /><AgencyCard>
    <div className="-mx-4 mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-[#ECEEF2] px-4 pb-5 sm:-mx-6 sm:px-6">
      <div role="group" aria-label={ar ? "تفاصيل الحجز" : "Booking details"} className="grid w-full min-w-0 grid-cols-2 gap-2 sm:flex sm:w-auto sm:max-w-full sm:overflow-x-auto sm:pb-1">{tabs.map((item) => <button key={item.id} type="button" aria-pressed={tab === item.id} onClick={() => setTab(item.id)} className={`min-h-11 min-w-0 rounded-lg border px-3 py-2 text-sm last:col-span-2 sm:min-h-12 sm:shrink-0 sm:px-6 sm:text-base ${tab === item.id ? "border-[#393F79] font-semibold text-[#11154F]" : "border-[#ECEEF2] text-[#9C9FA8] hover:bg-[#F3FBFC]"}`}>{item[lang]}</button>)}</div>
      {tab === "itinerary" && <AgencyButton className="min-h-12 w-full text-sm sm:w-auto sm:min-w-36 sm:text-base" disabled={booking.status === "Cancelled"} onClick={() => setCancelOpen(true)}>{ar ? "إلغاء PNR" : "Cancel PNR"}</AgencyButton>}
      {tab === "passengers" && <Link href={`/agency/bookings/${booking.id}/void`} className="w-full rounded-md bg-[#11154F] px-6 py-3 text-center text-sm font-semibold text-white sm:w-auto">Void</Link>}
    </div>
    {tab === "itinerary" && <BookingItinerary booking={booking} />}{tab === "passengers" && <BookingPassengers booking={booking} />}{tab === "cost" && <BookingCost booking={booking} />}{tab === "payment" && <BookingPayment booking={booking} />}{tab === "documents" && <BookingDocuments booking={booking} />}
  </AgencyCard>{cancelOpen && <BookingCancellation bookingId={booking.id} open onClose={() => setCancelOpen(false)} />}</div>;
}
