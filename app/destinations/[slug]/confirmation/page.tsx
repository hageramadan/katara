import { Suspense } from "react";
import type { Metadata } from "next";
import { PageLoading } from "@/components/ui/LoadingSpinner";
import DestinationRoute from "@/components/destinations/DestinationRoute";
export const metadata: Metadata = { title: "تأكيد الحجز | Katara Go" };
export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <Suspense fallback={<PageLoading />}><DestinationRoute params={params} screen="confirmation" /></Suspense>;
}
