"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getFeaturedDestinations, type FeaturedDestination } from "@/lib/home/featured-destinations";
import { useApp } from "@/context/AppContext";
import { destinationFlightsHref } from "@/lib/destinations/data";

export default function TopDestinations() {
  const { lang, currency } = useApp();
  return <Destinations key={lang + "-" + currency} lang={lang} currency={currency} />;
}

function Destinations({ lang, currency }: { lang: "ar" | "en"; currency: string }) {
  const [destinations, setDestinations] = useState<FeaturedDestination[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    getFeaturedDestinations(lang, currency, controller.signal).then((items) => {
      if (!controller.signal.aborted) setDestinations(items);
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, [lang, currency]);
  if (destinations?.length === 0) return null;

  return (
    <section data-home-pending={destinations === null && !failed ? "true" : undefined} className="py-5 md:py-12 px-4 bg-white">
      <div className="container mx-auto">
        {/* ============ Title ============ */}
        <div className="mb-4 flex items-center justify-between gap-4 md:mb-7">
        <h2 className="font-bold text-lg sm:text-[22px] lg:text-[28px] text-[#0D0D0D]">
          {lang === "ar"
            ? "اكتشف أفضل الوجهات السياحية"
            : "Discover the Best Travel Destinations"}
        </h2>
        <Link href="/destinations" className="shrink-0 whitespace-nowrap text-xs font-medium text-[#269E17] hover:underline sm:text-sm">{lang === "ar" ? "عرض المزيد" : "View more"}</Link>
        </div>

        {/* ============ Cards Grid ============ */}
        <div className="grid grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
          {destinations === null && <p role="status" className="col-span-full text-gray-500">
            {failed
              ? (lang === "ar" ? "تعذر تحميل الوجهات حاليًا" : "Unable to load destinations right now")
              : (lang === "ar" ? "جاري تحميل الوجهات..." : "Loading destinations...")}
          </p>}
          {destinations?.map((dest) => (
            <Link
              key={dest.id}
              href={destinationFlightsHref(dest.destination_code)}
              aria-label={dest.title}
              className="
                group relative block rounded-2xl overflow-hidden cursor-pointer
                aspect-[6/5]
                transition-transform duration-300 hover:scale-[1.02]
                focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary
              "
            >
              {/* ============ Background Image ============ */}
              <DestinationImage key={dest.image} image={dest.image} title={dest.title} />

              {/* ============ Gradient Overlay ============ */}
              <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-transparent" />

              {/* ============ Content ============ */}
              <div className="absolute inset-0 flex flex-col justify-end p-3 md:p-6">
                {/* Price Badge */}
                {dest.starting_price && <div className="flex justify-start mb-1.5 lg:mb-3">
                  <span className="bg-white text-[#4A4A4A] text-xs sm:text-sm md:text-base font-medium px-3 sm:px-4 py-1.5 rounded-full shadow-md">
                    {lang === "ar" ? "إبتداء من" : "Starting from"}{" "}
                    <span >
                      <bdi>{dest.starting_price.formatted}</bdi>
                    </span>
                  </span>
                </div>}

                {/* Destination Name */}
                <h3 className="text-white text-base sm:text-sm lg:text-lg mt-2 font-bold text-start">
                  {dest.title}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function DestinationImage({ image, title }: { image: string | null; title: string }) {
  const [failed, setFailed] = useState(false);
  const remote = Boolean(image && !failed);
  return <Image
    src={remote ? image! : "/images/destinations/istanbul.png"}
    alt={title}
    fill
    unoptimized={remote}
    onError={remote ? () => setFailed(true) : undefined}
    className="object-cover transition-transform duration-500 group-hover:scale-110"
    sizes="(max-width: 1024px) 50vw, 33vw"
  />;
}
