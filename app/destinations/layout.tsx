import type { ReactNode } from "react";
import { DestinationBookingProvider } from "@/components/destinations/DestinationBookingContext";
export default function DestinationsLayout({ children }: { children: ReactNode }) {
  return <DestinationBookingProvider>{children}</DestinationBookingProvider>;
}
