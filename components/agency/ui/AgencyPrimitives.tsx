"use client";
import { useId, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import CustomSelect from "@/components/ui/CustomSelect";
import { useApp } from "@/context/AppContext";

export function AgencyCard({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return <section className={`min-w-0 rounded-2xl border border-[#E9EAEE] bg-white p-4 sm:p-6 ${className}`}>
    {title && <h2 className="mb-6 text-base font-bold text-[#202124]">{title}</h2>}{children}
  </section>;
}
export function AgencyButton({ children, tone = "primary", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "primary" | "light" | "danger" }) {
  const colors = { primary: "border-[#11154F] bg-[#11154F] text-white hover:bg-[#252B68]", light: "border-[#E7E9EF] bg-[#FAFBFC] text-[#11154F] hover:bg-[#E6F8FA]", danger: "border-[#C9000C] bg-[#C9000C] text-white hover:bg-red-800" };
  return <button type="button" {...props} className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-md border px-5 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${colors[tone]} ${className}`}>{children}</button>;
}
export function AgencyField({ label, className = "", type = "text", ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; className?: string }) {
  const { lang } = useApp();
  const id = useId();
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  const password = type === "password";
  const floating = focused || String(props.value ?? props.defaultValue ?? "") !== "" || type === "date";
  return <div className={`relative min-w-0 ${className}`}>
    <label htmlFor={id} className={`pointer-events-none absolute start-3 z-10 max-w-[calc(100%-2rem)] -translate-y-1/2 truncate bg-white px-1 text-[#8C9099] transition-all ${floating ? "top-0 text-xs" : "top-1/2 text-sm"}`}>{label}</label>
    <input id={id} type={password && visible ? "text" : type} {...props} onFocus={(event) => { setFocused(true); props.onFocus?.(event); }} onBlur={(event) => { setFocused(false); props.onBlur?.(event); }} className={`min-h-12 w-full min-w-0 rounded-lg border border-[#E5E7ED] bg-white px-3 py-3 text-sm text-[#202124] outline-none transition focus:border-[#41477D] focus:ring-2 focus:ring-[#11154F]/10 ${password ? "pe-16" : ""}`} />
    {password && <button type="button" aria-controls={id} aria-pressed={visible} aria-label={visible ? (lang === "ar" ? "إخفاء كلمة المرور" : "Hide password") : (lang === "ar" ? "إظهار كلمة المرور" : "Show password")} disabled={props.disabled} onClick={() => setVisible(!visible)} className="absolute inset-e-3 top-1/2 -translate-y-1/2 rounded px-1 py-2 text-xs text-[#8C9099] underline underline-offset-2 hover:text-[#11154F] focus-visible:outline-2 focus-visible:outline-[#11154F]">{visible ? (lang === "ar" ? "إخفاء" : "Hide") : (lang === "ar" ? "إظهار" : "Show")}</button>}
  </div>;
}
export function AgencySelect({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return <CustomSelect ariaLabel={label} value={value} onChange={onChange} placeholder={label} options={options.map((option) => ({ value: option, label: option }))} width="w-full" className="min-w-0 [&>button]:min-h-12 [&>button]:font-normal" />;
}
export function DetailGrid({ items, columns = 3 }: { items: { label: string; value: ReactNode }[]; columns?: 3 | 4 | 5 }) {
  const grid = { 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5" };
  return <dl className={`grid min-w-0 grid-cols-1 gap-x-4 gap-y-5 min-[360px]:grid-cols-2 sm:gap-x-6 sm:gap-y-7 ${grid[columns]}`}>
    {items.map((item) => <div key={item.label} className="min-w-0"><dt className="mb-2 text-xs text-[#9398A2]">{item.label}</dt><dd className="break-words text-sm font-medium leading-6 text-[#262626]">{item.value}</dd></div>)}
  </dl>;
}
