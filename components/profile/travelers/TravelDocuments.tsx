"use client";

import { useId, useState } from "react";
import { FiChevronDown, FiUpload } from "react-icons/fi";
import { useApp } from "@/context/AppContext";
import type { TravelerData } from "@/lib/travelers/types";
import CustomSelect from "@/components/ui/CustomSelect";

type Props = { traveler: TravelerData; onChange: (traveler: TravelerData) => void };

export default function TravelDocuments({ traveler, onChange }: Props) {
  const { lang } = useApp();
  const ar = lang === "ar";
  const [document, setDocument] = useState<"passport" | "nationalId">("passport");
  const id = useId();
  const passport = document === "passport";
  const numberKey = passport ? "passportNumber" : "nationalIdNumber";
  const issueKey = passport ? "passportIssueDate" : "nationalIdIssueDate";
  const expiryKey = passport ? "passportExpiry" : "nationalIdExpiry";
  const fileKey = passport ? "passportFile" : "nationalIdFile";
  const attachment = traveler[fileKey];
  const numberLabel = passport ? (ar ? "رقم الجواز" : "Passport number") : (ar ? "رقم البطاقة الوطنية" : "National ID number");

  return (
    <details open className="group/documents rounded-2xl border border-[#3A407D] bg-[#EEEFF8] text-[#343434]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-t-[15px] bg-[#393F79] px-4 py-4 text-sm font-bold text-white marker:content-none sm:text-base [&::-webkit-details-marker]:hidden">
        {ar ? "ملفات السفر" : "Travel documents"}
        <FiChevronDown aria-hidden="true" className="shrink-0 transition-transform group-open/documents:rotate-180" />
      </summary>
      <div className="space-y-3 px-3 pb-8 pt-4 sm:px-4">
        <div className="flex items-center justify-between gap-3">
          <div role="group" aria-label={ar ? "نوع الوثيقة" : "Document type"} className="flex flex-wrap gap-2 sm:gap-5">
            {(["passport", "nationalId"] as const).map((type) => (
              <button key={type} type="button" aria-pressed={document === type} onClick={() => setDocument(type)}
                className={`min-h-10 rounded-xl border-2 border-[#0D154B] px-3 py-2 text-xs transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#393F79] sm:text-sm ${document === type ? "bg-[#0D154B] text-white" : "bg-white text-[#0D154B] hover:bg-[#E1E4F5]"}`}>
                {type === "passport" ? (ar ? "جواز سفر" : "Passport") : (ar ? "بطاقة وطنية" : "National ID")}
              </button>
            ))}
          </div>
          <label className="relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg text-black hover:bg-white/70 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#393F79]">
            <FiUpload aria-hidden="true" className="size-6" />
            <span className="sr-only">{ar ? "إرفاق وثيقة السفر" : "Attach travel document"}</span>
            <input key={`${traveler.id}-${document}`} type="file" accept="image/*,.pdf" className="absolute inset-0 w-full cursor-pointer opacity-0"
              onChange={(event) => { const file = event.target.files?.[0]; if (file) onChange({ ...traveler, [fileKey]: file }); }} />
          </label>
        </div>
        {attachment && <p className="break-all text-xs text-[#393F79]">{attachment.name}</p>}
        <div>
          <label htmlFor={`${id}-number`} className="mb-1.5 block text-sm">{numberLabel} <span aria-hidden="true" className="text-red-500">*</span></label>
          <input id={`${id}-number`} value={traveler[numberKey]} onChange={(event) => onChange({ ...traveler, [numberKey]: event.target.value })}
            placeholder={passport ? (ar ? "رقم جواز السفر" : "Passport number") : (ar ? "رقم البطاقة الوطنية" : "National ID number")}
            className="min-h-12 w-full rounded-2xl border border-transparent bg-white px-4 py-3 text-center text-sm text-[#0D154B] outline-none placeholder:text-[#94A5BF] focus:border-[#393F79] focus:ring-2 focus:ring-[#393F79]/15" />
        </div>
        <DocumentDate label={passport ? (ar ? "تاريخ إصدار الجواز" : "Passport issue date") : (ar ? "تاريخ إصدار البطاقة" : "ID issue date")}
          value={traveler[issueKey] ?? ""} onChange={(value) => onChange({ ...traveler, [issueKey]: value })} />
        <DocumentDate label={passport ? (ar ? "تاريخ انتهاء الجواز" : "Passport expiry date") : (ar ? "تاريخ انتهاء البطاقة" : "ID expiry date")}
          value={traveler[expiryKey]} onChange={(value) => onChange({ ...traveler, [expiryKey]: value })} future />
      </div>
    </details>
  );
}

function DocumentDate({ label, value, onChange, future = false }: { label: string; value: string; onChange: (value: string) => void; future?: boolean }) {
  const { lang } = useApp();
  const ar = lang === "ar";
  const [year = "", month = "", day = ""] = value.split("-");
  const currentYear = new Date().getFullYear();
  const lastYear = currentYear + (future ? 30 : 0);
  const years = Array.from({ length: future ? 51 : 101 }, (_, index) => String(lastYear - index));
  if (year && !years.includes(year)) years.push(year);
  const daysInMonth = month ? new Date(Number(year) || 2000, Number(month), 0).getDate() : 31;
  const parts = [
    { key: "day", label: ar ? "اليوم" : "Day", value: day, options: Array.from({ length: daysInMonth }, (_, index) => String(index + 1).padStart(2, "0")) },
    { key: "month", label: ar ? "الشهر" : "Month", value: month, options: Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, "0")) },
    { key: "year", label: ar ? "السنة" : "Year", value: year, options: years },
  ];
  function updatePart(key: string, selected: string) {
    const next = { year, month, day, [key]: selected };
    if (next.month && next.day) {
      const maxDay = new Date(Number(next.year) || 2000, Number(next.month), 0).getDate();
      next.day = String(Math.min(Number(next.day), maxDay)).padStart(2, "0");
    }
    onChange([next.year, next.month, next.day].join("-"));
  }
  return (
    <fieldset>
      <legend className="mb-2 text-sm">{label} <span aria-hidden="true" className="text-red-500">*</span></legend>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {parts.map((part) => <CustomSelect key={part.key}
          ariaLabel={`${label} - ${part.label}`}
          value={part.value}
          onChange={(selected) => updatePart(part.key, selected)}
          placeholder={part.label}
          options={part.options.map((option) => ({ value: option, label: option }))}
          width="w-full"
          className="min-w-0 [&>button]:min-h-12 [&>button]:px-3"
        />)}
      </div>
    </fieldset>
  );
}
