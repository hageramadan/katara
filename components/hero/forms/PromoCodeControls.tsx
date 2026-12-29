"use client";

import { useState } from "react";
import { FiCheck } from "react-icons/fi";
import Dropdown from "@/components/ui/Dropdown";
import { useApp } from "@/context/AppContext";

export default function PromoCodeControls() {
  const { lang } = useApp();
  const ar = lang === "ar";
  const [code, setCode] = useState("");
  const [selected, setSelected] = useState("SM123");

  return <div className="contents sm:flex sm:min-w-0 sm:flex-none sm:items-center sm:gap-2" role="group" aria-label={ar ? "رمز العرض" : "Offer code"}>
    <input aria-label={ar ? "ادخل الرمز هنا" : "Enter code here"} value={code} onChange={event => setCode(event.target.value)} maxLength={32} placeholder={ar ? "ادخل الرمز هنا" : "Enter code here"} className="min-h-[44px] w-full min-w-0 rounded-xl border border-[#E4E8EE] bg-[#F7F7F7] px-3 py-3 text-start text-[16px] text-primary outline-none transition placeholder:text-[#A0A5AE] focus:border-primary sm:h-11 sm:w-36 sm:rounded-full sm:py-0 sm:text-sm" />
    <Dropdown width="w-full" align="start" className="min-w-0 w-full sm:w-28 sm:shrink-0" triggerClassName="min-h-[44px] w-full justify-between rounded-xl border border-[#D9DDE5] bg-white px-3 py-3 text-base font-medium sm:h-11 sm:rounded-full sm:py-0 sm:text-sm" trigger={<span dir="ltr">{selected}</span>}>
      {close => <button type="button" onClick={() => { setSelected("SM123"); setCode(""); close(); }} className="flex w-full items-center justify-between gap-2 bg-[#E7F7F7] px-3 py-3 text-sm font-semibold text-primary"><span dir="ltr">SM123</span><FiCheck aria-hidden="true" /></button>}
    </Dropdown>
  </div>;
}
