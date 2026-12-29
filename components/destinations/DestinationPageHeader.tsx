"use client";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
export default function DestinationPageHeader({ title, crumbs }: { title: string; crumbs?: { label: string; href?: string }[] }) {
  const { lang } = useApp();
  return <header dir={lang === "ar" ? "rtl" : "ltr"} className="bg-linear-to-br from-[#3D4E9D] to-[#22235F] py-5 text-start text-white sm:py-9">
    <div className="container">
      <nav aria-label={lang === "ar" ? "مسار الصفحة" : "Breadcrumb"} className="flex flex-wrap justify-start gap-2 text-sm text-[#BEC6EB]">
        <Link href="/" className="hover:text-white">{lang === "ar" ? "الرئيسية" : "Home"}</Link>
        {crumbs?.map((crumb, index) => <span key={index} className="inline-flex gap-2"><span aria-hidden="true">‹</span>{crumb.href ? <Link href={crumb.href} className="hover:text-white">{crumb.label}</Link> : <span aria-current="page">{crumb.label}</span>}</span>)}
      </nav>
      <h1 className="mt-3 break-words text-start text-xl font-bold leading-relaxed sm:mt-4 sm:text-4xl">{title}</h1>
    </div>
  </header>;
}
