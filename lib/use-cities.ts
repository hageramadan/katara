"use client";

import { useSyncExternalStore } from "react";
import { cityDirectory } from "./cities";

export function useCities(language: "ar" | "en") {
  const store = cityDirectory(language);
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}
