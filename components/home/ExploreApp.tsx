"use client";
import { useEffect, useState } from "react";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { getHomeSections, type HomeSection } from "@/lib/home/home-sections";
import Image from "next/image";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { IoCheckmarkCircleSharp } from "react-icons/io5";

export default function ExploreApp() {
  const { lang } = useApp();
  return <PromoBanners key={lang} lang={lang} />;
}

function PromoBanners({ lang }: { lang: "ar" | "en" }) {
  const [sections, setSections] = useState<HomeSection[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    getHomeSections(lang, controller.signal).then((items) => {
      if (!controller.signal.aborted) setSections(items);
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, [lang]);
  if (sections === null) return <section data-home-pending={!failed ? "true" : undefined} className="flex min-h-64 items-center justify-center py-6" aria-busy={!failed}>
    {failed ? <p role="status" className="text-gray-500">{lang === "ar" ? "تعذر تحميل البانر حاليًا" : "Unable to load the banner right now"}</p> : <LoadingSpinner />}
  </section>;
  return sections.map((section) => <PromoBanner key={section.id} section={section} lang={lang} />);
}

function PromoBanner({ section, lang }: { section: HomeSection; lang: "ar" | "en" }) {

  const stores = [
    {
      id: "google",
      iconSrc: "/images/stores/google-play.png",
      topAr: "احصل عليه من",
      topEn: "GET IT ON",
      bottomAr: "Google Play",
      bottomEn: "Google Play",
    },
    {
      id: "apple",
      iconSrc: "/images/stores/app-store.png",
      topAr: "تنزيل من",
      topEn: "Download on the",
      bottomAr: "App Store",
      bottomEn: "App Store",
    },
    {
      id: "huawei",
      iconSrc: "/images/stores/app-gallery.png",
      topAr: "اكتشف المزيد علي",
      topEn: "EXPLORE IT ON",
      bottomAr: "AppGallery",
      bottomEn: "AppGallery",
    },
  ];

  return (
    <section className="py-6 md:py-10 px-4">
      <div className="container mx-auto">
        <div className="relative rounded-3xl overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-0">
            {/* ==================== Image Side ==================== */}
            <div className="relative h-64 md:h-full md:min-h-126">
              <BannerImage key={section.image} image={section.image} title={section.title} />
            </div>

            {/* ==================== Content Side ==================== */}
            <div className="p-4 sm:p-6 md:p-10 order-1 md:order-2 flex flex-col gap-4 md:gap-5">
              {/* Title */}
              <h2 className="font-bold text-lg sm:text-[21px] md:text-[28px] text-[#0D0D0D] lg:text-[32px] leading-tight">
                {section.title}
              </h2>

              {section.subtitle && <p className="text-sm leading-relaxed text-[#1D1D1D] md:text-base">{section.subtitle}</p>}

              {/* Description */}
              <div className="flex flex-col gap-2.5 text-xs sm:text-sm md:text-base leading-relaxed">
                {section.items.map((item, index) => <div key={index} className="flex items-start gap-2">
                  <IoCheckmarkCircleSharp className="text-[#44B50C] text-xl md:text-2xl shrink-0 mt-0.5" />
                  <p className="text-[#1D1D1D] text-xs sm:text-sm lg:text-base">{item}</p>
                </div>)}
              </div>

              {/* Scan to Download + QR */}
              <div className="flex flex-col">
                <p className="font-bold text-sm md:text-[20px] text-[#0D0D0D] mb-2 lg:mb-4">
                  {lang === "ar" ? "امسح للتحميل" : "Scan to Download"}
                </p>

                <div className="flex gap-3 items-stretch">
                  {/* QR Code */}
                  <Image
                    src="/images/explore/qr-code.png"
                    alt="QR Code"
                    width={800}
                    height={800}
                    className="w-24 h-24 sm:w-33 sm:h-30 md:w-38.75 md:h-35 object-cover rounded-lg shrink-0"
                  />

                  {/* Store Buttons */}
                  <div className="flex flex-col gap-2 justify-between">
                    {stores.map((store) => (
                      <button
                        key={store.id}
                        className="
                        w-fit
                          group flex items-center gap-2
                          bg-black text-white hover:bg-black/80 border border-black/20
                          ps-2.5 pe-3 py-1 rounded-[10px]
                          transition
                        "
                      >
                       
                        <span className="flex flex-col text-start leading-tight">
                          <span className="text-[9px] md:text-[10px] text-white/70 uppercase">
                            {lang === "ar" ? store.topAr : store.topEn}
                          </span>
                          <span className="text-xs md:text-sm font-bold whitespace-nowrap">
                            {lang === "ar" ? store.bottomAr : store.bottomEn}
                          </span>
                        </span>
                          <Image
                          src={store.iconSrc}
                          alt={store.id}
                          width={280}
                          height={280}
                          className="shrink-0 w-6 h-6 md:w-7 md:h-7 object-contain"
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <Link
                  href="/mobile-app"
                  className="mt-5 inline-flex min-h-11 w-fit items-center justify-center rounded-xl bg-primary px-7 py-3 text-sm font-bold text-white transition hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                >
                  {lang === "ar" ? "اكتشف المزيد" : "Discover more"}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function BannerImage({ image, title }: { image: string | null; title: string }) {
  const [failed, setFailed] = useState(false);
  const remote = Boolean(image && !failed);
  return <Image
    src={remote ? image! : "/images/explore/app-preview.png"}
    alt={title}
    fill
    unoptimized={remote}
    onError={remote ? () => setFailed(true) : undefined}
    className="object-cover"
    sizes="(max-width: 768px) 100vw, 50vw"
  />;
}
