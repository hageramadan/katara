"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { useApp } from "@/context/AppContext";
import { AgencyButton, AgencyCard, AgencyField } from "../ui/AgencyPrimitives";

export default function AgencySecurityForm() {
  const { lang } = useApp();
  const ar = lang === "ar";
  const [passwords, setPasswords] = useState({ old: "", next: "", confirmation: "" });
  const [email, setEmail] = useState("moataz@example.com");
  const enough = passwords.next.length >= 10;
  const uppercase = /[A-Z]/.test(passwords.next);
  return <AgencyCard title={ar ? "أمان الحساب" : "Account security"}>
    <AgencyField label={ar ? "البريد الإلكتروني" : "Email address"} type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
    <form className="mt-8 space-y-6" onSubmit={(event) => {
      event.preventDefault();
      if (!enough || !uppercase || passwords.next !== passwords.confirmation) { toast.error(ar ? "راجعي متطلبات كلمة المرور وتطابق التأكيد" : "Check the password requirements and confirmation"); return; }
      setPasswords({ old: "", next: "", confirmation: "" });
      toast.success(ar ? "تمت معاينة تغيير كلمة المرور محليًا" : "Password change preview completed locally");
    }}>
      <div><h3 className="text-sm font-bold">{ar ? "تغيير كلمة المرور" : "Change password"}</h3><p className="mt-2 text-xs text-[#9B9EA7]">{ar ? "إدارة حسابك على كتارا جو" : "Manage your Katara Go account"}</p></div>
      {([ ["old", ar ? "كلمة المرور القديمة" : "Current password"], ["next", ar ? "كلمة المرور الجديدة" : "New password"], ["confirmation", ar ? "تأكيد كلمة المرور الجديدة" : "Confirm new password"] ] as const).map(([key, label]) => <AgencyField key={key} label={label} type="password" required autoComplete={key === "old" ? "current-password" : "new-password"} value={passwords[key]} onChange={(event) => setPasswords({ ...passwords, [key]: event.target.value })} />)}
      <div className="space-y-2 text-xs"><p className="font-semibold">{ar ? "متطلبات كلمة المرور" : "Password requirements"}</p><p className={enough ? "text-green-600" : "text-[#9B9EA7]"}>{ar ? "تحتوي على 10 أحرف كحد أدنى" : "At least 10 characters"}<bdi className="float-end">{Math.min(passwords.next.length, 10)}/10</bdi></p><p className={uppercase ? "text-green-600" : "text-[#9B9EA7]"}>{ar ? "تحتوي على حرف كبير واحد على الأقل" : "At least one uppercase letter"}<bdi className="float-end">{uppercase ? 1 : 0}/1</bdi></p></div>
      <div className="flex justify-end"><AgencyButton type="submit">{ar ? "تغيير كلمة المرور" : "Change password"}</AgencyButton></div>
    </form>
  </AgencyCard>;
}
