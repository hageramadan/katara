"use client";
import { useState } from "react";
import TripTypeSelector, { TripType } from "./TripTypeSelector";
import RouteInputs from "./RouteInputs";
import DateInputs from "./DateInputs";
import TravelersDropdown from "./TravelersDropdown";
import FlightFilters from "./FlightFilters";
import PromoCodeControls from "./PromoCodeControls";
import { useApp } from "@/context/AppContext";
import { useRouter } from "next/navigation";

export default function FlightBookingForm() {
  const { t } = useApp();
  const router = useRouter();
  const [tripType, setTripType] = useState<TripType>("round");
  const [filters, setFilters] = useState<string[]>([
    "baggage",
    "direct",
    "refundable",
    "flexible",
  ]);

  return (
    <div className="space-y-3 sm:space-y-5">
      {/* Trip Type */}
      <TripTypeSelector value={tripType} onChange={setTripType} />

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2 sm:gap-3">
        <RouteInputs className="md:col-span-5" />
        <DateInputs tripType={tripType} className="md:col-span-4" />
        <TravelersDropdown className="md:col-span-3" />
      </div>

      {/* Filters + Search Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 pt-1 sm:pt-2">
        {/* Filters */}
        <FlightFilters value={filters} onChange={setFilters} />

        <div className="grid w-full min-w-0 grid-cols-2 items-center gap-2.5 border-t border-primary/10 pt-4 sm:flex sm:flex-wrap sm:gap-3 sm:border-0 sm:pt-0 xl:w-auto">
        <PromoCodeControls />
        {/* Search Button */}
        <button type="button" onClick={() => router.push("/flight-booking")} className="col-span-2 min-h-[44px] w-full shrink-0 bg-primary text-white px-6 py-3 sm:col-auto sm:w-auto sm:px-8 rounded-xl font-bold text-base sm:text-sm hover:opacity-90 transition flex items-center justify-center gap-2">
          {/* <FiSearch className="text-lg" /> */}
          {t.hero.searchBtn}
        </button>
        </div>
      </div>
    </div>
  );
}
