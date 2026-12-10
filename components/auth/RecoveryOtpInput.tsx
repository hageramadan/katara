"use client";

import { useRef } from "react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  invalid: boolean;
  verified: boolean;
  disabled: boolean;
  language: "ar" | "en";
};

export default function RecoveryOtpInput({ value, onChange, invalid, verified, disabled, language }: Props) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  function insert(index: number, text: string) {
    const digits = text.replace(/\D/g, "").slice(0, 4 - index);
    if (!digits) return;
    // No gaps: typing into an empty later box starts at the next available box.
    const start = Math.min(index, value.length);
    const next = `${value.slice(0, start)}${digits}${value.slice(start + digits.length)}`.slice(0, 4);
    onChange(next);
    inputs.current[Math.min(start + digits.length, 3)]?.focus();
  }
  return <div role="group" aria-label={language === "ar" ? "رمز التحقق المكون من أربعة أرقام" : "Four-digit verification code"} dir="ltr" className="mx-auto grid w-full max-w-[280px] grid-cols-4 gap-2 sm:flex sm:max-w-none sm:justify-center sm:gap-3">
    {Array.from({ length: 4 }, (_, index) => <input
      key={index}
      ref={(element) => { inputs.current[index] = element; }}
      aria-label={language === "ar" ? `الرقم ${index + 1}` : `Digit ${index + 1}`}
      aria-invalid={invalid}
      aria-describedby={invalid ? "recovery-error" : verified ? "otp-success" : undefined}
      type="text" inputMode="numeric" autoComplete={index === 0 ? "one-time-code" : "off"}
      disabled={disabled || verified} value={value[index] ?? ""}
      onChange={(event) => {
        if (!event.target.value) {
          onChange(value.slice(0, index));
        } else insert(index, event.target.value);
      }}
      onFocus={(event) => event.target.select()}
      onPaste={(event) => { event.preventDefault(); insert(index, event.clipboardData.getData("text")); }}
      onKeyDown={(event) => {
        if (event.key === "Backspace") {
          event.preventDefault();
          const target = value[index] ? index : Math.max(0, index - 1);
          onChange(value.slice(0, target)); inputs.current[target]?.focus();
        } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault(); inputs.current[Math.max(0, Math.min(3, index + (event.key === "ArrowLeft" ? -1 : 1)))]?.focus();
        }
      }}
      className={`h-[56px] min-w-0 w-full rounded-[9px] border text-center text-2xl font-bold outline-none focus:ring-2 focus:ring-[#299EB0]/25 sm:size-14 ${verified ? "border-[#238552] bg-[#DDFCE9] text-[#007638]" : invalid ? "border-[#EF2929] bg-[#FFF5F5] text-[#D51D16]" : "border-[#E2E7EE] bg-white text-[#163B45]"}`}
    />)}
  </div>;
}

