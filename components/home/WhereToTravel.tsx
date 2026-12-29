"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { getCachedTravelOffers, loadTravelOffers, type TravelOffersData } from "@/lib/home/travel-offers";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { FiCheck } from "react-icons/fi";
import Dropdown from "@/components/ui/Dropdown";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { destinationFlightsHref } from "@/lib/destinations/data";
import * as Flags from "country-flag-icons/react/3x2";

// ============ FlagIcon Component ============
const FlagIcon = ({
  code,
  className = "w-6 h-4",
}: {
  code: string;
  className?: string;
}) => {
  const Flag = (
    Flags as Record<string, React.ComponentType<{ className?: string }>>
  )[code];
  return Flag ? <Flag className={className} /> : null;
};

export default function WhereToTravel() {
  const { lang, currency, country } = useApp();
  const [offerCountry, setOfferCountry] = useState<string | null>(null);
  const [originCityId, setOriginCityId] = useState<number | undefined>(undefined);
  const [previousData, setPreviousData] = useState<TravelOffersData | null>(null);
  const selectedCountry = offerCountry ?? country.code;
  return <TravelOffers key={lang + currency + selectedCountry + originCityId} countryCode={selectedCountry} originCityId={originCityId} previousData={previousData} onLoaded={setPreviousData}
    onCountryChange={(code) => { setOfferCountry(code); setOriginCityId(undefined); }} onOriginChange={setOriginCityId} />;
}

function TravelOffers({ countryCode, originCityId, onCountryChange, onOriginChange, previousData, onLoaded }: {
  previousData: TravelOffersData | null; onLoaded: (data: TravelOffersData) => void;
  countryCode: string; originCityId?: number; onCountryChange: (code: string) => void; onOriginChange: (id: number) => void;
}) {
  const { lang, currency } = useApp();
  const [data, setData] = useState<TravelOffersData | null>(() => getCachedTravelOffers(lang, currency, countryCode, originCityId));
  const availableCountries = data?.countries ?? previousData?.countries ?? [];
  const selectedCountryCode = data?.selected_country ?? countryCode;
  const offers = data?.offers ?? null;
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    loadTravelOffers(lang, currency, countryCode, originCityId).then((items) => {
      if (!controller.signal.aborted) { setData(items); onLoaded(items); }
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, [lang, currency, countryCode, originCityId, onLoaded]);
  const deals = (offers ?? []).map((offer) => ({
    id: offer.id, image: offer.image, city: offer.destination_name,
    discoverHref: destinationFlightsHref(offer.destination_code),
    date: [offer.start_date, offer.end_date].filter(Boolean).join(" – "),
    price: offer.starting_price ? (lang === "ar" ? "ابتداء من " : "Starting from ") + offer.starting_price.formatted : "",
    meta: [offer.trip_type_label, offer.cabin_class_label].filter(Boolean).join(" / "),
  }));
  const dealsGroups = [];
  for (let index = 0; index < deals.length; index += 3) {
    dealsGroups.push({ id: deals[index].id, big: deals[index], smalls: deals.slice(index + 1, index + 3) });
  }

  return (
    <section id="where-to-travel" data-home-pending={offers === null && !failed ? "true" : undefined} className="w-full overflow-x-clip bg-white px-3 py-7 sm:px-4 md:py-16">
      <div className="container mx-auto w-full min-w-0">
        {/* ============ Title ============ */}
        <h2 className="font-bold text-lg sm:text-[21px] md:text-[28px] lg:text-[32px] text-[#0D0D0D] mb-3 md:mb-8">
          {lang === "ar" ? "إلى أين ستسافر؟" : "Where Will You Travel?"}
        </h2>

        {/* ============ Tabs + Country Dropdown ============ */}
        <div className="mb-0 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex min-w-0 flex-1 gap-4 overflow-x-auto">
            {data?.origin_cities.map((city) => <button key={city.id} type="button"
              onClick={() => onOriginChange(city.id)}
              aria-pressed={city.id === data.selected_origin_city_id}
              className={"shrink-0 pb-3 text-sm " + (city.id === data.selected_origin_city_id ? "border-b-2 border-primary font-bold text-primary" : "text-gray-600")}>
              {city.name}
            </button>)}
          </div>
          {/* Country Dropdown */}
          <Dropdown
            width="w-[132px] sm:w-56"
            className="w-max max-w-full shrink-0"
            triggerClassName="w-full whitespace-nowrap [&>svg]:shrink-0 justify-center bg-white/80 px-2 py-2 rounded-full border border-primary/20 shadow-sm hover:shadow-md transition text-[11px] sm:px-3 sm:text-xs md:text-sm"
            trigger={
              <>
                <span className="whitespace-nowrap">{availableCountries.find((item) => item.code === selectedCountryCode)?.name ?? selectedCountryCode}</span>
                <FlagIcon
                  code={selectedCountryCode}
                  className="w-5 h-3.5 md:w-6 md:h-4 rounded-sm shadow-sm"
                />
              </>
            }
          >
            {(close) => (
              <div className="max-h-72 overflow-y-auto py-1">
                {availableCountries.map((c) => {
                  const active = c.code === selectedCountryCode;
                  return (
                    <button
                      key={c.code}
                      onPointerEnter={() => { void loadTravelOffers(lang, currency, c.code).catch(() => {}); }}
                      onFocus={() => { void loadTravelOffers(lang, currency, c.code).catch(() => {}); }}
                      onClick={() => {
                        onCountryChange(c.code);
                        close();
                      }}
                      className={`
                        w-full flex items-center justify-between gap-3 px-4 py-2.5 text-sm transition
                        ${
                          active
                            ? "bg-secondary-soft text-primary font-semibold"
                            : "text-gray-700 hover:bg-gray-50"
                        }
                      `}
                    >
                      <span className="flex items-center gap-3">
                        <FlagIcon
                          code={c.code}
                          className="w-6 h-4 rounded-sm shadow-sm"
                        />
                        <span>{c.name}</span>
                      </span>
                      {active && <FiCheck className="text-primary" />}
                    </button>
                  );
                })}
              </div>
            )}
          </Dropdown>
        </div>

        {/* ============ Divider ============ */}
        <div className="mt-0 mb-4 h-px bg-gray-200 sm:mb-5 md:mb-8" />

        {/* ============ 3 Rows of Cards ============ */}
        <div className="flex flex-col gap-4 md:gap-5">
          {offers === null && (failed
            ? <p role="status" className="text-gray-500">{lang === "ar" ? "تعذر تحميل عروض السفر حاليًا" : "Unable to load travel offers right now"}</p>
            : <div aria-busy="true" className="flex min-h-48 items-center justify-center"><LoadingSpinner /></div>)}
          {offers?.length === 0 && <p role="status" className="text-gray-500">{lang === "ar" ? "لا توجد عروض سفر لهذه الدولة حاليًا" : "No travel offers for this country right now"}</p>}
          {dealsGroups.map((group) => (
            <div
              key={group.id}
              className="grid min-w-0 grid-cols-2 gap-2.5 sm:gap-4 md:gap-5 lg:grid-cols-2"
            >
              {/* ============ Big Card ============ */}
              <div className="group relative col-span-2 h-48 overflow-hidden rounded-2xl sm:h-64 md:h-80 lg:col-span-1 lg:h-107">
                <OfferImage image={group.big.image} title={group.big.city} />
                <div className="absolute inset-0 bg-linear-to-t from-black/30 via-black/20 to-transparent" />

                <div className="absolute inset-0 flex flex-col justify-end p-3 text-white sm:p-4 md:p-7">
                  <div className="flex items-end justify-between gap-2 sm:gap-3 md:gap-4">
                    <div className="flex min-w-0 flex-col gap-1 md:gap-2">
                      <h3 className="text-base sm:text-lg md:text-2xl lg:text-[32px] font-extrabold">
                        {group.big.city}
                      </h3>
                      <p className="text-[10px] leading-snug sm:text-xs md:text-base lg:text-lg font-bold">
                        {group.big.date}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1 text-end md:gap-2">
                      <p className="rounded-full bg-white px-2 py-1 text-[9px] font-semibold leading-tight text-[#4A4A4A] shadow-md sm:px-3 sm:text-xs md:px-4 md:py-1.5 md:text-base lg:text-lg">
                        {group.big.price}
                      </p>
                      <p className="text-[10px] font-bold leading-tight text-white sm:text-xs md:text-base lg:text-lg">
                        {group.big.meta}
                      </p>
                    </div>
                  </div>
                  <DealActions lang={lang} discoverHref={group.big.discoverHref} />
                </div>
              </div>

              {/* ============ 2 Small Cards ============ */}
              <div className="col-span-2 grid grid-cols-2 gap-2.5 sm:gap-4 md:gap-5 lg:col-span-1">
                {group.smalls.map((deal) => (
                  <div
                    key={deal.id}
                    className="group relative h-48 overflow-hidden rounded-2xl sm:h-64 md:h-80 lg:h-107"
                  >
                    <OfferImage image={deal.image} title={deal.city} />
                    <div className="absolute inset-0 bg-linear-to-t from-black/30 via-black/20 to-transparent" />

                    <div className="absolute inset-0 flex flex-col justify-end p-2.5 text-white sm:p-3 md:p-5">
                      <div className="flex flex-col gap-1 sm:gap-1.5 md:gap-2.5">
                        <h3 className="text-base sm:text-lg md:text-2xl lg:text-[32px] font-extrabold">
                          {deal.city}
                        </h3>
                        <p className="text-[9px] leading-snug text-white sm:text-[10px] md:text-base lg:text-lg font-bold">
                          {deal.date}
                        </p>
                        <p className="w-fit rounded-full bg-white px-2 py-1 text-[9px] font-semibold leading-tight text-[#4A4A4A] shadow-md sm:text-[10px] md:px-4 md:py-1.5 md:text-base lg:text-lg">
                          {deal.price}
                        </p>
                        <p className="text-[9px] font-bold leading-tight text-white sm:text-[10px] md:text-base lg:text-lg">
                          {deal.meta}
                        </p>
                      </div>
                      <DealActions lang={lang} discoverHref={deal.discoverHref} compact />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* ============ Discover Button ============ */}
     
      </div>
    </section>
  );
}

function DealActions({ lang, discoverHref, compact = false }: { lang: string; discoverHref: string; compact?: boolean }) {
  const ar = lang === "ar";
  return (
    <div className="travel-deal-actions">
      <div className="min-h-0 overflow-hidden">
        <div className={`grid grid-cols-2 items-center gap-2 pt-4 md:gap-4 md:pt-6 ${compact ? "md:grid-cols-1" : ""}`}>
          <Link href="/flight-booking" className="flex min-h-9 items-center justify-center rounded-full bg-[#0D154B] px-2 py-2 text-center text-[10px] font-bold text-white transition-colors hover:bg-[#1B2568] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-xs md:min-h-14 md:px-4 md:text-base">
            {ar ? "إحجز الآن" : "Book now"}
          </Link>
          <Link href={discoverHref} className="flex min-h-9 items-center justify-center rounded-full px-2 py-2 text-center text-xs font-bold text-white underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-sm md:min-h-12 md:text-lg">
            {ar ? "اكتشف" : "Discover"}
          </Link>
        </div>
      </div>
    </div>
  );
}

function OfferImage({ image, title }: { image: string | null; title: string }) {
  const [failed, setFailed] = useState(false);
  const remote = Boolean(image && !failed);
  return <Image
    src={remote ? image! : "/images/travel/dubai-big-1.jpg"}
    alt={title}
    fill
    unoptimized={remote}
    onError={remote ? () => setFailed(true) : undefined}
    className="object-cover transition-transform duration-500 group-hover:scale-105"
    sizes="(max-width: 1024px) 100vw, 50vw"
  />;
}
