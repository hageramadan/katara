"use client";
import { useApp } from "@/context/AppContext";
import CustomSelect from "@/components/ui/CustomSelect";
import DatePicker from "@/components/ui/DatePicker";
import type { SearchField } from "@/lib/agency/types";

export default function AgencySearchField({ field, value, onChange }: { field: SearchField; value: string; onChange: (value: string) => void }) {
  const { lang } = useApp();
  const label = lang === "ar" ? field.ar : field.en;
  if (field.type === "select") return <CustomSelect
    ariaLabel={label} value={value} onChange={onChange} placeholder={label}
    options={(field.options ?? []).map((option) => ({ value: option, label: option }))}
    width="w-full"
    className={`min-w-0 [&>button]:min-h-15 [&>button]:rounded-lg [&>button]:border-[#E5E7ED] [&>button]:px-4 [&>button]:font-normal [&>button]:text-base [&>button>svg]:text-[#8C9099] ${value ? "[&>button]:text-[#202124]" : "[&>button]:text-[#8C9099]"}`}
  />;
  if (field.type === "date") return <div role="group" aria-label={label}>
    <DatePicker value={value ? new Date(`${value}T12:00:00`) : undefined} onChange={(date) => onChange(date ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}` : "")}
      placeholderAr={label} placeholderEn={label}
      className={`[&>button]:min-h-15 [&>button]:rounded-lg [&>button]:border [&>button]:border-[#E5E7ED] [&>button]:bg-white [&>button]:px-4 [&>button_span]:text-base [&>button_span]:font-normal [&>button_svg]:size-6 [&>button_svg]:text-[#8C9099] ${value ? "[&>button_span]:text-[#202124]" : "[&>button_span]:text-[#8C9099]"}`} />
  </div>;
  return <input aria-label={label} placeholder={label} value={value} onChange={(event) => onChange(event.target.value)}
    className="min-h-15 w-full min-w-0 rounded-lg border border-[#E5E7ED] bg-white px-4 py-4 text-base text-[#202124] outline-none transition placeholder:text-[#8C9099] focus:border-[#41477D] focus:ring-2 focus:ring-[#11154F]/10" />;
}
