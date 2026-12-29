export type Destination = {
  slug: string; code: string; ar: string; en: string; image: string;
  kind: "oneway" | "round"; direct: boolean;
};
export const destinations: Destination[] = [
  { slug: "london", code: "LHR", ar: "لندن", en: "London", image: "/images/promo/plane.jpg", kind: "oneway", direct: true },
  { slug: "dubai", code: "DXB", ar: "دبي", en: "Dubai", image: "/images/travel/istanbul-big.jpg", kind: "oneway", direct: true },
  { slug: "istanbul", code: "IST", ar: "إسطنبول", en: "Istanbul", image: "/images/destinations/istanbul.png", kind: "round", direct: false },
  { slug: "doha", code: "DOH", ar: "الدوحة", en: "Doha", image: "/images/travel/dubai-big-1.jpg", kind: "oneway", direct: true },
  { slug: "paris", code: "CDG", ar: "باريس", en: "Paris", image: "/images/destinations/paris.png", kind: "round", direct: true },
  { slug: "cairo", code: "CAI", ar: "القاهرة", en: "Cairo", image: "/images/destinations/cairo.png", kind: "oneway", direct: false },
];
export function findDestination(slug: string): Destination | undefined {
  const known = destinations.find(item => item.slug === slug || item.code.toLowerCase() === slug);
  if (known) return known;
  const featured = [
    { slug: "chennai", code: "MAA", ar: "تشيناي", en: "Chennai" },
    { slug: "trivandrum", code: "TRV", ar: "تريفاندروم", en: "Trivandrum" },
    { slug: "baku", code: "GYD", ar: "باكو", en: "Baku" },
    { slug: "kochi", code: "COK", ar: "كوتشي", en: "Kochi" },
    { slug: "new-delhi", code: "DEL", ar: "نيودلهي", en: "New Delhi" },
  ].find(item => item.slug === slug || item.code.toLowerCase() === slug);
  if (featured) return { ...featured, image: "", kind: "oneway", direct: true };
  if (!/^[a-z]{3}$/.test(slug)) return undefined;
  const code = slug.toUpperCase();
  return { slug, code, ar: code, en: code, image: "/images/destinations/istanbul.png", kind: "oneway", direct: false };
}
export type DestinationFlight = { id: string; airline: string; color: string; price: number; departure: string; arrival: string; duration: string; direct: boolean };
export function destinationFlightsHref(code: string): string {
  const normalized = code.trim().toUpperCase();
  const aliases: Record<string, string> = { LON: "LHR", SAW: "IST", BAK: "GYD" };
  const destination = /^[A-Z]{3}$/.test(normalized) ? findDestination((aliases[normalized] ?? normalized).toLowerCase()) : undefined;
  return destination ? `/destinations/${destination.slug}` : "/destinations";
}
export const destinationFlights: DestinationFlight[] = [
  { id: "qatar", airline: "Qatar Airways", color: "#8A1538", price: 120, departure: "04:10", arrival: "01:50", duration: "3h 15m", direct: true },
  { id: "saudi", airline: "Saudi Airlines", color: "#08783F", price: 132, departure: "07:30", arrival: "10:55", duration: "3h 25m", direct: true },
  { id: "kuwait", airline: "Kuwait Airways", color: "#0073BE", price: 98, departure: "10:05", arrival: "14:40", duration: "4h 35m", direct: false },
  { id: "turkish", airline: "Turkish Airlines", color: "#E11937", price: 145, departure: "14:20", arrival: "17:45", duration: "3h 25m", direct: true },
];
export const travelDate = "2027-01-13";
export const dubaiFlights: DestinationFlight[] = [
  { id: "emirates", airline: "Emirates", color: "#E60028", price: 92, departure: "06:10", arrival: "08:25", duration: "2h 15m", direct: true },
  { id: "flydubai", airline: "flydubai", color: "#FF5A24", price: 96, departure: "09:40", arrival: "11:50", duration: "2h 10m", direct: true },
  { id: "air-arabia", airline: "Air Arabia", color: "#E60028", price: 99, departure: "13:05", arrival: "15:20", duration: "2h 15m", direct: true },
  { id: "kuwait", airline: "Kuwait Airways", color: "#0073BE", price: 118, departure: "18:30", arrival: "20:45", duration: "2h 15m", direct: true },
];
export function getDestinationFlights(slug: string): DestinationFlight[] {
  return slug === "dubai" ? dubaiFlights : destinationFlights;
}
export function getDestinationTravelDate(slug: string): string {
  return slug === "dubai" ? "2026-10-14" : travelDate;
}
export const flightTaxes = 62;
export function destinationTitle(destination: Destination, ar: boolean) {
  return ar ? `الكويت إلى ${destination.ar}` : `Kuwait to ${destination.en}`;
}
