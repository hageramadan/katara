import { notFound } from "next/navigation";
import { findDestination } from "@/lib/destinations/data";
import DestinationFlights from "./DestinationFlights";
import { DestinationPassengers, DestinationPayment, DestinationConfirmation } from "./DestinationCheckout";
export default async function DestinationRoute({ params, screen }: { params: Promise<{ slug: string }>; screen: "flights" | "booking" | "payment" | "confirmation" }) {
  const { slug } = await params;
  const destination = findDestination(slug);
  if (!destination) notFound();
  if (screen === "booking") return <DestinationPassengers destination={destination} />;
  if (screen === "payment") return <DestinationPayment destination={destination} />;
  if (screen === "confirmation") return <DestinationConfirmation destination={destination} />;
  return <DestinationFlights key={destination.slug} destination={destination} />;
}
