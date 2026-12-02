import { Suspense } from "react";
import type { Metadata } from "next";
import { AgencyProvider } from "@/components/agency/AgencyProvider";
import AgencyNavigation from "@/components/agency/AgencyNavigation";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export const metadata: Metadata = { title: "لوحة الوكيل | Katara Go", robots: { index: false, follow: false } };
export default function AgencyLayout({ children }: { children: React.ReactNode }) {
  return <AgencyProvider><main className="min-h-[70svh] bg-[#FCFCFD] py-7 sm:py-10"><div className="container mx-auto">
    <Suspense fallback={<div className="mb-7 flex min-h-16 items-center justify-center"><LoadingSpinner /></div>}><AgencyNavigation /></Suspense>
    {children}
  </div></main></AgencyProvider>;
}
