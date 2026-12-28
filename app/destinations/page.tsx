import type { Metadata } from "next";
import DestinationsCatalog from "@/components/destinations/DestinationsCatalog";
export const metadata: Metadata = { title: "الوجهات السياحية | Katara Go" };
export default function DestinationsPage() { return <DestinationsCatalog />; }
