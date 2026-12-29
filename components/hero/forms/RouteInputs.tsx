"use client";
import { useState } from "react";
import CityInput from "./CityInput";
import { useApp } from "@/context/AppContext";
import { GoArrowSwitch } from "react-icons/go";

export default function RouteInputs({ className = "" }: { className?: string }) {
  const { lang } = useApp();
  const [from, setFrom] = useState({ id: "CAI", code: "CAI", name: lang === "ar" ? "القاهرة" : "Cairo" });
  const [to, setTo] = useState({ id: "JED", code: "JED", name: lang === "ar" ? "جدة" : "Jeddah" });
  return <div className={`relative flex flex-col items-stretch gap-2 min-[400px]:flex-row min-[400px]:items-center ${className}`}>
    <CityInput label={lang === "ar" ? "من" : "From"} lang={lang} value={from} onChange={setFrom} />
    <button type="button" aria-label={lang === "ar" ? "تبديل المدن" : "Swap cities"} onClick={() => { setFrom(to); setTo(from); }} className="absolute end-4 top-1/2 z-10 -translate-y-1/2 min-[400px]:end-auto min-[400px]:inset-s-[48%] min-[400px]:top-auto min-[400px]:translate-y-0 flex size-9 min-[400px]:-translate-x-1/2 items-center justify-center rounded-full border-2 border-white bg-[#F7F7F7] p-1 text-primary transition hover:bg-primary hover:text-white min-[400px]:rtl:translate-x-1/2 sm:size-12"><GoArrowSwitch className="size-6 rotate-90 p-1 min-[400px]:rotate-0 sm:size-8" /></button>
    <CityInput label={lang === "ar" ? "إلى" : "To"} lang={lang} value={to} onChange={setTo} />
  </div>;
}
