"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { useApp } from "@/context/AppContext";
import type { AgencyUser } from "@/lib/agency/types";
import { useAgency } from "../AgencyProvider";
import { AgencyButton, AgencyCard, AgencyField, AgencySelect } from "../ui/AgencyPrimitives";
import AgencyContactFields from "../AgencyContactFields";

const emptyUser: AgencyUser = { id: "", name: "", email: "", phone: "", country: "", city: "", role: "", markup: "", active: true };
export default function AgencyUserForm() {
  const params = useSearchParams(); const { users } = useAgency();
  const id = params.get("edit");
  return <UserForm key={id ?? "new"} initial={users.find((user) => user.id === id) ?? emptyUser} />;
}
function UserForm({ initial }: { initial: AgencyUser }) {
  const { lang } = useApp(); const ar = lang === "ar"; const router = useRouter();
  const { saveUser } = useAgency();
  const [values, setValues] = useState(initial); const [code, setCode] = useState("+20"); const [password, setPassword] = useState("");
  const update = (key: keyof AgencyUser, value: string) => setValues((current) => ({ ...current, [key]: value }));
  return <div className="space-y-5"><div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-xl font-bold sm:text-2xl">{initial.id ? (ar ? "تعديل المستخدم" : "Edit user") : (ar ? "إضافة مستخدم جديد" : "Add new user")}</h1><Link href="/agency/users" className="text-sm text-[#7C8291] underline">{ar ? "العودة للمستخدمين" : "Back to users"}</Link></div>
    <AgencyCard title={ar ? "بيانات المستخدم" : "User details"}><form className="space-y-6" onSubmit={(event) => {
      event.preventDefault();
      if (!values.role) { toast.error(ar ? "اختاري دور المستخدم" : "Select a user role"); return; }
      saveUser({ ...values, id: values.id || `staff-${Date.now()}` }); setPassword("");
      toast.success(ar ? "تم حفظ المستخدم في المعاينة" : "User saved in this preview"); router.push("/agency/users");
    }}>
      <div className="grid gap-5 sm:grid-cols-3"><AgencyField label={ar ? "اسم المستخدم" : "User name"} required value={values.name} onChange={(event) => update("name", event.target.value)} /><AgencyField label={ar ? "الدولة" : "Country"} required value={values.country} onChange={(event) => update("country", event.target.value)} /><AgencyField label={ar ? "المدينة" : "City"} required value={values.city} onChange={(event) => update("city", event.target.value)} /></div>
      <AgencySelect label={ar ? "دور المستخدم" : "User role"} value={values.role} onChange={(value) => update("role", value)} options={["Agency User", "Agency Admin", "Finance"]} />
      <AgencySelect label="Markup" value={values.markup} onChange={(value) => update("markup", value)} options={["Standard", "5%", "10%"]} />
      <AgencyContactFields phone={values.phone} code={code} email={values.email} onPhone={(value) => update("phone", value)} onCode={setCode} onEmail={(value) => update("email", value)} />
      <h3 className="pt-2 text-sm font-bold">{ar ? "كلمة المرور" : "Password"}</h3>
      <AgencyField label={ar ? "كلمة المرور" : "Password"} type="password" minLength={8} required={!initial.id} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
      <div className="flex justify-end"><AgencyButton type="submit" className="min-w-28">{ar ? "حفظ" : "Save"}</AgencyButton></div>
    </form></AgencyCard>
  </div>;
}
