"use client";
import Image from "next/image";
import { flightLegs } from "@/lib/agency/data";
import { useApp } from "@/context/AppContext";
import AgencyDataTable, { type AgencyColumn } from "../ui/AgencyDataTable";

type FlightLeg = (typeof flightLegs)[number];
export default function FlightSegmentsTable({ selection, onSelection, cancelled = [], flightLabel = "Flight" }: { selection?: string[]; onSelection?: (ids: string[]) => void; cancelled?: string[]; flightLabel?: string }) {
  const { lang } = useApp(); const ar = lang === "ar";
  const selectable = flightLegs.filter((leg) => !cancelled.includes(leg.id)).map((leg) => leg.id);
  const columns: AgencyColumn<FlightLeg>[] = [
    ...(selection && onSelection ? [{ key: "select", label: "", value: () => "", render: (row: FlightLeg) => <input type="checkbox" aria-label={`${ar ? "تحديد الرحلة" : "Select flight"} ${row.flight}`} checked={selection.includes(row.id)} disabled={cancelled.includes(row.id)} onChange={() => onSelection(selection.includes(row.id) ? selection.filter((id) => id !== row.id) : [...selection, row.id])} className="size-4 accent-[#11154F]" /> }] : []),
    { key: "flight", label: flightLabel, value: (row) => row.flight, render: (row) => <div className="flex items-center gap-3 text-start"><Image src="/images/promo/Frame.png" alt="Qatar Airways" width={80} height={28} className="h-auto w-20 object-contain" /><span>{row.flight}<span className="mt-1 block text-sm text-[#888] sm:text-base">{ar ? "طيران القطرية" : "Qatar Airways"}</span></span></div> },
    { key: "departure", label: "Departure", value: (row) => row.departure, render: (row) => <span>{row.departure}<span className="mt-1 block text-sm text-[#888] sm:text-base">{row.date}</span></span> },
    { key: "arrival", label: "Arrival", value: (row) => row.arrival, render: (row) => <span>{row.arrival}<span className="mt-1 block text-sm text-[#888] sm:text-base">{row.date}</span></span> },
    { key: "pnr", label: "Airline PNR", value: (row) => row.pnr }, { key: "rbd", label: "RBD", value: () => "P" }, { key: "cabin", label: "Cabin Class", value: (row) => row.cabin }, { key: "status", label: "Status", value: (row) => cancelled.includes(row.id) ? "Cancelled" : row.status, render: (row) => <span className={cancelled.includes(row.id) ? "text-red-600" : "text-[#353841]"}>{cancelled.includes(row.id) ? "Cancelled" : row.status}</span> },
  ];
  return <div className="space-y-3 [&_table]:text-sm sm:[&_table]:text-base [&_th]:py-5 [&_th]:text-center [&_th]:text-sm sm:[&_th]:text-base [&_td]:border-r [&_td]:border-[#F0F1F4] [&_td]:py-2 [&_td]:text-center [&_td:last-child]:border-r-0">{selection && onSelection && <label className="flex items-center gap-2 text-sm"><input type="checkbox" aria-label={ar ? "تحديد جميع الرحلات" : "Select all flights"} checked={selectable.length > 0 && selectable.every((id) => selection.includes(id))} disabled={!selectable.length} onChange={(event) => onSelection(event.target.checked ? selectable : [])} className="size-4 accent-[#11154F]" />{ar ? "تحديد جميع الرحلات" : "Select all flights"}</label>}<AgencyDataTable rows={flightLegs} columns={columns} /></div>;
}
