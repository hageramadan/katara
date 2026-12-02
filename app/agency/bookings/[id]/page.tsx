import { Suspense } from "react";
import AgencyBookingDetails from "@/components/agency/bookings/AgencyBookingDetails";
import { PageLoading } from "@/components/ui/LoadingSpinner";

export default function AgencyBookingPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageLoading />}>{params.then(({ id }) => <AgencyBookingDetails bookingId={id} />)}</Suspense>;
}
