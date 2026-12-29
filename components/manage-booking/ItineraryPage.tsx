"use client";

import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { IoAirplane, IoArrowBack } from "react-icons/io5";
import { useApp } from "@/context/AppContext";

const sampleFlights = [
  { date: "Friday 20 November 2026", day: "20 November", arrival: "18:15" },
  { date: "Friday 27 November 2026", day: "27 November", arrival: "19:15" },
];

export default function ItineraryPage() {
  const params = useSearchParams();
  const { lang, dir } = useApp();
  const ar = lang === "ar";
  const reference = params.get("reference")?.trim().slice(0, 100);
  const lastName = params.get("lastName")?.trim().slice(0, 100);
  const kataraNumber = params.get("kataraNumber")?.trim().slice(0, 100);

  if (!kataraNumber && !(reference && lastName)) return <main dir={dir} className="flex min-h-svh items-center justify-center bg-[#f3f4f6] p-5"><div className="max-w-lg rounded-3xl bg-white p-8 text-center shadow-sm"><h1 className="text-xl font-bold">{ar ? "ابحث عن حجزك أولًا" : "Find your booking first"}</h1><p className="my-4 text-sm leading-7 text-gray-500">{ar ? "أدخل رقم الحجز واسم العائلة، أو رقم كتارا، من إدارة الحجز في الصفحة الرئيسية." : "Enter your booking reference and last name, or Katara number, on the home page."}</p><Link href="/" className="inline-flex rounded-xl bg-primary px-6 py-3 text-sm text-white">{ar ? "العودة للرئيسية" : "Back to home"}</Link></div></main>;

  return (
    <main className="min-h-svh bg-[#f3f4f6] px-3 py-4 sm:py-6 text-[#202d5c] sm:px-6 print:bg-white print:p-0">
      <div dir={dir} className="mx-auto mb-4 flex max-w-4xl flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/" className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold hover:bg-white"><IoArrowBack className="rtl:rotate-180" />{ar ? "العودة للرئيسية" : "Back to home"}</Link>
      </div>

      <article dir="ltr" lang="en" aria-label="Your trip itinerary" className="mx-auto max-w-4xl rounded-[2rem] bg-white p-3 font-[Arial,sans-serif] text-[13px] shadow-[0_3px_12px_#0000000d] sm:p-8 print:max-w-none print:rounded-none print:p-0 print:shadow-none">
        <header className="grid gap-5 rounded-md bg-[#202d5c] p-5 text-white sm:grid-cols-[1fr_1.5fr]">
          <h1 className="text-2xl font-bold">Your trip</h1>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 text-sm"><dt className="text-white/80">Booking ref:</dt><dd className="break-all font-bold">{reference || "84TX7L"}</dd><dt className="text-white/80">Document Issue Date:</dt><dd className="font-bold">15 November 2026</dd>{kataraNumber && <><dt className="text-white/80">Katara number:</dt><dd className="break-all font-bold">{kataraNumber}</dd></>}</dl>
        </header>

        <section aria-label="Traveler and agency" className="mt-3 grid gap-6 rounded-md bg-[#aeb9c6] p-4 sm:grid-cols-2">
          <div className="grid content-start grid-cols-[70px_minmax(0,1fr)] gap-3"><span className="text-[#3b4a60]">Traveler</span><div><p className="break-words text-sm font-bold">{lastName ? lastName.toUpperCase() : "Mr MAHMOUD GHAZI"}</p><p className="mt-1 break-all text-xs font-semibold">ON KATARA : <span className="text-red-600">{kataraNumber || "123454897888"}</span></p></div></div>
          <div className="grid grid-cols-[55px_minmax(0,1fr)] gap-3"><span className="text-[#3b4a60]">Agency</span><div className="space-y-1 text-xs font-semibold"><p>KATARA GO</p><p>KUWAIT CITY-MURQAB-B3</p><p>ABDUL MINAAM RIYAD</p><p>M SQUARE CPLX-FLOOR 2</p><p className="pt-2 font-normal">Telephone <span className="ms-3 font-semibold">+965 99425090</span></p><p className="font-normal">Email <span className="ms-3 break-all font-semibold underline">sales@foremost-travel.com</span></p></div></div>
        </section>

        <div className="relative my-4 overflow-hidden rounded-md bg-[#617a87] px-5 py-5 text-white sm:py-6"><Image src="/images/travel/istanbul-big.jpg" alt="" fill sizes="(max-width: 768px) 100vw, 850px" className="object-cover" /><div className="absolute inset-0 bg-[#132d39]/50" /><p className="relative text-xl sm:text-3xl">Discover your next <strong>journey</strong></p></div>

        <div className="space-y-5">
          {sampleFlights.map((flight, index) => <FlightSection key={flight.date} flight={flight} index={index} />)}
        </div>

        <div className="mt-4 space-y-2">
          {[
            { title: "Ticket details", text: "E-ticket KU 229-5270642414 (sample ticket)" },
            { title: "General Information", text: "Please check airline’s check-in procedures for this itinerary." },
            { title: "Travel emission", text: "Flight(s) emissions: 129.758 kg CO2 per total number in party.", extra: "SOURCE: ICAO" },
            { title: "Airline Booking Reference(s)", text: `KU (Kuwait Airways): ${reference || "84TX7L"}` },
          ].map(section => <section key={section.title} className="break-inside-avoid rounded-md bg-[#edf0f3] px-4 py-3"><h2 className="mb-1 text-sm font-bold">{section.title}</h2><p className="break-words text-xs leading-5 text-[#263247]">{section.text}</p>{section.extra && <p className="mt-1 text-xs leading-5 text-[#263247]">{section.extra}</p>}</section>)}
        </div>

        <footer className="mt-4 border-t border-[#d9dfe7] px-3 pt-3 text-xs leading-relaxed text-[#344158]"><p><strong>Data Protection Notice:</strong> Your personal data will be processed in accordance with the applicable carrier’s privacy policy and, if your booking is made via a reservation system provider, with its privacy policy. Please review the privacy policies associated with your booking for details on how your data is collected, stored, used, disclosed and transferred.</p><p className="pb-1 pt-8 text-center text-[11px]">Page 1 of 1</p></footer>
      </article>
    </main>
  );
}

function FlightSection({ flight, index }: { flight: typeof sampleFlights[number]; index: number }) {
  return <section aria-labelledby={`itinerary-flight-${index}`} className="break-inside-avoid"><p className="mb-2.5 text-sm">{flight.date}</p><div className="flex gap-3 rounded-xl bg-[#edf0f3] p-3 sm:gap-6 sm:p-6"><div className="flex shrink-0 flex-col items-center gap-3"><span className="flex size-10 items-center justify-center rounded border border-[#9ea8b9] bg-[#c6bec2] text-xl text-white"><IoAirplane /></span><span className="h-1.5 w-8 -rotate-6 rounded-[50%] bg-[#414c7b]" /><span className="text-[10px] text-[#384b89]">Check-in</span></div><div className="min-w-0 flex-1"><h2 id={`itinerary-flight-${index}`} className="mb-3 text-sm font-bold">Kuwait Airways KU 776</h2><div className="mb-3 space-y-2">{[{label:"Departure",time:"17:55",city:"Riyadh,",airport:"(King Khalid Intl)",terminal:"5"},{label:"Arrival",time:flight.arrival,city:"Kuwait,",airport:"(Kuwait Intl)",terminal:"4"}].map(row => <div key={row.label} className="grid gap-1 text-[11px] sm:grid-cols-[70px_1fr_1.5fr_auto]"><span className="font-bold">{row.label}</span><span className="font-bold">{flight.day} {row.time}</span><span><strong>{row.city}</strong> {row.airport} (+)</span><span>Terminal: {row.terminal}</span></div>)}</div><dl className="grid grid-cols-[minmax(80px,0.8fr)_minmax(0,2fr)] gap-x-3 gap-y-2 text-xs leading-5 text-[#263247]">{[["Duration","01:20 (Non stop)"],["Booking status","Confirmed"],["Class","Economy (T)"],["Baggage allowance","1 Piece(s)"],["Equipment","AIRBUS A320NEO"],["Flight meal","Meal"]].map(([label,value]) => <div key={label} className="contents"><dt>{label}</dt><dd>{value}</dd></div>)}</dl></div></div></section>;
}
