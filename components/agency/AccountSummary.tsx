"use client";
import { useApp } from "@/context/AppContext";
import { account } from "@/lib/agency/data";
import { AgencyCard } from "./ui/AgencyPrimitives";

export default function AccountSummary({ walletStatement = false }: { walletStatement?: boolean }) {
  const { lang } = useApp();
  const entries = [ ["Agency Name", account.agency], ["Account Code", account.code], ["Agency Code", account.agencyCode], ...(!walletStatement ? [["Company", account.company], ["Entity", account.entity]] : []), ["Wallet Balance", account.wallet], ...(!walletStatement ? [["Credit Balance", account.credit]] : []), ["Outstanding Dues", account.outstanding] ];
  return <AgencyCard title={lang === "ar" ? "تفاصيل الحساب" : "Account details"} className={walletStatement ? "[&>h2]:text-lg" : ""}>
    <div className="overflow-x-auto rounded-lg border border-[#E9EAEE]" tabIndex={0} role="region" aria-label={lang === "ar" ? "ملخص الحساب" : "Account summary"}>
      <table dir="ltr" className={`w-full border-collapse whitespace-nowrap text-start text-sm ${walletStatement ? "min-w-[900px] table-fixed" : "min-w-[1100px]"}`}>
        <thead className="bg-[#FCFCFD]">
          <tr>{entries.map(([label]) => <th key={label} scope="col" className="border-r border-[#E9EAEE] px-4 py-5 text-start font-semibold text-[#515151] last:border-r-0">{label}</th>)}</tr>
        </thead>
        <tbody>
          <tr>{entries.map(([label, value]) => <td key={label} className="border-r border-t border-[#E9EAEE] px-3 py-5 font-semibold text-[#161616] last:border-r-0">
            <span title={value} className={`block ${label === "Company" || label === "Entity" ? "max-w-40 truncate" : ""}`}>{value}</span>
          </td>)}</tr>
        </tbody>
      </table>
    </div>
    {walletStatement && <div className="mt-4 overflow-x-auto rounded-lg border border-[#E9EAEE]" tabIndex={0} role="region" aria-label={lang === "ar" ? "ملخص حركات المحفظة" : "Wallet transaction summary"}>
      <table dir="ltr" className="w-full min-w-[1000px] table-fixed border-collapse text-start text-sm">
        <thead className="bg-[#FCFCFD]"><tr>{["Transaction Date Range", "Total Transactions", "Opening Balance", "Total Debit", "Total Credit", "Closing Balance"].map((label) => <th key={label} scope="col" className="border-r border-[#E9EAEE] px-4 py-5 text-start font-semibold text-[#515151] last:border-r-0">{label}</th>)}</tr></thead>
        <tbody><tr>{["22 Apr 2025 to 22 Apr 2025", "3", "KWD 110.000", "KWD 110.000", "KWD 110.000", "KWD 0.000"].map((value, index) => <td key={index} className="border-r border-t border-[#E9EAEE] px-4 py-3 font-semibold leading-5 text-[#161616] last:border-r-0"><span className={index === 0 ? "block max-w-40" : "whitespace-nowrap"}>{value}</span></td>)}</tr></tbody>
      </table>
    </div>}
  </AgencyCard>;
}
