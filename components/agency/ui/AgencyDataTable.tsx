"use client";
import { useState, type ReactNode } from "react";
import { FiChevronLeft, FiChevronRight, FiSearch } from "react-icons/fi";
import { useApp } from "@/context/AppContext";
import { makeCsv } from "@/lib/agency/search";

export type AgencyColumn<T> = { key: string; label: string; value: (row: T) => string; render?: (row: T) => ReactNode };
type Props<T extends { id: string }> = { rows: T[]; columns: AgencyColumn<T>[]; title?: string; tools?: boolean; onRowClick?: (row: T) => void; filename?: string };

export default function AgencyDataTable<T extends { id: string }>({ rows, columns, title, tools = false, onRowClick, filename = "agency-report" }: Props<T>) {
  const { lang } = useApp();
  const ar = lang === "ar";
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const filtered = rows.filter((row) => columns.some((column) => column.value(row).toLowerCase().includes(search.trim().toLowerCase())));
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const activePage = Math.min(page, pageCount);
  const visible = tools ? filtered.slice((activePage - 1) * pageSize, activePage * pageSize) : rows;
  const pageItems: (number | string)[] = pageCount <= 7
    ? Array.from({ length: pageCount }, (_, index) => index + 1)
    : activePage <= 4
      ? [1, 2, 3, 4, 5, 6, "end-gap", pageCount]
      : activePage >= pageCount - 3
        ? [1, "start-gap", ...Array.from({ length: 6 }, (_, index) => pageCount - 5 + index)]
        : [1, "start-gap", activePage - 1, activePage, activePage + 1, "end-gap", pageCount];
  function download() {
    const csv = makeCsv(columns.map((column) => column.label), filtered.map((row) => columns.map((column) => column.value(row))));
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a"); link.href = url; link.download = `${filename}.csv`; link.click(); URL.revokeObjectURL(url);
  }
  return <div className="min-w-0">
    {tools && <div className="mb-7 flex flex-wrap items-center justify-between gap-5 sm:mb-10">
      <h2 className="text-lg font-bold text-[#161616]">{title ?? (ar ? "نتائج البحث" : "Search results")}</h2>
      <div className="grid w-full min-w-0 grid-cols-3 items-center gap-3 sm:flex sm:w-auto sm:flex-wrap sm:gap-5" dir="ltr">
        {['CSV', 'Excel', 'PDF'].map((format) => <button key={format} type="button" onClick={format === "PDF" ? () => window.print() : download} className="min-h-11 min-w-0 sm:min-h-12 rounded-lg bg-[#FCFCFD] px-5 text-sm font-bold text-[#11154F] transition hover:bg-[#D7F6F8] sm:min-w-24 sm:flex-none sm:text-base">{format}</button>)}
        <select aria-label={ar ? "عدد النتائج" : "Rows per page"} value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }} className="min-h-12 w-full sm:w-18 rounded-lg border border-[#A4ADBF] bg-white px-3 text-base font-semibold text-[#526071] outline-none focus:border-[#11154F] focus:ring-2 focus:ring-[#11154F]/10">{[6, 10, 25].map((size) => <option key={size}>{size}</option>)}</select>
        <label className="col-span-2 flex min-h-12 min-w-0 sm:flex-1 items-center gap-2 rounded-lg border border-[#A4ADBF] px-3 focus-within:border-[#11154F] focus-within:ring-2 focus-within:ring-[#11154F]/10 sm:w-64 sm:flex-none" dir={ar ? "rtl" : "ltr"}><FiSearch aria-hidden="true" className="size-5 shrink-0 text-[#526071]" /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} aria-label={ar ? "بحث في النتائج" : "Search results"} placeholder={ar ? "البحث" : "Search"} className="w-full min-w-0 bg-transparent text-base text-[#526071] outline-none placeholder:text-[#526071]" /></label>
      </div>
    </div>}
    <p className="mb-2 text-xs text-[#8C9099] sm:hidden">{ar ? "اسحب الجدول أفقيًا لعرض باقي البيانات" : "Swipe the table horizontally to see more"}</p>
    <div role="region" aria-label={title ?? (ar ? "جدول النتائج" : "Results table")} tabIndex={0} className="min-w-0 max-w-full overscroll-x-contain overflow-x-auto rounded-lg border border-[#F0F1F4] focus-visible:outline-2 focus-visible:outline-[#11154F]">
      <table dir="ltr" className={`w-full border-collapse whitespace-nowrap text-start text-[#161616] ${tools ? "min-w-[1100px] text-sm sm:text-base" : "text-sm"}`}>
        <thead className="bg-[#D3F7F9] text-[#243563]"><tr>{columns.map((column) => <th key={column.key} scope="col" className={`px-4 text-start font-semibold ${tools ? "py-5 text-sm sm:text-base" : "py-4 text-xs"}`}>{column.label}</th>)}</tr></thead>
        <tbody>{visible.map((row) => <tr key={row.id} onClick={onRowClick ? () => onRowClick(row) : undefined} onKeyDown={onRowClick ? (event) => { if (event.key === "Enter" && event.target === event.currentTarget) onRowClick(row); } : undefined} tabIndex={onRowClick ? 0 : undefined} aria-label={onRowClick ? `${ar ? "تفاصيل الحجز" : "Booking details"} ${columns[0].value(row)}` : undefined} className={`border-t border-[#ECEEF2] ${onRowClick ? "cursor-pointer transition hover:bg-[#F0FBFC] focus:bg-[#F0FBFC] focus:outline-none" : ""}`}>
          {columns.map((column) => <td key={column.key} className={`px-4 ${tools ? "border-r border-[#F0F1F4] py-5 last:border-r-0" : "py-4"}`}>{column.render ? column.render(row) : column.value(row)}</td>)}
        </tr>)}</tbody>
      </table>
      {!visible.length && <p role="status" className="p-10 text-center text-sm text-[#8D929D]">{ar ? "لا توجد نتائج مطابقة للبحث" : "No matching results"}</p>}
    </div>
    {tools && <div className="mt-7 flex items-center justify-between gap-2 sm:mt-10" dir="ltr">
      <button type="button" aria-label={ar ? "الصفحة السابقة" : "Previous page"} disabled={activePage === 1} onClick={() => setPage(activePage - 1)} className="grid size-9 shrink-0 place-items-center rounded-full bg-[#FCFCFD] text-[#888] disabled:opacity-40 sm:size-10"><FiChevronLeft /></button>
      <span className="text-sm text-[#526071] sm:hidden" aria-live="polite">{ar ? `صفحة ${activePage} من ${pageCount}` : `Page ${activePage} of ${pageCount}`}</span>
      <div className="hidden flex-wrap justify-center gap-3 sm:flex">{pageItems.map((item) => typeof item === "string" ? <span key={item} aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-[#FCFCFD] text-[#888] sm:size-10">…</span> : <button key={item} type="button" aria-label={`${ar ? "صفحة" : "Page"} ${item}`} aria-current={item === activePage ? "page" : undefined} onClick={() => setPage(item)} className={`grid size-9 place-items-center rounded-full text-sm sm:size-10 sm:text-base ${item === activePage ? "bg-[#11154F] font-bold text-white" : "bg-[#FCFCFD] text-[#888] hover:bg-[#E4F6F8]"}`}>{item}</button>)}</div>
      <button type="button" aria-label={ar ? "الصفحة التالية" : "Next page"} disabled={activePage === pageCount} onClick={() => setPage(activePage + 1)} className="grid size-9 shrink-0 place-items-center rounded-full bg-[#FCFCFD] text-[#444] disabled:opacity-40 sm:size-10"><FiChevronRight /></button>
    </div>}
  </div>;
}
