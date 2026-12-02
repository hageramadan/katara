"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { flightLegs } from "@/lib/agency/data";
import { useApp } from "@/context/AppContext";
import { useAgency } from "../AgencyProvider";
import AgencyDialog from "../ui/AgencyDialog";
import { AgencyButton } from "../ui/AgencyPrimitives";
import FlightSegmentsTable from "./FlightSegmentsTable";

export default function BookingCancellation({ bookingId, open, onClose }: { bookingId: string; open: boolean; onClose: () => void }) {
  const { lang } = useApp(); const ar = lang === "ar";
  const { cancelBooking, cancelledLegs } = useAgency();
  const cancelled = cancelledLegs[bookingId] ?? [];
  const [selected, setSelected] = useState(flightLegs.filter((leg) => !cancelled.includes(leg.id)).map((leg) => leg.id));
  const [confirm, setConfirm] = useState(false);
  const close = () => { setConfirm(false); onClose(); };
  return <>
    <AgencyDialog open={open && !confirm} onClose={close} title={ar ? "تغيير موعد الرحلة" : "Manage flight itinerary"} wide>
      <p dir="ltr" className="mb-5 text-sm font-semibold">Mr. Mohammed Al Enazi ( Adult ) &nbsp; | &nbsp; Mr. Mohammed Al Enazi ( Adult )</p>
      <FlightSegmentsTable selection={selected} onSelection={setSelected} cancelled={cancelled} />
      <div className="mt-6 flex gap-3"><AgencyButton tone="danger" disabled={!selected.length} onClick={() => setConfirm(true)}>{ar ? "إلغاء الرحلة" : "Cancel flight"}</AgencyButton><AgencyButton tone="light" onClick={close}>{ar ? "إغلاق" : "Close"}</AgencyButton></div>
    </AgencyDialog>
    <AgencyDialog open={open && confirm} onClose={() => setConfirm(false)} title={ar ? "هل أنت متأكد من إلغاء الرحلة؟" : "Are you sure you want to cancel?"}>
      <p className="mb-6 text-sm leading-7 text-[#777E8B]">{ar ? "إذا كنت تنوي إلغاء الرحلة اضغط نعم. سيتم تطبيق التغيير داخل هذه المعاينة فقط." : "Choose Yes to cancel the selected flights in this preview only."}</p>
      <div className="flex justify-center gap-3"><AgencyButton tone="light" onClick={() => setConfirm(false)}>{ar ? "لا" : "No"}</AgencyButton><AgencyButton tone="danger" onClick={() => { cancelBooking(bookingId, selected); close(); toast.success(ar ? "تم إلغاء الرحلات المحددة في المعاينة" : "Selected flights cancelled in preview"); }}>{ar ? "نعم" : "Yes"}</AgencyButton></div>
    </AgencyDialog>
  </>;
}
