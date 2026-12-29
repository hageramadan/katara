"use client";

import { useState, type FormEvent } from "react";
import { FiChevronDown, FiSliders } from "react-icons/fi";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { destinationFlightsHref, getDestinationFlights, getDestinationTravelDate, type Destination } from "@/lib/destinations/data";
import { useDestinationBooking } from "./DestinationBookingContext";
import DestinationPageHeader from "./DestinationPageHeader";
import CitySelect from "@/components/ui/CitySelect";
import SearchSelect from "@/components/flights/results/SearchSelect";
import TravelersDropdown from "@/components/hero/forms/TravelersDropdown";
import { useCities } from "@/lib/use-cities";
import type { TravelerSelection } from "@/lib/flights/types";

const fieldClass = "min-h-11 w-full min-w-0 rounded-xl border border-[#E5E8F1] bg-white px-3 py-2 text-sm font-bold text-[#263144] outline-none focus:border-[#262567]";

export default function DestinationFlights({ destination }: { destination: Destination }) {
  const { lang } = useApp();
  const ar = lang === "ar";
  const router = useRouter();
  const params = useSearchParams();
  const { selectFlight } = useDestinationBooking();
  const destinationFlights = getDestinationFlights(destination.slug);
  const travelDate = getDestinationTravelDate(destination.slug);
  const requestedDate = params.get("date") || travelDate;
  const selectedDate = /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) && !Number.isNaN(new Date(`${requestedDate}T12:00:00`).getTime()) ? requestedDate : travelDate;
  const [maxPrice, setMaxPrice] = useState(160);
  const [directOnly, setDirectOnly] = useState(false);
  const [airline, setAirline] = useState("all");
  const [departureTime, setDepartureTime] = useState("all");
  const [editing, setEditing] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const originCode = /^[A-Z]{3}$/.test(params.get("from") ?? "") ? params.get("from")! : "KWI";
  const { cities } = useCities(lang);
  const [from, setFrom] = useState(originCode);
  const [to, setTo] = useState(destination.code);
  const [travelers, setTravelers] = useState<TravelerSelection>(() => {
    const count = (key: string, fallback: number, min: number) => { const n = Number(params.get(key) ?? fallback); return Number.isInteger(n) && n >= min && n <= 8 ? n : fallback; };
    const adults = count("adults", 1, 1), children = count("children", 0, 0), infants = count("infants", 0, 0);
    return { adults, children: adults + children <= 8 ? children : 0, infants: adults + children + infants <= 8 ? Math.min(infants,4) : 0, cabin: params.get("cabin") === "business" ? "business" : "economy" };
  });
  function searchHref(date: string, origin = originCode, target = destination.code) {
    const query = new URLSearchParams({ date, from: origin, adults: String(travelers.adults), children: String(travelers.children), infants: String(travelers.infants), cabin: travelers.cabin });
    return destinationFlightsHref(target) + "?" + query.toString();
  }
  const fromName = cities.find(city => city.code === originCode)?.name ?? originCode;
  const toName = cities.find(city => city.code === destination.code)?.name ?? destination[ar ? "ar" : "en"];
  const [draftDate, setDraftDate] = useState(selectedDate);
  const visible = destinationFlights.filter(flight => {
    const hour = Number(flight.departure.split(":")[0]);
    return flight.price <= maxPrice && (!directOnly || flight.direct) && (airline === "all" || flight.id === airline) && (departureTime === "all" || (departureTime === "morning" && hour < 12) || (departureTime === "afternoon" && hour >= 12 && hour < 18) || (departureTime === "evening" && hour >= 18));
  });
  const locale = ar ? "ar-EG-u-nu-latn" : "en-GB";
  const dateValue = new Date(`${selectedDate}T12:00:00`);
  const days = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(dateValue);
    day.setDate(day.getDate() + index - 3);
    const value = `${day.getFullYear()}-${String(day.getMonth()+1).padStart(2,"0")}-${String(day.getDate()).padStart(2,"0")}`;
    return { value, label: new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric" }).format(day), price: Math.min(...destinationFlights.map(flight => flight.price)) + [33,18,7,0,4,12,26][index] };
  });

  function updateSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) { setDraftDate(selectedDate); setEditing(true); return; }
    router.push(searchHref(draftDate, from, to));
    setEditing(false);
  }

  return <main className="bg-[#F5F5FA] text-[#263144]">
    <DestinationPageHeader title={ar ? `${fromName} إلى ${toName}` : `${fromName} to ${toName}`} crumbs={[{ label: ar ? "الوجهات" : "Destinations", href: "/destinations" }, { label: destination[ar ? "ar" : "en"] }]} />
    <div className="container space-y-4 py-5 sm:space-y-6 sm:py-10">
      <form onSubmit={updateSearch} aria-label={ar ? "تفاصيل البحث" : "Search details"} className="grid grid-cols-2 items-end gap-3 rounded-2xl bg-white p-4 shadow-[0_4px_14px_#191e3c0c] sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_1fr_auto] lg:p-5">
        <CitySelect className="col-span-2 min-[400px]:col-span-1" label={ar ? "من" : "From"} value={from} onChange={value => { setFrom(value); setEditing(true); }} compact />
        <CitySelect className="col-span-2 min-[400px]:col-span-1" label={ar ? "إلى" : "To"} value={to} onChange={value => { setTo(value); setEditing(true); }} compact />
        <label className="min-w-0 space-y-2 text-xs text-[#8D99B1]"><span className="block">{ar ? "المغادرة" : "Departure"}</span>{editing ? <input type="date" required value={draftDate} onChange={event => setDraftDate(event.target.value)} className={fieldClass} /> : <input readOnly value={new Intl.DateTimeFormat(locale,{day:"numeric",month:"long",year:"numeric"}).format(dateValue)} className={fieldClass} />}</label>
        <label className="min-w-0 space-y-2 text-xs text-[#8D99B1]"><span className="block">{ar ? "العودة" : "Return"}</span><input readOnly value={ar ? "ذهاب فقط" : "One way"} className={fieldClass} /></label>
        <TravelersDropdown className="col-span-2 sm:col-span-1" compact englishDigits initialSelection={travelers} onSelectionChange={value => { setTravelers(value); setEditing(true); }} />
        <button type="submit" className="col-span-2 min-h-11 rounded-xl bg-[#262567] px-6 py-3 text-sm font-bold text-white hover:bg-[#34368A] sm:col-span-1">{editing ? (ar ? "بحث" : "Search") : (ar ? "تعديل البحث" : "Edit search")}</button>
      </form>

      <nav aria-label={ar ? "أسعار الأيام القريبة" : "Nearby date fares"} className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-7 lg:gap-3">
        {days.map(day => <button key={day.value} type="button" aria-pressed={day.value === selectedDate} onClick={() => router.replace(searchHref(day.value),{scroll:false})} className={`flex min-w-0 flex-col items-center gap-2 rounded-xl border px-1 py-3 transition sm:px-2 sm:py-4 ${day.value === selectedDate ? "border-[#262567] bg-[#262567] text-white" : "border-[#E6E8F0] bg-white hover:border-[#a9acd2]"}`}><span className={`text-xs ${day.value === selectedDate ? "text-white/65" : "text-[#98A2B9]"}`}>{day.label}</span><bdi className={`text-sm font-bold ${day.value === selectedDate ? "text-white" : "text-[#00AD45]"}`}>KWD {day.price}</bdi></button>)}
      </nav>

      <div className="grid items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="rounded-2xl bg-white p-5 shadow-[0_4px_14px_#191e3c0b] lg:p-6">
          <h2 className="hidden border-b border-[#EAEDF3] pb-4 text-base font-bold lg:block">{ar ? "تصفية النتائج" : "Filter results"}</h2>
          <button type="button" aria-expanded={filtersOpen} aria-controls="destination-mobile-filters" onClick={() => setFiltersOpen(value => !value)} className="flex min-h-11 w-full items-center justify-between gap-3 text-sm font-bold lg:hidden"><span className="flex items-center gap-2"><FiSliders />{ar ? "تصفية النتائج" : "Filter results"}</span><FiChevronDown className={filtersOpen ? "rotate-180" : ""} /></button>
          <div id="destination-mobile-filters" className={`${filtersOpen ? "grid" : "hidden"} mt-5 grid-cols-2 gap-5 text-xs sm:grid-cols-4 lg:grid lg:grid-cols-1 lg:gap-6`}>
            <div><label className="block font-bold" htmlFor="destination-price">{ar ? "السعر" : "Price"}</label><input id="destination-price" type="range" min="90" max="160" value={maxPrice} onChange={event => setMaxPrice(Number(event.target.value))} className="mt-3 h-1.5 w-full accent-[#262567]" /><p className="mt-2 text-[#98A2B9]"><bdi>KWD 90 - {maxPrice}</bdi></p></div>
            <label className="block font-bold">{ar ? "الإيقاف" : "Stops"}<span className="mt-4 flex items-center gap-2 text-xs font-normal text-[#98A2B9]"><input type="checkbox" checked={directOnly} onChange={event => setDirectOnly(event.target.checked)} className="accent-[#262567]" />{ar ? "مباشر فقط" : "Direct only"}</span></label>
            <SearchSelect className="col-span-2 sm:col-span-1" label={ar ? "شركات الطيران" : "Airlines"} value={airline} onChange={setAirline} options={[{ value: "all", label: ar ? "الكل" : "All" }, ...destinationFlights.map(flight => ({ value: flight.id, label: flight.airline }))]} />
            <SearchSelect className="col-span-2 sm:col-span-1" label={ar ? "وقت المغادرة" : "Departure time"} value={departureTime} onChange={setDepartureTime} options={[{ value: "all", label: ar ? "أي وقت" : "Any time" }, { value: "morning", label: ar ? "صباحًا" : "Morning" }, { value: "afternoon", label: ar ? "بعد الظهر" : "Afternoon" }, { value: "evening", label: ar ? "مساءً" : "Evening" }]} />
          </div>
        </aside>
        <section className="min-w-0">
          <p role="status" className="mb-4 text-sm font-semibold text-[#8D99B1]">{visible.length} {ar ? "رحلات متاحة" : "flights available"}</p>
          <div className="space-y-4">
            {visible.map(flight => <article key={flight.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-3 gap-y-4 rounded-2xl bg-white p-4 shadow-[0_4px_14px_#191e3c09] sm:grid-cols-[1.1fr_.7fr_1fr_.7fr_.9fr_auto] sm:gap-3 lg:gap-4 lg:p-6">
              <h2 className="col-span-3 border-b border-[#EAEDF3] pb-3 text-sm font-bold sm:col-span-1 sm:border-0 sm:pb-0" style={{color:flight.color}}>{flight.airline}</h2>
              <div className="text-center"><p dir="ltr" className="text-xl font-bold">{flight.departure}</p><p className="mt-3 text-xs font-semibold text-[#8D99B1]">{originCode}</p></div>
              <div className="text-center"><p className="text-[11px] text-[#78849A]">{flight.direct ? (ar?"مباشر":"Direct") : (ar?"توقف واحد":"1 stop")} · <bdi className="whitespace-nowrap">{flight.duration}</bdi></p><div className="mt-2 h-px bg-[#EAEDF3]" /></div>
              <div className="text-center"><p dir="ltr" className="text-xl font-bold">{flight.arrival}</p><p className="mt-3 text-xs font-semibold text-[#8D99B1]">{destination.code}</p></div>
              <div className="col-span-2 min-w-0 text-start sm:col-span-1 sm:text-center"><p dir="ltr" className="w-fit whitespace-nowrap text-xl font-bold text-[#0AB74E] sm:w-auto">KWD {flight.price}</p><p className="mt-1 text-xs text-[#A0A9BD] sm:mt-3">{ar?"للمسافر":"per traveler"}</p></div>
              <button type="button" onClick={()=>{selectFlight(destination.slug,flight.id,selectedDate,originCode,travelers);router.push(`/destinations/${destination.slug}/booking`);}} className="min-h-11 min-w-0 rounded-xl bg-[#262567] px-3 py-2.5 sm:px-5 text-sm font-bold text-white hover:bg-[#34368A]">{ar?"اختيار":"Select"}</button>
            </article>)}
            {!visible.length && <p className="rounded-2xl bg-white p-10 text-center text-base">{ar?"لا توجد رحلات تطابق الفلاتر":"No flights match these filters"}</p>}
          </div>
        </section>
      </div>
    </div>
  </main>;
}
