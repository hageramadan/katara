"use client";
import { useDeferredValue, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { FiCheck, FiChevronDown, FiMapPin } from "react-icons/fi";
import { cityDirectory, type City } from "@/lib/cities";
import { useCities } from "@/lib/use-cities";
import { useAnchoredPopover } from "@/components/ui/useAnchoredPopover";
export default function CityInput({ label, value, onChange, lang, compact = false, className = "" }: { label: string; value: City; onChange: (city: City) => void; lang: "ar" | "en"; compact?: boolean; className?: string }) {
  const directory = useCities(lang);
  const selectedCity = directory.cities.find(city => city.code === value.code);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const panelStyle = useAnchoredPopover({ open, anchor: root, panel, minWidth: 280, maxHeight: 360 });
  const id = useId();
  useEffect(() => {
    const close = (event: MouseEvent) => { if (!root.current?.contains(event.target as Node)) { setOpen(false); setQuery(null); } };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  return <div ref={root} onKeyDown={event => { if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); root.current?.querySelector("input")?.focus(); setOpen(false); setQuery(null); } }} className={`relative min-w-0 flex-1 ${className} ${compact ? "" : `rounded-xl border bg-[#F7F7F7] px-3 py-2 transition sm:px-4 sm:py-3 ${open ? "border-[#AAB4C2] ring-2 ring-primary/5" : "border-transparent hover:border-[#E4E8EE]"}`}`}>
    <label htmlFor={id} className={compact ? "mb-2 block text-xs text-[#8D99B1]" : "mb-1 block text-xs text-[#4A4A4A] sm:mb-2 sm:text-base"}>{label}</label>
    <input id={id} role="combobox" aria-expanded={open} aria-controls={open ? id + "-cities" : undefined} aria-autocomplete="list" autoComplete="off"
      value={query ?? (selectedCity ? `${selectedCity.name} - ${selectedCity.code}` : value.code)} placeholder={lang === "ar" ? "ابحث باسم المدينة أو الكود" : "Search city name or code"}
      onFocus={() => { setQuery(""); setOpen(true); }} onChange={event => { setQuery(event.target.value); setOpen(true); }}
      onKeyDown={event => { if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); setOpen(false); setQuery(null); } if (event.key === "ArrowDown") { event.preventDefault(); root.current?.querySelector<HTMLButtonElement>("[data-city-option]")?.focus(); } }}
      className={`w-full min-w-0 pe-7 text-[16px] font-bold text-[#263142] outline-none placeholder:font-normal placeholder:text-[#8D99AB] ${compact ? "min-h-11 rounded-xl border border-[#E5E8F1] bg-white ps-3 py-2 focus:border-primary" : "bg-transparent sm:text-base"}`} />
    <FiChevronDown aria-hidden="true" className={`pointer-events-none absolute end-3 bottom-3 text-sm text-primary transition-transform sm:end-4 sm:bottom-4 ${open ? "rotate-180" : ""}`} />
    {open && <div ref={panel} style={panelStyle} className="absolute z-50 flex min-h-0 flex-col overflow-hidden rounded-xl border border-primary/10 bg-white p-1.5 shadow-xl"><CityOptions id={id + "-cities"} lang={lang} query={query ?? ""} selected={value.code} onSelect={city => { onChange(city); setQuery(null); setOpen(false); }} /></div>}
  </div>;
}
function CityOptions({ id, lang, query, selected, onSelect }: { id: string; lang: "ar" | "en"; query: string; selected: string; onSelect: (city: City) => void }) {
  const store = cityDirectory(lang);
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const text = useDeferredValue(query.trim().toLowerCase());
  const [limit, setLimit] = useState(100);
  const cities = state.cities.filter(city => (city.name + " " + city.code).toLowerCase().includes(text));
  return <>
    <div id={id} role="listbox" aria-label={lang === "ar" ? "المدن" : "Cities"} aria-busy={state.loading} className="min-h-0 flex-1 overscroll-contain overflow-x-hidden overflow-y-auto" onKeyDown={event => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      const options = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("[data-city-option]"));
      const index = options.indexOf(event.target as HTMLButtonElement);
      if (index >= 0) { event.preventDefault(); options[(index + (event.key === "ArrowDown" ? 1 : options.length - 1)) % options.length]?.focus(); }
    }}>
      {cities.slice(0, limit).map(city => <button type="button" role="option" aria-selected={city.code === selected} data-city-option key={city.code} onClick={() => onSelect(city)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-start text-sm transition focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${city.code === selected ? "bg-[#E7F7F7] font-bold text-primary" : "text-[#354052] hover:bg-[#F7F8FA] focus:bg-[#F7F8FA]"}`}><FiMapPin aria-hidden="true" className="shrink-0 text-[#8D99AB]" /><span className="min-w-0 flex-1 break-words">{city.name}</span><bdi className="rounded-md bg-[#F0F2F6] px-2 py-1 text-[11px] font-semibold text-[#657187]">{city.code}</bdi>{city.code === selected && <FiCheck aria-hidden="true" className="shrink-0 text-primary" />}</button>)}
      {!state.loading && state.complete && !cities.length && <p role="status" className="p-2 text-sm text-gray-500">{lang === "ar" ? "لا توجد مدن مطابقة" : "No matching cities"}</p>}
    </div>
    {state.loading && <div className="flex justify-center p-2"><LoadingSpinner size="sm" /></div>}
    {state.error && <button type="button" onClick={store.retry} className="w-full p-2 text-sm text-primary">{lang === "ar" ? "تعذر تحميل بعض المدن. إعادة المحاولة" : "Unable to load some cities. Retry"}</button>}
    {limit < cities.length && <button type="button" onClick={() => setLimit(current => current + 100)} className="w-full p-2 text-sm font-bold text-primary">{lang === "ar" ? "عرض المزيد" : "Show more"}</button>}
  </>;
}
