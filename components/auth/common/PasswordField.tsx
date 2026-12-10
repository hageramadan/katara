"use client";
import { useId, useState } from "react";
import { useApp } from "@/context/AppContext";
import { FiEye, FiEyeOff } from "react-icons/fi";

type PasswordFieldProps = {
  variant?: "default" | "recovery";
  label: string;
  required?: boolean;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  helper?: string;
  minLength?: number;
  error?: string;
  invalid?: boolean;
};

export default function PasswordField({
  variant = "default",
  label,
  required,
  value,
  onChange,
  placeholder = "••••••••",
  helper,
  minLength,
  error,
  invalid = false,
}: PasswordFieldProps) {
  const recovery = variant === "recovery";
  const [show, setShow] = useState(false);
  const id = useId();
  const { lang } = useApp();
  const lengthError = minLength && value.length > 0 && value.length < minLength
    ? (lang === "ar" ? `كلمة المرور يجب ألا تقل عن ${minLength} أحرف أو أرقام.` : `Password must have at least ${minLength} characters.`)
    : undefined;
  const validationError = lengthError ?? error;

  return (
    <div>
      <label htmlFor={id} className={recovery ? "sr-only" : "block text-xs md:text-sm font-semibold text-[#1E2A3A] mb-2"}>
       {label}
        {required && <span className="text-[#D1454A] font-bold ms-1">*</span>}
        
      </label>
      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          autoComplete={recovery ? "new-password" : undefined}
          required={required}
          minLength={minLength}
          aria-invalid={Boolean(validationError || invalid)}
          aria-describedby={validationError ? `${id}-error` : helper ? `${id}-helper` : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`
            w-full bg-[#FAFCFE] rounded-[10px]
          px-4 py-3 pe-12 border ${validationError || invalid ? "border-[#D1454A]" : "border-[#DCE3EC]"}
          text-[#0D154B] text-sm md:text-sm font-medium
          outline-none focus:ring-2 focus:ring-[#0D154B]/20
          transition
          ${recovery ? `h-[48px] min-w-0 rounded-lg! py-2! ps-3! pe-12! text-[16px]! placeholder:text-[#B4CADF] ${validationError || invalid ? "bg-[#FFF7F7]!" : "bg-white!"}` : ""}
          `}
        />
        <button
          type="button"
          aria-label={show ? (lang === "ar" ? "إخفاء كلمة المرور" : "Hide password") : (lang === "ar" ? "إظهار كلمة المرور" : "Show password")}
          onClick={() => setShow(!show)}
          className={`absolute top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#0D154B] transition ${recovery ? "inset-e-0 flex size-[44px] items-center justify-center text-[#B4CADF]" : "inset-e-4"}`}
        >
          {show ? <FiEyeOff className="text-lg" /> : <FiEye className="text-lg" />}
        </button>
      </div>
      {validationError && <p id={`${id}-error`} className={`mt-1.5 text-[#D1454A] ${recovery ? "text-sm" : "text-xs"}`}>{validationError}</p>}
      {helper && !validationError && (
        <p id={`${id}-helper`} className="text-[11px] md:text-xs text-gray-400 mt-1.5">{helper}</p>
      )}
    </div>
  );
}
