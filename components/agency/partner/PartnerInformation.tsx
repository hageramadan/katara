"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { FiUser } from "react-icons/fi";
import toast from "react-hot-toast";
import { useApp } from "@/context/AppContext";
import { AgencyButton, AgencyCard, AgencyField, AgencySelect } from "../ui/AgencyPrimitives";
import AgencyContactFields from "../AgencyContactFields";
import AgencySecurityForm from "./AgencySecurityForm";

export default function PartnerInformation() {
  const { lang } = useApp();
  const ar = lang === "ar";
  const [tab, setTab] = useState("agency");
  const [values, setValues] = useState<Record<string, string>>({ agency: "الأفضل", name: "Moataz Elrawy", designation: "الأفضل", currency: "KWD", type: "B2B", profile: "B2B Profile", phone: "1068622014", code: "+20" });
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (!photo) return; const url = URL.createObjectURL(photo); const frame = requestAnimationFrame(() => setPhotoUrl(url)); return () => { cancelAnimationFrame(frame); URL.revokeObjectURL(url); }; }, [photo]);
  const update = (key: string, value: string) => setValues((previous) => ({ ...previous, [key]: value }));
  return <div className="space-y-5">
    <div role="group" aria-label={ar ? "تفاصيل الشريك" : "Partner details"} className="grid grid-cols-2 border-b border-[#E9EAEE] bg-white">
      {[{ id: "agency", label: ar ? "تفاصيل الوكالة" : "Agency details" }, { id: "operations", label: ar ? "تفاصيل العمليات والحساب" : "Operations & account details" }].map((item) => <button key={item.id} type="button" aria-pressed={tab === item.id} onClick={() => setTab(item.id)} className={`min-h-16 border-b-2 px-3 text-sm font-semibold ${tab === item.id ? "border-[#393F79] text-[#11154F]" : "border-transparent text-[#92959D]"}`}>{item.label}</button>)}
    </div>
    {tab === "agency" ? <>
      <div className="flex flex-col items-center gap-4 bg-white py-7"><div className="relative grid size-24 place-items-center overflow-hidden rounded-full bg-[#EDF4F4] text-[#393F79]">{photoUrl ? <Image src={photoUrl} alt={ar ? "صورة الوكالة" : "Agency photo"} fill unoptimized className="object-cover" /> : <FiUser className="size-12" />}</div><button type="button" onClick={() => inputRef.current?.click()} className="text-sm text-[#6340A0] underline">{ar ? "تغيير الصورة" : "Change photo"}</button><input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(event) => setPhoto(event.target.files?.[0] ?? null)} /></div>
      <AgencyCard title={ar ? "البيانات الشخصية" : "Personal information"}>
        <div className="grid gap-x-4 gap-y-6 sm:grid-cols-2">
          {[ ["agency", ar ? "اسم الوكالة" : "Agency name"], ["name", ar ? "اسم الشخص" : "Contact name"], ["designation", "Designation"] ].map(([key, label]) => <AgencyField key={key} className={key === "designation" ? "sm:col-span-2" : ""} label={label} value={values[key]} onChange={(event) => update(key, event.target.value)} />)}
          <div className="grid gap-4 sm:col-span-2 sm:grid-cols-3"><AgencyField label={ar ? "العنوان" : "Address"} value={values.address ?? ""} onChange={(event) => update("address", event.target.value)} /><AgencySelect label={ar ? "الجنسية" : "Nationality"} value={values.nationality ?? ""} options={["مصر", "الكويت", "السعودية", "الإمارات"]} onChange={(value) => update("nationality", value)} /><AgencySelect label={ar ? "المدينة" : "City"} value={values.city ?? ""} options={["القاهرة", "الكويت", "دبي", "الرياض"]} onChange={(value) => update("city", value)} /></div>
          <AgencyField label={ar ? "رقم صندوق البريد" : "P.O. box"} value={values.postcode ?? ""} onChange={(event) => update("postcode", event.target.value)} /><AgencySelect label={ar ? "المنطقة الزمنية" : "Time zone"} value={values.timezone ?? ""} options={["Africa/Cairo", "Asia/Kuwait", "Asia/Dubai"]} onChange={(value) => update("timezone", value)} />
          <AgencySelect label={ar ? "اللغة" : "Language"} value={values.language ?? ""} options={["العربية", "English"]} onChange={(value) => update("language", value)} /><AgencyField label={ar ? "العملة" : "Currency"} value={values.currency} onChange={(event) => update("currency", event.target.value)} />
          <AgencyField label={ar ? "نوع الوكالة" : "Agency type"} value={values.type} onChange={(event) => update("type", event.target.value)} /><AgencyField label="Profile B2B" value={values.profile} onChange={(event) => update("profile", event.target.value)} />
          <div className="sm:col-span-2"><AgencySelect label={ar ? "قناة المبيعات" : "Sales channel"} value={values.channel ?? ""} options={["Online", "Branch", "B2B"]} onChange={(value) => update("channel", value)} /></div>
        </div>
        <div className="mt-7 border-t border-[#ECEEF2] pt-6"><AgencyContactFields phone={values.phone} code={values.code} onPhone={(value) => update("phone", value)} onCode={(value) => update("code", value)} /></div>
        <div className="mt-5 flex justify-end"><AgencyButton onClick={() => toast.success(ar ? "تم حفظ التغييرات في المعاينة" : "Changes saved in this preview")}>{ar ? "حفظ" : "Save"}</AgencyButton></div>
      </AgencyCard>
      <EmailPreferences />
      <AgencySecurityForm />
    </> : <div className="space-y-5"><ContactCard title={ar ? "تفاصيل العمليات" : "Operations details"} /><ContactCard title={ar ? "تفاصيل الحساب" : "Account details"} office /></div>}
  </div>;
}

function ContactCard({ title, office = false }: { title: string; office?: boolean }) {
  const { lang } = useApp(); const ar = lang === "ar";
  const [values, setValues] = useState({ name: "Moataz Elrawy", designation: "الأفضل", phone: "1068622014", code: "+20", email: "moataz@example.com" });
  return <AgencyCard title={title}><div className="mb-6 grid gap-5 sm:grid-cols-2"><AgencyField label={ar ? "اسم الشخص المسؤول عن العملية" : "Responsible person"} value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} /><AgencyField label="Designation" value={values.designation} onChange={(event) => setValues({ ...values, designation: event.target.value })} /></div><AgencyContactFields {...values} phoneLabel={office ? (ar ? "رقم المكتب" : "Office number") : undefined} onPhone={(phone) => setValues({ ...values, phone })} onCode={(code) => setValues({ ...values, code })} onEmail={(email) => setValues({ ...values, email })} /></AgencyCard>;
}
function EmailPreferences() {
  const { lang } = useApp(); const ar = lang === "ar";
  const [formats, setFormats] = useState<Record<string, string>>({});
  return <AgencyCard title={ar ? "تفاصيل البريد الإلكتروني" : "Email preferences"}><div className="grid gap-6 sm:grid-cols-2">{["flight", "hotel"].map((type) => <div key={type} className="space-y-4">
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-[#11154F]" />{type === "flight" ? (ar ? "إرسال تذكرة الطيران إلى الركاب" : "Send flight ticket to passengers") : (ar ? "إرسال قسيمة الفندق إلى الركاب" : "Send hotel voucher to passengers")}</label>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-[#11154F]" />{ar ? "إرسال إلى معرفات البريد الإلكتروني المحددة" : "Send to selected email addresses"}</label>
    <AgencySelect label={ar ? "إرسال تذكرة بدون أجرة" : "Ticket email format"} value={formats[type] ?? ""} onChange={(value) => setFormats({ ...formats, [type]: value })} options={ar ? ["بدون أجرة", "شامل الأجرة"] : ["Without fare", "Including fare"]} />
  </div>)}</div></AgencyCard>;
}
