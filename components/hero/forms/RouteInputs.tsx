"use client";
import { useState } from "react";
import CityInput from "./CityInput";
import { useApp } from "@/context/AppContext";
import { GoArrowSwitch } from "react-icons/go";

export default function RouteInputs({ className = "" }: { className?: string }) {
  const { lang } = useApp();
  const [from, setFrom] = useState({ id: "CAI", code: "CAI", name: lang === "ar" ? "القاهرة" : "Cairo" });
  const [to, setTo] = useState({ id: "JED", code: "JED", name: lang === "ar" ? "جدة" : "Jeddah" });
  return <div className={`relative flex items-center gap-2 ${className}`}>
    <CityInput label={lang === "ar" ? "من" : "From"} lang={lang} value={from} onChange={setFrom} />
    <button type="button" aria-label={lang === "ar" ? "تبديل المدن" : "Swap cities"} onClick={() => { setFrom(to); setTo(from); }} className="absolute inset-s-[48%] z-10 flex size-9 -translate-x-1/2 items-center justify-center rounded-full border-2 border-white bg-[#F7F7F7] p-1 text-primary transition hover:bg-primary hover:text-white rtl:translate-x-1/2 sm:size-12"><GoArrowSwitch className="size-6 p-1 sm:size-8" /></button>
    <CityInput label={lang === "ar" ? "إلى" : "To"} lang={lang} value={to} onChange={setTo} />
  </div>;
}
