"use client";
import { useEffect, useRef, useState, type TouchEvent } from "react";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { getHomeSlides, type HomeSlide } from "@/lib/home/sliders";
import HeroContent from "./HeroContent";
import MainTabs, { TabKey } from "./MainTabs";
import SubTabs, { SubTabKey } from "./SubTabs";
import FlightBookingForm from "./forms/FlightBookingForm";
import ManageBookingForm from "./forms/ManageBookingForm";
import FlightStatusForm from "./forms/FlightStatusForm";

export default function Hero() {
  const { lang } = useApp();
  const { user, isLoading } = useAuth();
  return <HeroView key={`${lang}:${isLoading ? "loading" : user?.id ?? "guest"}`} language={lang} ready={!isLoading} />;
}

function HeroView({ language, ready }: { language: "ar" | "en"; ready: boolean }) {
  const [slidesSettled, setSlidesSettled] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("flights");
  const [activeSubTab, setActiveSubTab] = useState<SubTabKey>("book");
  const [slides, setSlides] = useState<HomeSlide[]>([]);
  const [index, setIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(true);
  const swipe = useRef<{ id: number; x: number; y: number } | null>(null);
  const ar = language === "ar";
  const slide = slides[index];
  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    getHomeSlides(language, controller.signal).then((items) => {
      if (!controller.signal.aborted) setSlides(items);
    }).catch(() => { /* Keep the default home hero when the API is unavailable. */ }).finally(() => { if (!controller.signal.aborted) setSlidesSettled(true); });
    return () => controller.abort();
  }, [language, ready]);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update(); query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (slides.length < 2 || reducedMotion) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible" && !swipe.current) setIndex((current) => (current + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length, reducedMotion, index]);

  function startSwipe(event: TouchEvent<HTMLElement>) {
    swipe.current = null;
    if (slides.length < 2 || event.touches.length !== 1 ||
      (event.target instanceof Element && event.target.closest("button, a, input, select, textarea, [data-no-hero-swipe]"))) return;
    const touch = event.touches[0];
    swipe.current = { id: touch.identifier, x: touch.clientX, y: touch.clientY };
  }
  function trackSwipe(event: TouchEvent<HTMLElement>) {
    const start = swipe.current;
    if (!start) return;
    const touch = Array.from(event.touches).find((item) => item.identifier === start.id);
    if (event.touches.length !== 1 || !touch ||
      (Math.abs(touch.clientY - start.y) > 12 && Math.abs(touch.clientY - start.y) > Math.abs(touch.clientX - start.x))) {
      swipe.current = null;
    }
  }
  function finishSwipe(event: TouchEvent<HTMLElement>) {
    const start = swipe.current;
    swipe.current = null;
    if (!start || event.touches.length) return;
    const touch = Array.from(event.changedTouches).find((item) => item.identifier === start.id);
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const direction = (dx < 0 ? 1 : -1) * (ar ? -1 : 1);
    setIndex((current) => (current + direction + slides.length) % slides.length);
  }

  return (
    <section data-home-pending={!ready || !slidesSettled ? "true" : undefined} onTouchStart={startSwipe} onTouchMove={trackSwipe} onTouchEnd={finishSwipe} onTouchCancel={() => { swipe.current = null; }} aria-label={ar ? "عروض الصفحة الرئيسية" : "Home highlights"} aria-roledescription={ar ? "عارض شرائح" : "carousel"} className="relative flex min-h-[560px] flex-col rounded-2xl m-3 sm:m-5 lg:min-h-187.5">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center rounded-2xl"
        style={{ backgroundImage: slide?.image ? `url(${JSON.stringify(slide.image)}), url('/hero.png')` : "url('/hero.png')" }}
      />
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40 rounded-2xl" />

      {/* Content */}
      <div className="relative z-10 flex-1 flex flex-col items-center pt-10 pb-6 px-3 sm:pt-16 sm:px-4 sm:pb-10">
        <div className="w-full" aria-live="off">
          <div className="mx-auto flex justify-center"><HeroContent title={slide?.title} description={slide?.description} /></div>
        </div>

        {/* Main Tabs */}
        <MainTabs active={activeTab} onChange={setActiveTab} />

        {/* Sub Tabs + Forms */}
        <div data-no-hero-swipe className="mx-auto mt-5 w-full max-w-[1480px] sm:mt-6 sm:px-4">
          <SubTabs active={activeSubTab} onChange={setActiveSubTab} />

          <div className="bg-white rounded-2xl lg:rounded-t-none shadow-2xl p-3 sm:p-5 lg:p-6 mt-0">
            {activeTab === "flights" && (
              <>
                {activeSubTab === "book" && <FlightBookingForm />}
                {activeSubTab === "manage" && <ManageBookingForm />}
                {activeSubTab === "status" && <FlightStatusForm />}
              </>
            )}
            {activeTab !== "flights" && (
              <div className="text-center text-gray-400 py-16">
                محتوى {activeTab} قيد التطوير
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
