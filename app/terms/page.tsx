import type { Metadata } from "next";
import { Suspense } from "react";
import TermsContent from "@/components/terms/TermsContent";
import { PageLoading } from "@/components/ui/LoadingSpinner";

export const metadata: Metadata = {
  title: "الشروط والأحكام | Katara Go",
  description: "الشروط والأحكام الخاصة بالخصومات والعروض الترويجية والحجوزات المباشرة لدى كتارا جو.",
};

export default function TermsPage() {
  return <Suspense fallback={<PageLoading />}><TermsContent /></Suspense>;
}
