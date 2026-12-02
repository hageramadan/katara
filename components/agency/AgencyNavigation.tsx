"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiUser, FiFileText, FiCalendar, FiUsers, FiCreditCard, FiRepeat, FiList } from "react-icons/fi";
import { useApp } from "@/context/AppContext";

const navigation = [
  { href: "/agency", ar: "معلومات الشريك", en: "Partner information", icon: FiUser },
  { href: "/agency/statement", ar: "بيان العميل", en: "Client statement", icon: FiFileText },
  { href: "/agency/bookings", ar: "حجوزات الطيران", en: "Flight bookings", icon: FiCalendar },
  { href: "/agency/users", ar: "إدارة المستخدمين", en: "User management", icon: FiUsers },
  { href: "/agency/wallet", ar: "المحفظة", en: "Wallet", icon: FiCreditCard },
  { href: "/agency/transfers", ar: "تحويلات الطيران", en: "Flight transactions", icon: FiRepeat },
  { href: "/agency/wallet-statement", ar: "بيان المحفظة", en: "Wallet statement", icon: FiList },
];
export default function AgencyNavigation() {
  const pathname = usePathname();
  const { lang } = useApp();
  if (pathname.startsWith("/agency/bookings/") || pathname === "/agency/users/new") return null;
  return <nav aria-label={lang === "ar" ? "لوحة الوكيل" : "Agency dashboard"} className="mb-5 grid min-w-0 grid-cols-2 gap-2 rounded-xl bg-white p-2 sm:mb-7 sm:flex sm:overflow-x-auto lg:gap-1">
    {navigation.map(({ href, ar, en, icon: Icon }) => {
      const active = pathname === href || (href !== "/agency" && pathname.startsWith(`${href}/`));
      return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-lg px-2 py-3 text-center text-sm font-bold transition last:col-span-2 sm:shrink-0 sm:whitespace-nowrap sm:px-4 lg:flex-1 lg:px-2 ${active ? "bg-[#11154F] text-white" : "bg-[#FCFCFD] text-[#30333B] hover:bg-[#E6F8FA]"}`}>
        {active && <Icon aria-hidden="true" className="size-4 shrink-0" />}<span>{lang === "ar" ? ar : en}</span>
      </Link>;
    })}
  </nav>;
}
