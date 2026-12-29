"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { IoAirplane } from "react-icons/io5";
import { FiX } from "react-icons/fi";
import { useApp } from "@/context/AppContext";
import DatePicker from "@/components/ui/DatePicker";
import CitySelect from "@/components/ui/CitySelect";
import { useCities } from "@/lib/use-cities";

type Mode = "route" | "flightNumber";
type Search = { mode: Mode; from: string; to: string; flight: string; date: string };

export default function FlightStatusForm() {
  const { lang } = useApp();
  const ar = lang === "ar";
  const [mode, setMode] = useState<Mode>("route");
  const [from, setFrom] = useState("RUH");
  const [to, setTo] = useState("KWI");
  const [flight, setFlight] = useState("KU776");
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [search, setSearch] = useState<Search | null>(null);

  function openStatus(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!date) return;
    setSearch({ mode, from, to, flight: flight.trim().toUpperCase(), date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}` });
  }

  return <>
    <form onSubmit={openStatus} className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(["route", "flightNumber"] as const).map(value => <button key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)} className={`rounded-xl px-4 py-3 text-sm font-semibold transition ${mode === value ? "bg-primary text-white" : "bg-[#C4EAEB66] text-primary hover:bg-[#c4eaebad]"}`}>{value === "route" ? (ar ? "حدد مسار الرحلة" : "By route") : (ar ? "حدد رقم الرحلة" : "By flight number")}</button>)}
      </div>
      <div className="flex flex-col gap-3 md:flex-row md:items-stretch">
        {mode === "route" ? <><AirportField id="status-from" label={ar ? "من" : "From"} value={from} onChange={setFrom} ar={ar} /><AirportField id="status-to" label={ar ? "إلى" : "To"} value={to} onChange={setTo} ar={ar} /></> : <FlightNumberField id="status-flight" value={flight} onChange={setFlight} ar={ar} />}
        <DatePicker value={date} onChange={setDate} label={ar ? "تاريخ الرحلة" : "Flight date"} className="flex-1 rounded-xl bg-gray-50" />
        <button type="submit" className="min-h-12 shrink-0 rounded-xl bg-primary px-8 py-3 text-sm font-bold text-white hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">{ar ? "بحث" : "Search"}</button>
      </div>
    </form>
    {search && <FlightStatusDialog initial={search} onClose={() => setSearch(null)} />}
  </>;
}

function AirportField({ label, value, onChange }: { id: string; label: string; value: string; onChange: (value: string) => void; ar: boolean }) {
  return <CitySelect label={label} value={value} onChange={onChange} />;
}

function FlightNumberField({ id, value, onChange, ar }: { id: string; value: string; onChange: (value: string) => void; ar: boolean }) {
  return <div className="min-w-0 flex-1 rounded-xl bg-[#f0f1f6] px-4 py-3 focus-within:ring-2 focus-within:ring-primary/30"><label htmlFor={id} className="mb-1 block text-xs text-[#697180]">{ar ? "رقم الرحلة" : "Flight number"}</label><input id={id} dir="ltr" required maxLength={10} pattern="[A-Za-z0-9 ]{2,10}" value={value} onChange={event => onChange(event.target.value)} placeholder="KU776" className="w-full bg-transparent text-start text-sm font-semibold text-[#283448] outline-none" /></div>;
}

function FlightStatusDialog({ initial, onClose }: { initial: Search; onClose: () => void }) {
  const { lang, dir } = useApp();
  const ar = lang === "ar";
  const dialog = useRef<HTMLDialogElement>(null);
  const { cities } = useCities(lang);
  const [mode, setMode] = useState(initial.mode);
  const [from, setFrom] = useState(initial.from);
  const [to, setTo] = useState(initial.to);
  const [flight, setFlight] = useState(initial.flight);
  const [date, setDate] = useState(initial.date);
  const [result, setResult] = useState(initial);

  useEffect(() => {
    const element = dialog.current;
    const previousOverflow = document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow = "hidden";
    return () => { element?.close(); document.body.style.overflow = previousOverflow; };
  }, []);

  function showFlight(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult({ mode, from, to, date, flight: flight.trim().toUpperCase() });
  }

  function airportName(code: string) {
    return cities.find(city => city.code === code)?.name ?? code;
  }

  return createPortal(<dialog ref={dialog} dir={dir} aria-labelledby="flight-status-title" onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose(); }} className="fixed inset-0 m-auto max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] min-w-0 max-w-6xl overflow-x-hidden overflow-y-auto overscroll-contain sm:max-h-[90dvh] sm:w-[calc(100%-2rem)] rounded-2xl border-0 bg-white p-0 text-[#24285e] shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm">
    <div className="relative min-w-0 p-4 sm:p-6 lg:px-16 lg:py-8">
      <div className="sticky top-0 z-10 -mx-4 -mt-4 mb-5 border-b border-gray-100 bg-white px-14 py-4 sm:-mx-6 sm:-mt-6 sm:mb-7 sm:py-6 lg:-mx-16 lg:-mt-8">
      <button type="button" onClick={onClose} aria-label={ar ? "إغلاق" : "Close"} className="absolute end-3 top-3 flex size-10 items-center justify-center rounded-full text-xl hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-primary"><FiX /></button>
      <h2 id="flight-status-title" className="text-center text-xl font-bold leading-8 sm:text-3xl">{ar ? "حالة الرحلة" : "Flight status"}</h2>
      </div>
      <div className="mb-4 flex flex-wrap items-baseline gap-x-4 gap-y-2"><h3 className="text-base font-bold leading-8 text-[#5a87f5] sm:text-xl">{ar ? "إعلام ركاب الخطوط الجوية الكويتية" : "Kuwait Airways passenger information"}</h3><p className="text-xs leading-6 text-gray-500">{ar ? "يرجى الاتصال بمكتب الخطوط الجوية الكويتية أو بالمطار للاطلاع على آخر التحديثات بخصوص رحلتك" : "Please contact Kuwait Airways or the airport for the latest updates about your flight."}</p></div>
      <fieldset className="mb-5 grid min-w-0 grid-cols-1 gap-1 text-sm sm:flex sm:flex-wrap sm:gap-5"><legend className="sr-only">{ar ? "طريقة البحث" : "Search method"}</legend>{(["route", "flightNumber"] as const).map(value => <label key={value} className="flex min-h-11 min-w-0 cursor-pointer items-center gap-2"><input type="radio" name="status-search-mode" value={value} checked={mode === value} onChange={() => setMode(value)} className="size-4 shrink-0 accent-[#24285e]" />{value === "route" ? (ar ? "البحث بواسطة المسار" : "Search by route") : (ar ? "البحث بواسطة رقم الرحلة" : "Search by flight number")}</label>)}</fieldset>
      <form onSubmit={showFlight} className="mb-5 grid min-w-0 grid-cols-1 gap-3 rounded-xl border border-gray-200 p-3 sm:grid-cols-2 lg:flex lg:items-stretch lg:py-4">
        {mode === "route" ? <><AirportField id="modal-status-from" label={ar ? "مطار المغادرة" : "Departure airport"} value={from} onChange={setFrom} ar={ar} /><AirportField id="modal-status-to" label={ar ? "مطار الوصول" : "Arrival airport"} value={to} onChange={setTo} ar={ar} /></> : <FlightNumberField id="modal-status-flight" value={flight} onChange={setFlight} ar={ar} />}
        <div className="min-w-0 flex-1 rounded-xl bg-[#f0f1f6] px-4 py-3"><label htmlFor="modal-status-date" className="mb-1 block text-xs text-[#697180]">{ar ? "تاريخ الرحلة" : "Flight date"}</label><input id="modal-status-date" type="date" required value={date} onChange={event => setDate(event.target.value)} className="block min-h-7 w-full min-w-0 max-w-full bg-transparent text-sm text-[#283448] outline-none" /></div>
        <button type="submit" className="min-h-12 flex-1 rounded-xl bg-[#24285e] px-6 py-3 text-xs font-semibold text-white hover:bg-[#343974] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">{ar ? "عرض الرحلة" : "Show flight"}</button>
      </form>
      <section aria-label={ar ? "نتيجة حالة الرحلة" : "Flight status result"} aria-live="polite" className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-x-4 gap-y-5 rounded-2xl border-2 border-[#adadaf] p-4 text-[#171717] lg:grid-cols-[80px_minmax(130px,1fr)_minmax(80px,2fr)_minmax(130px,1fr)_auto] lg:items-center lg:gap-x-4 lg:px-5">
        <div className="col-span-2 border-b border-gray-200 pb-4 text-center lg:col-span-1 lg:border-0 lg:pb-0">
          <svg aria-hidden="true" viewBox="0 0 110 48" className="mx-auto h-10 w-24 fill-[#006493]">
            <path d="M2 6C17 14 27 19 40 17C63 6 77 7 108 20C81 12 67 15 49 24C65 35 86 40 109 43C76 45 55 35 37 24C25 23 15 16 2 6Z" />
          </svg>
          <p dir="ltr" className="mt-1 text-sm font-semibold text-[#24285e]">{result.mode === "flightNumber" ? result.flight : "KU776"}</p>
        </div>
        <div className="min-w-0 text-start [overflow-wrap:anywhere]"><p className="mb-1 text-xs font-semibold text-primary lg:hidden">{ar ? "المغادرة" : "Departure"}</p><p className="text-sm font-medium text-[#626262]">{ar ? "جدول" : "Scheduled"}</p><p dir="ltr" className={`my-2 text-sm font-bold ${ar ? "text-right" : "text-left"}`}>{result.from} - —</p><p className="text-xs font-semibold leading-6 text-[#626262]">{airportName(result.from)}</p></div>
        <div aria-hidden="true" className="relative hidden h-6 items-center lg:flex"><span className="absolute inset-x-0 top-1/2 border-t border-dotted border-[#c4c4c4]" /><span className="absolute start-0 size-4 rounded-full border border-[#9c9c9c] bg-white" /><IoAirplane className="absolute end-0 bg-white text-xl text-[#444] rtl:rotate-180" /></div>
        <div className="min-w-0 text-start [overflow-wrap:anywhere]"><p className="mb-1 text-xs font-semibold text-primary lg:hidden">{ar ? "الوصول" : "Arrival"}</p><p className="text-sm font-medium text-[#626262]">{ar ? "جدول" : "Scheduled"}</p><p dir="ltr" className={`my-2 text-sm font-bold ${ar ? "text-right" : "text-left"}`}>{result.to} - —</p><p className="text-xs font-semibold leading-6 text-[#626262]">{airportName(result.to)}</p></div>
        <p className="col-span-2 rounded-lg bg-[#f0f1f6] px-3 py-3 text-center text-sm font-bold lg:col-span-1 lg:whitespace-nowrap lg:bg-transparent lg:p-0">{ar ? "حسب الجدول" : "On schedule"}</p>
        <time dateTime={result.date} className="sr-only">{result.date}</time>
      </section>
    </div>
  </dialog>, document.body);
}
