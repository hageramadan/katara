"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import HomeLoadingView from "./HomeLoadingView";

export default function HomeLoadingScreen() {
  const { lang } = useApp();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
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

    Promise.all([pageReady, heroReady, fontsReady]).then(() => {
      if (!active) return;
      document.body.style.overflow = previousOverflow;
      setLoading(false);
    });

    return () => {
      active = false;
      window.removeEventListener("load", onLoad);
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
