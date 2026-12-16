"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import HomeLoadingView from "./HomeLoadingView";

export default function HomeLoadingScreen() {
  const { lang } = useApp();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let finished = false;
    const storageKey = "katara-home-scroll";
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    let saved: { y: number; travelOffset?: number } | null = null;
    try {
      if (navigation?.type === "reload" && !window.location.hash) {
        saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
      }
    } catch { /* Storage may be unavailable. */ }
    const rememberPosition = () => {
      if (!finished) return;
      const rect = document.getElementById("where-to-travel")?.getBoundingClientRect();
      const travelOffset = rect && rect.top < window.innerHeight && rect.bottom > 0 ? rect.top : undefined;
      try { sessionStorage.setItem(storageKey, JSON.stringify({ y: window.scrollY, travelOffset })); } catch { /* Optional restoration. */ }
    };
    window.addEventListener("pagehide", rememberPosition);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let onLoad: () => void;
    const pageReady = new Promise<void>((resolve) => {
      onLoad = resolve;
      if (document.readyState === "complete") resolve();
      else window.addEventListener("load", onLoad, { once: true });
    });

    // The hero uses a CSS background, so explicitly wait for it to be decoded.
    // Failed assets must not leave the loading screen covering the page.
    const hero = new window.Image();
    hero.src = "/hero.png";
    const heroReady = hero.decode().catch(() => undefined);
    const fontsReady = document.fonts.ready.catch(() => undefined);
    let contentObserver: MutationObserver;
    let contentTimeout: ReturnType<typeof setTimeout>;
    const contentReady = new Promise<void>((resolve) => {
      const check = () => {
        if (!document.querySelector('[data-home-pending="true"]')) {
          contentObserver.disconnect();
          clearTimeout(contentTimeout);
          resolve();
        }
      };
      contentObserver = new MutationObserver(check);
      contentObserver.observe(document.querySelector("main") ?? document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-home-pending"] });
      // Network failures must never leave the loading overlay stuck.
      contentTimeout = setTimeout(() => { contentObserver.disconnect(); resolve(); }, 20000);
      check();
    });

    Promise.all([pageReady, heroReady, fontsReady, contentReady]).then(() => {
      if (!active) return;
      document.body.style.overflow = previousOverflow;
      if (saved && Number.isFinite(saved.y)) {
        const travel = document.getElementById("where-to-travel");
        const top = travel && typeof saved.travelOffset === "number" && Number.isFinite(saved.travelOffset)
          ? window.scrollY + travel.getBoundingClientRect().top - saved.travelOffset
          : saved.y;
        window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
      }
      finished = true;
      setLoading(false);
    });

    return () => {
      active = false;
      window.removeEventListener("load", onLoad);
      window.removeEventListener("pagehide", rememberPosition);
      contentObserver.disconnect();
      clearTimeout(contentTimeout);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  if (!loading) return null;

  return (
    <>
      <HomeLoadingView label={lang === "ar" ? "جاري تحميل الصفحة الرئيسية" : "Loading the home page"} />
      <noscript><style>{".home-loading-screen { display: none; }"}</style></noscript>
    </>
  );
}
