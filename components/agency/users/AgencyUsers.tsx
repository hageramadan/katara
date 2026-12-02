"use client";
import { useState } from "react";
import Link from "next/link";
import { FiMoreVertical } from "react-icons/fi";
import { useApp } from "@/context/AppContext";
import type { AgencyUser, SearchValues } from "@/lib/agency/types";
import { account } from "@/lib/agency/data";
import { useAgency } from "../AgencyProvider";
import { AgencyButton, AgencyCard } from "../ui/AgencyPrimitives";
import AgencyDataTable, { type AgencyColumn } from "../ui/AgencyDataTable";
import AgencySearchForm from "../ui/AgencySearchForm";
import AgencyDialog from "../ui/AgencyDialog";

export default function AgencyUsers() {
  const { lang } = useApp(); const ar = lang === "ar";
  const { users, toggleUser } = useAgency();
  const [search, setSearch] = useState<SearchValues>({});
  const [actionUser, setActionUser] = useState<AgencyUser | null>(null);
  const columns: AgencyColumn<AgencyUser>[] = [
    { key: "id", label: "Staff ID", value: (row) => row.id }, { key: "name", label: "Staff Name", value: (row) => row.name }, { key: "email", label: "Staff Email", value: (row) => row.email }, { key: "affiliate", label: "Affiliate", value: () => account.agency }, { key: "role", label: "User Type", value: (row) => row.role },
    { key: "status", label: "Status", value: (row) => row.active ? "Active" : "Deactivate", render: (row) => <span className={`inline-block min-w-20 rounded px-3 py-1 text-center text-xs font-semibold ${row.active ? "bg-[#EDFAE7] text-[#40AC17]" : "bg-[#FFECEE] text-[#E22A3C]"}`}>{row.active ? "Active" : "Deactivate"}</span> },
    { key: "action", label: "Action", value: () => "", render: (row) => <button type="button" aria-label={`${ar ? "خيارات المستخدم" : "User actions"} ${row.name}`} onClick={() => setActionUser(row)} className="grid size-9 place-items-center rounded-md bg-[#FAFBFC] text-[#777E8B] hover:bg-[#D7F6F8]"><FiMoreVertical /></button> },
  ];
  return <div className="space-y-5"><div className="flex flex-wrap items-center justify-between gap-4"><h1 className="text-xl font-bold sm:text-2xl">{ar ? "إدارة المستخدمين" : "User management"}</h1><Link href="/agency/users/new" className="rounded-md bg-[#11154F] px-4 py-3 text-sm font-semibold text-white hover:bg-[#252B68]">{ar ? "إضافة مستخدم جديد" : "Add new user"}</Link></div>
    <AgencySearchForm fields={[{ key: "name", ar: "اسم المستخدم", en: "User name" }, { key: "email", ar: "الإيميل", en: "Email" }]} onSearch={setSearch} />
    <AgencyCard><AgencyDataTable rows={users.filter((user) => user.name.toLowerCase().includes((search.name ?? "").trim().toLowerCase()) && user.email.toLowerCase().includes((search.email ?? "").trim().toLowerCase()))} columns={columns} tools filename="agency-users" /></AgencyCard>
    <AgencyDialog open={Boolean(actionUser)} title={actionUser?.name ?? ""} onClose={() => setActionUser(null)}>{actionUser && <div className="grid gap-3"><Link href={`/agency/users/new?edit=${encodeURIComponent(actionUser.id)}`} onClick={() => setActionUser(null)} className="rounded-md border border-[#E5E7ED] px-4 py-3 text-center text-sm">{ar ? "تعديل المستخدم" : "Edit user"}</Link><AgencyButton tone={actionUser.active ? "danger" : "primary"} onClick={() => { toggleUser(actionUser.id); setActionUser(null); }}>{actionUser.active ? (ar ? "تعطيل المستخدم" : "Deactivate user") : (ar ? "تفعيل المستخدم" : "Activate user")}</AgencyButton></div>}</AgencyDialog>
  </div>;
}
