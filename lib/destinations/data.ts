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
export type DestinationFlight = { id: string; airline: string; color: string; price: number; departure: string; arrival: string; duration: string; direct: boolean };
export const destinationFlights: DestinationFlight[] = [
  { id: "qatar", airline: "Qatar Airways", color: "#8A1538", price: 120, departure: "04:10", arrival: "01:50", duration: "3h 15m", direct: true },
  { id: "saudi", airline: "Saudi Airlines", color: "#08783F", price: 132, departure: "07:30", arrival: "10:55", duration: "3h 25m", direct: true },
  { id: "kuwait", airline: "Kuwait Airways", color: "#0073BE", price: 98, departure: "10:05", arrival: "14:40", duration: "4h 35m", direct: false },
  { id: "turkish", airline: "Turkish Airlines", color: "#E11937", price: 145, departure: "14:20", arrival: "17:45", duration: "3h 25m", direct: true },
];
export const travelDate = "2027-01-13";
export const flightTaxes = 62;
export function destinationTitle(destination: Destination, ar: boolean) {
  return ar ? `الكويت إلى ${destination.ar}` : `Kuwait to ${destination.en}`;
}
