import { Suspense } from "react";
import BookingVoid from "@/components/agency/bookings/BookingVoid";
import { PageLoading } from "@/components/ui/LoadingSpinner";

export default function VoidPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageLoading />}>{params.then(({ id }) => <BookingVoid bookingId={id} />)}</Suspense>;
}
