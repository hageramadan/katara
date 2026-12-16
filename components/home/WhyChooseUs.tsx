"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { getPlatformFeatures, type PlatformFeature } from "@/lib/home/platform-features";
import offersImage from "@/public/images/why-us/offers.png";
import flightsImage from "@/public/images/why-us/flights.png";
import expertsImage from "@/public/images/why-us/experts.png";
import valueImage from "@/public/images/why-us/value.png";

const cards = [
  {
    key: "offers",
    image: offersImage,
    width: 185,
    ar: "أفضل عروض السفر في الكويت",
    en: "Best Travel Offers in Kuwait",
  },
  {
    key: "flights",
    image: flightsImage,
    width: 101,
    ar: "آلاف من عروض الرحلات والفنادق",
    en: "Thousands of Flight & Hotel Offers",
  },
  {
    key: "experts",
    image: expertsImage,
    width: 121,
    ar: "إرشادات الخبراء",
    en: "Expert Guidance",
  },
  {
    key: "value",
    image: valueImage,
    width: 102,
    ar: "أفضل القيم والخدمات المميزة",
    en: "Best Value & Premium Services",
  },
];

export default function WhyChooseUs() {
  const { lang } = useApp();
  return <PlatformFeatures key={lang} lang={lang} />;
}

function PlatformFeatures({ lang }: { lang: "ar" | "en" }) {
  const [settled, setSettled] = useState(false);
  const [features, setFeatures] = useState<PlatformFeature[] | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    getPlatformFeatures(lang, controller.signal).then((items) => {
      if (!controller.signal.aborted) setFeatures(items);
    }).catch(() => { /* Keep the existing localized cards if loading fails. */ }).finally(() => { if (!controller.signal.aborted) setSettled(true); });
    return () => controller.abort();
  }, [lang]);
  const displayedCards = features === null ? cards.map((card) => ({
    ...card, title: card[lang], description: "", icon: null as string | null,
  })) : features.map((feature, index) => ({
    key: feature.id, title: feature.title, description: feature.description,
    image: cards[index % cards.length].image,
    width: cards[index % cards.length].width,
    icon: feature.icon,
  }));
  if (!displayedCards.length) return null;

  return (
    <section data-home-pending={!settled ? "true" : undefined} className="py-5 lg:py-10 px-4">
      <div className="container mx-auto">
        {/* ============ Title ============ */}
        <h2 className="text-center font-bold text-lg sm:text-[22px] md:text-[32px] lg:text-[40px] text-[#333333] mb-3 lg:mb-12">
          {lang === "ar"
            ? "لماذا تستخدم منصة كتارا جو"
            : "Why Use Katara go Platform"}
        </h2>

        {/* ============ Cards Grid ============ */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {displayedCards.map((card) => (
            <div
              key={card.key}
              className="
                bg-white rounded-2xl border border-white shadow-sm
                p-3 lg:p-6 flex flex-col items-center justify-between gap-4
                w-full
                transition-all duration-300
                hover:shadow-lg hover:-translate-y-1
              "
            >
              {/* Image */}
              <div className="flex-1 flex items-center justify-center">
                <FeatureIcon key={card.icon ?? "default"} icon={card.icon} fallback={card.image} width={card.width} />
              </div>

              {/* Title */}
              <h3 className="text-center font-bold text-[14px] sm:text-[15px] md:text-[20px] text-[#0D154B] leading-tight">
                {card.title}
              </h3>
              {card.description && <p className="text-center text-sm leading-6 text-[#617D8B]">{card.description}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureIcon({ icon, fallback, width }: { icon: string | null; fallback: typeof offersImage; width: number }) {
  const [failed, setFailed] = useState(false);
  const remote = Boolean(icon && !failed);
  return <Image
    src={remote ? icon! : fallback}
    alt=""
    width={remote ? width : undefined}
    height={remote ? 128 : undefined}
    unoptimized={remote}
    onError={remote ? () => setFailed(true) : undefined}
    style={{ width, height: "auto", maxWidth: "100%" }}
    sizes={`${width}px`}
    className="max-h-40 object-contain"
  />;
}
