"use client";
import Link from "next/link";
import { FiArrowRight, FiArrowLeft } from "react-icons/fi";
import { useApp } from "@/context/AppContext";
import type { AgencyBooking } from "@/lib/agency/types";
import { account } from "@/lib/agency/data";
import { AgencyCard, DetailGrid } from "../ui/AgencyPrimitives";

export default function BookingSummary({ booking }: { booking: AgencyBooking }) {
  const { lang } = useApp(); const ar = lang === "ar";
  return <AgencyCard><div className="-mx-4 mb-7 border-b border-[#ECEEF2] px-4 pb-5 sm:-mx-6 sm:px-6"><Link href="/agency/statement" className="inline-flex items-center gap-2 text-base font-bold text-[#202124]">{ar ? <FiArrowRight /> : <FiArrowLeft />}{ar ? "تفاصيل الحجز" : "Booking details"}</Link></div>
    <DetailGrid items={[
      { label: ar ? "معرف الرحلة" : "Trip ID", value: booking.tripId }, { label: ar ? "معرف الوكالة" : "Agency ID", value: "2502041151388716431" }, { label: ar ? "مستخدم الحجز" : "Booked by", value: "Mahmoud Samir" },
      { label: ar ? "راكب الرصاص" : "Lead passenger", value: booking.passenger }, { label: ar ? "هاتف محمول" : "Mobile phone", value: <bdi>+96594990661</bdi> }, { label: ar ? "تاريخ الحجز" : "Booking date", value: "21 Oct 2025 22:19:03" },
      { label: ar ? "الوكالة" : "Agency", value: account.agency }, { label: ar ? "جهة اتصال المستخدم" : "User contact", value: "96594906297" }, { label: ar ? "البريد الإلكتروني" : "Email address", value: "alkazemi.travels@example.com" },
    ]} />
  </AgencyCard>;
}
