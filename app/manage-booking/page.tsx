import type { Metadata } from "next";
import { Suspense } from "react";
import ItineraryPage from "@/components/manage-booking/ItineraryPage";
import { PageLoading } from "@/components/ui/LoadingSpinner";

export const metadata: Metadata = {
  title: "إدارة الحجز | كتارا جو",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Suspense fallback={<PageLoading />}><ItineraryPage /></Suspense>;
}
