"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { destinationFlights, destinationTitle, type Destination } from "@/lib/destinations/data";
import { useDestinationBooking } from "./DestinationBookingContext";
import DestinationPageHeader from "./DestinationPageHeader";
import SearchSelect from "@/components/flights/results/SearchSelect";
export default function DestinationFlights({ destination }: { destination: Destination }) {
  const { lang } = useApp(); const ar = lang === "ar";
  const router = useRouter(); const { selectFlight } = useDestinationBooking();
  const [maxPrice, setMaxPrice] = useState(160); const [directOnly, setDirectOnly] = useState(false); const [airline, setAirline] = useState("all");
  const visible = destinationFlights.filter(flight => flight.price <= maxPrice && (!directOnly || flight.direct) && (airline === "all" || flight.id === airline));
  return <main className="bg-[#F5F5FA] text-[#263144]">
    <DestinationPageHeader title={destinationTitle(destination, ar)} crumbs={[{ label: ar ? "الوجهات" : "Destinations", href: "/destinations" }, { label: destination[ar ? "ar" : "en"] }]} />
    <div className="container grid gap-6 py-9 sm:py-12 lg:grid-cols-[300px_minmax(0,1fr)]">
      <aside className="relative h-fit rounded-2xl bg-white p-6 shadow-[0_3px_10px_rgba(25,30,60,0.05)]">
        <span aria-hidden="true" className="absolute inset-y-0 start-0 w-2 rounded-full bg-linear-to-b from-[#21B6C3] to-[#08768A]" />
        <h2 className="mb-5 text-base font-bold">{ar ? "تصفية النتائج" : "Filter results"}</h2>
        <label className="block text-base font-bold" htmlFor="destination-price">{ar ? "السعر" : "Price"}</label>
        <input id="destination-price" type="range" min="90" max="160" value={maxPrice} onChange={event => setMaxPrice(Number(event.target.value))} className="mt-3 w-full accent-[#262567]" />
        <p className="mt-2 text-sm text-[#98A2B9]"><bdi>KWD 90 – {maxPrice}</bdi></p>
        <label className="mt-5 flex items-center justify-between text-base font-bold">{ar ? "مباشرة فقط" : "Direct only"}<input type="checkbox" checked={directOnly} onChange={event => setDirectOnly(event.target.checked)} className="accent-[#262567]" /></label>
        <div className="mt-6"><p className="mb-3 text-lg font-bold">{ar ? "شركات الطيران" : "Airlines"}</p><SearchSelect hideLabel label={ar ? "شركات الطيران" : "Airlines"} value={airline} onChange={setAirline} options={[{ value: "all", label: ar ? "الكل" : "All" }, ...destinationFlights.map(flight => ({ value: flight.id, label: flight.airline }))]} /></div>
      </aside>
      <section>
        <p role="status" className="mb-3 text-base font-semibold text-[#8D99B1]">{visible.length} {ar ? "رحلات متاحة" : "flights available"}</p>
        <div className="space-y-4">
          {visible.map(flight => <article key={flight.id} className="grid grid-cols-2 items-center gap-5 rounded-2xl bg-white p-5 shadow-[0_3px_10px_rgba(25,30,60,0.04)] sm:grid-cols-[1.2fr_.7fr_1fr_.7fr_.85fr_auto] sm:gap-3">
            <h2 className="text-base font-bold" style={{ color: flight.color }}>{flight.airline}</h2>
            <div className="text-center"><p dir="ltr" className="text-xl font-bold">{flight.departure}</p><p className="mt-2 text-sm text-[#8D99B1]">KWI</p></div>
            <div className="text-center"><p className="whitespace-nowrap text-xs text-[#78849A]">{flight.direct ? (ar ? "مباشر" : "Direct") : (ar ? "توقف واحد" : "1 stop")} · <bdi>{flight.duration}</bdi></p><div className="mt-2 h-px bg-[#EAEDF3]" /></div>
            <div className="text-center"><p dir="ltr" className="text-xl font-bold">{flight.arrival}</p><p className="mt-2 text-sm text-[#8D99B1]">{destination.code}</p></div>
            <div className="text-center"><p dir="ltr" className="whitespace-nowrap text-xl font-bold text-[#0AB74E]">KWD {flight.price}</p><p className="mt-2 text-xs text-[#A0A9BD]">{ar ? "للمسافر" : "per traveler"}</p></div>
            <button type="button" onClick={() => { selectFlight(destination.slug, flight.id); router.push(`/destinations/${destination.slug}/booking`); }} className="rounded-xl bg-[#262567] px-7 py-2.5 text-base font-bold text-white hover:bg-[#34368A]">{ar ? "اختيار" : "Select"}</button>
          </article>)}
          {!visible.length && <p className="rounded-2xl bg-white p-10 text-center text-base">{ar ? "لا توجد رحلات تطابق الفلاتر" : "No flights match these filters"}</p>}
        </div>
      </section>
    </div>
  </main>;
}
