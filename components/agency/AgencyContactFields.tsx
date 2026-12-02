"use client";
import { useApp } from "@/context/AppContext";
import { AgencyField } from "./ui/AgencyPrimitives";
import FloatingLabelPhone from "@/components/auth/common/FloatingLabelPhone";

export default function AgencyContactFields({ phone, email, code, phoneLabel, onPhone, onEmail, onCode }: { phone: string; email?: string; code: string; phoneLabel?: string; onPhone: (value: string) => void; onEmail?: (value: string) => void; onCode: (value: string) => void }) {
  const { lang } = useApp();
  const ar = lang === "ar";
  return <div className="space-y-5">
    <div><h3 className="mb-2 text-sm font-bold">{ar ? "معلومات الاتصال" : "Contact information"}</h3><p className="text-xs leading-6 text-[#9B9EA7]">{ar ? "قم بملء معلومات الاتصال الخاصة بك لتجربة حجز أكثر سلاسة." : "Add your contact information for a smoother booking experience."}</p></div>
    <FloatingLabelPhone label={phoneLabel ?? (ar ? "رقم الهاتف" : "Phone number")}
      value={phone} dialCode={code}
      onValueChange={onPhone} onDialCodeChange={onCode} />
    {email !== undefined && onEmail && <AgencyField label={ar ? "البريد الإلكتروني" : "Email address"} type="email" value={email} onChange={(event) => onEmail(event.target.value)} />}
  </div>;
}
