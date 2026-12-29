"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";

export default function ManageBookingForm() {
  const { lang } = useApp();
  const router = useRouter();
  const ar = lang === "ar";
  const [reference, setReference] = useState("");
  const [lastName, setLastName] = useState("");
  const [kataraNumber, setKataraNumber] = useState("");
  const [error, setError] = useState("");

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!kataraNumber.trim() && (!reference.trim() || !lastName.trim())) {
      setError(ar ? "أدخل رقم الحجز واسم العائلة، أو رقم كتارا." : "Enter your booking reference and last name, or your Katara number.");
      return;
    }
    const params = new URLSearchParams();
    if (reference.trim()) params.set("reference", reference.trim().toUpperCase());
    if (lastName.trim()) params.set("lastName", lastName.trim());
    if (kataraNumber.trim()) params.set("kataraNumber", kataraNumber.trim());
    router.push(`/manage-booking?${params.toString()}`);
  }

  return (
    <form onSubmit={search} className="flex flex-col gap-4" aria-label={ar ? "البحث عن حجز" : "Find your booking"}>
      <h2 className="text-base font-bold text-[#0D0D0D] sm:text-xl">{ar ? "أدخل رقم الحجز للبحث عن رحلتك القادمة!" : "Enter your booking reference to find your upcoming trip!"}</h2>
      <div className="flex flex-col gap-3 md:flex-row md:items-stretch">
        <BookingField id="manage-reference" label={ar ? "رقم الحجز" : "Booking reference"} placeholder="FWD4584455636" value={reference} onChange={value => { setReference(value); setError(""); }} />
        <BookingField id="manage-last-name" label={ar ? "اسم العائلة" : "Last name"} placeholder={ar ? "اسم العائلة" : "Last name"} value={lastName} onChange={value => { setLastName(value); setError(""); }} autoComplete="family-name" />
        <span className="self-center px-1 text-lg font-semibold text-[#666]">{ar ? "أو" : "or"}</span>
        <BookingField id="manage-katara-number" label={ar ? "رقم كتارا" : "Katara number"} placeholder="2662331" value={kataraNumber} onChange={value => { setKataraNumber(value); setError(""); }} />
        <button type="submit" className="flex min-h-12 shrink-0 items-center justify-center rounded-xl bg-primary px-8 py-3 text-sm font-bold text-white transition hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">{ar ? "بحث" : "Search"}</button>
      </div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </form>
  );
}

function BookingField({ id, label, placeholder, value, onChange, autoComplete = "off" }: { id: string; label: string; placeholder: string; value: string; onChange: (value: string) => void; autoComplete?: string }) {
  return <div className="min-w-0 flex-1 rounded-xl bg-[#F7F7F7] px-4 py-3 focus-within:ring-2 focus-within:ring-primary/40"><label htmlFor={id} className="mb-2 block text-xs text-[#666]">{label}</label><input id={id} autoComplete={autoComplete} maxLength={100} value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder} className="w-full min-w-0 bg-transparent text-sm font-bold text-[#0D0D0D] outline-none placeholder:font-normal placeholder:text-gray-400" /></div>;
}
