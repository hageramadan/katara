"use client";
import { useState } from "react";
import { useApp } from "@/context/AppContext";
import type { SearchValues } from "@/lib/agency/types";
import AccountSummary from "../AccountSummary";
import AgencySearchForm from "../ui/AgencySearchForm";
import AgencyDataTable, { type AgencyColumn } from "../ui/AgencyDataTable";
import { AgencyCard } from "../ui/AgencyPrimitives";

type Transaction = { id: string; date: string; user: string; type: string; transactionId: string; bookingId: string; pnr: string };
const rows: Transaction[] = Array.from({ length: 48 }, (_, index) => ({ id: `transaction-${index}`, date: "2025-04-22", user: "B2B", type: index % 3 === 2 ? "Credit" : "JV Type", transactionId: `2504221455229075${53 + index}`, bookingId: "250424137595745008", pnr: "PWT3VM" }));
export default function AgencyWalletStatement() {
  const { lang } = useApp(); const ar = lang === "ar"; const [search, setSearch] = useState<SearchValues>({});
  const columns: AgencyColumn<Transaction>[] = [ { key: "date", label: "Transaction Date & Time", value: (row) => `${row.date} 14:55:22` }, { key: "user", label: "User Name", value: (row) => row.user }, { key: "type", label: "Transaction Type", value: (row) => row.type }, { key: "id", label: "Transaction ID", value: (row) => row.transactionId }, { key: "booking", label: "Booking ID", value: (row) => row.bookingId }, { key: "pnr", label: "PNR", value: (row) => row.pnr } ];
  return <div className="space-y-5"><h1 className="text-xl font-bold sm:text-2xl">{ar ? "بيان المحفظة" : "Wallet statement"}</h1>
    <AgencySearchForm fields={[{ key: "code", ar: "كود الحساب", en: "Account code" }, { key: "from", ar: "التاريخ من", en: "Date from", type: "date" }, { key: "to", ar: "التاريخ إلى", en: "Date to", type: "date" }]} onSearch={setSearch} />
    <AccountSummary walletStatement />
    <AgencyCard><AgencyDataTable rows={rows.filter((row) => (!search.from || row.date >= search.from) && (!search.to || row.date <= search.to) && (!search.code || "PL/JY/1194".toLowerCase().includes(search.code.toLowerCase())))} columns={columns} tools filename="wallet-statement" /></AgencyCard>
  </div>;
}
