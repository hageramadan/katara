import type { Metadata } from "next";
import MobileAppPage from "@/components/mobile-app/MobileAppPage";

export const metadata: Metadata = {
  title: "تطبيق كتارا جو | Katara Go App",
  description: "اكتشف تطبيق كتارا جو لحجز رحلاتك ومتابعة تذاكرك وعروض السفر في مكان واحد.",
};

export default function Page() {
  return <MobileAppPage />;
}
