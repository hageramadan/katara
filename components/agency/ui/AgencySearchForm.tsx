"use client";
import { useState } from "react";
import { useApp } from "@/context/AppContext";
import type { SearchField, SearchValues } from "@/lib/agency/types";
import { AgencyButton, AgencyCard } from "./AgencyPrimitives";
import AgencySearchField from "./AgencySearchField";

export default function AgencySearchForm({ fields, onSearch, extra }: { fields: SearchField[]; onSearch: (values: SearchValues) => void; extra?: React.ReactNode }) {
  const { lang } = useApp();
  const ar = lang === "ar";
  const [values, setValues] = useState<SearchValues>({});
  const statementLayout = fields.length === 7 && fields.some((field) => field.key === "dateType");
  return <AgencyCard title={ar ? "البحث" : "Search"} className="[&>h2]:text-lg">
    <form onSubmit={(event) => { event.preventDefault(); onSearch(values); }}>
      <div className={`grid gap-4 ${fields.length > 8 || fields.length === 3 ? "sm:grid-cols-2 lg:grid-cols-3" : fields.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
        {fields.map((field) => <div key={field.key} className={`min-w-0 ${statementLayout && field.key === "dateType" ? "sm:col-span-2 lg:col-span-4" : statementLayout && field.type === "date" ? "lg:col-span-2" : ""}`}>
          <AgencySearchField field={field} value={values[field.key] ?? ""} onChange={(value) => setValues((previous) => ({ ...previous, [field.key]: value }))} />
        </div>)}
      </div>
      {extra && <div className="mt-4">{extra}</div>}
      <div dir="ltr" className="mt-5 flex flex-wrap gap-4"><AgencyButton type="submit" className="min-h-12 min-w-36 flex-1 rounded-lg text-base sm:max-w-44 sm:flex-none">{ar ? "بحث" : "Search"}</AgencyButton><AgencyButton tone="light" className="min-h-12 min-w-36 flex-1 rounded-lg border-transparent text-base sm:max-w-44 sm:flex-none" onClick={() => { setValues({}); onSearch({}); }}>{ar ? "إعادة ضبط" : "Reset"}</AgencyButton></div>
    </form>
  </AgencyCard>;
}
