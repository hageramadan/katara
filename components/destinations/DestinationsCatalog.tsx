"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { destinations, destinationTitle } from "@/lib/destinations/data";
import DestinationPageHeader from "./DestinationPageHeader";
export default function DestinationsCatalog() {
  const { lang } = useApp();
  const ar = lang === "ar";
  const [filter, setFilter] = useState("all");
  const filters = [{ key: "all", label: ar ? "الكل" : "All" }, { key: "round", label: ar ? "ذهاب وعودة" : "Round trip" }, { key: "oneway", label: ar ? "ذهاب فقط" : "One way" }, { key: "direct", label: ar ? "رحلات مباشرة" : "Direct flights" }];
  const visible = destinations.filter(destination => filter === "all" || (filter === "direct" ? destination.direct : destination.kind === filter));
  return <main dir={ar ? "rtl" : "ltr"} className="bg-[#F5F5FA] text-start text-[#263144]">
    <DestinationPageHeader title={ar ? "اكتشف أفضل الوجهات السياحية" : "Discover the best travel destinations"} crumbs={[{ label: ar ? "عروض السفر" : "Travel offers" }]} />
    <div className="site-container pb-12 pt-8 sm:pb-16 sm:pt-10">
      <div role="group" aria-label={ar ? "تصفية الوجهات" : "Filter destinations"} className="mb-7 flex flex-wrap gap-3">
        {filters.map(option => <button key={option.key} type="button" aria-pressed={filter === option.key} onClick={() => setFilter(option.key)} className={"rounded-full border px-5 py-2.5 text-base font-semibold transition " + (filter === option.key ? "border-[#262567] bg-[#262567] text-white" : "border-[#E5E7EF] bg-white hover:border-[#262567]")}>{option.label}</button>)}
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map(destination => <article key={destination.slug} className="overflow-hidden rounded-2xl bg-white shadow-[0_3px_8px_rgba(25,30,60,0.035)]">
          <Link href={`/destinations/${destination.slug}`} className="group relative block aspect-[2/1] overflow-hidden" aria-label={destinationTitle(destination, ar)}>
            <Image src={destination.image} alt={destination.en} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-300 group-hover:scale-105" />
          </Link>
          <div className="p-5 sm:p-6">
            <h2 className="text-lg font-bold leading-relaxed sm:text-xl"><Link href={`/destinations/${destination.slug}`}>{destinationTitle(destination, ar)}</Link></h2>
            <p className="mb-5 mt-3 text-base leading-7 text-[#78849A]">{destination.kind === "round" ? (ar ? "ذهاب وعودة" : "Round trip") : (ar ? "ذهاب فقط" : "One way")} · {ar ? "اقتصادية · من 14 أكتوبر حتى 15 ديسمبر" : "Economy · 14 Oct – 15 Dec"}</p>
            <div className="flex items-end justify-between gap-4">
              <Link href={`/destinations/${destination.slug}`} className="rounded-xl bg-[#262567] px-8 py-2.5 text-center text-base font-bold text-white transition hover:bg-[#34368A]">{ar ? "احجز الآن" : "Book now"}</Link>
              <div className="text-end"><p className="mb-1 text-sm text-[#78849A]">{ar ? "ابتداء من" : "Starting from"}</p><p dir="ltr" className="text-2xl font-bold text-[#0AB74E]">KWD 12</p></div>
            </div>
          </div>
        </article>)}
      </div>
    </div>
  </main>;
}
