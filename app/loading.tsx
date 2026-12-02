"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { PageLoading } from "@/components/ui/LoadingSpinner";
import HomeLoadingView from "@/components/home/HomeLoadingView";

function RouteLoading() {
  const pathname = usePathname();
  return pathname === "/" ? <HomeLoadingView /> : <PageLoading />;
}

export default function Loading() {
  return <Suspense fallback={<PageLoading />}><RouteLoading /></Suspense>;
}
