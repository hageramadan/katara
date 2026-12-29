"use client";

import CityInput from "@/components/hero/forms/CityInput";
import { useApp } from "@/context/AppContext";

export default function CitySelect({ label, value, onChange, compact = false, className = "" }: {
  label: string; value: string; onChange: (code: string) => void; compact?: boolean; className?: string;
}) {
  const { lang } = useApp();
  return <CityInput label={label} lang={lang} value={{ id: value, code: value, name: value }} onChange={city => onChange(city.code)} compact={compact} className={className} />;
}
