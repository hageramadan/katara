"use client";

import { FiCheck } from "react-icons/fi";
import Dropdown from "@/components/ui/Dropdown";

export type SearchSelectOption = {
  value: string;
  label: string;
};

export default function SearchSelect({
  label,
  value,
  options,
  onChange,
  hideLabel = false,
  className = "",
}: {
  label: string;
  value: string;
  options: SearchSelectOption[];
  onChange: (value: string) => void;
  hideLabel?: boolean;
  className?: string;
}) {
  const selectedOption = options.find((option) => option.value === value);

  return (
    <Dropdown
      fitViewport
      width="w-full"
      align="start"
      className={`min-w-0 ${className}`}
      triggerClassName="w-full min-w-0 justify-between rounded-xl border border-[#E4E8EE] bg-[#F8F9FB] px-3 py-2.5 text-start transition hover:border-[#AAB4C2] sm:px-4 sm:py-3"
      panelClassName="max-h-64 overflow-x-hidden overflow-y-auto overscroll-contain"
      trigger={
        <span className={`flex min-w-0 flex-1 items-start ${hideLabel ? "flex-row" : "flex-col gap-1"}`}>
          {!hideLabel && <span className="text-[11px] font-medium text-[#77808D] sm:text-xs">{label}</span>}
          <span className="w-full truncate text-sm font-bold text-[#263142] sm:text-base">
            {selectedOption?.label}
          </span>
        </span>
      }
    >
      {(close) => (
        <div className="py-1">
          {options.map((option) => {
            const selected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  close();
                }}
                className={`flex min-h-11 w-full min-w-0 items-center justify-between gap-3 px-3 py-2.5 text-start text-sm transition sm:px-4 ${selected ? "bg-[#E7F7F7] font-bold text-[#0D154B]" : "text-[#354052] hover:bg-[#F7F8FA]"}`}
              >
                <span className="min-w-0 whitespace-normal break-words">{option.label}</span>
                {selected && <FiCheck className="shrink-0 text-[#0D154B]" />}
              </button>
            );
          })}
        </div>
      )}
    </Dropdown>
  );
}
