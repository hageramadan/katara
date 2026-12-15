export type HomeSlide = { id: string; title: string; description: string; image: string | null };

export async function getHomeSlides(language: "ar" | "en", signal?: AbortSignal): Promise<HomeSlide[]> {
  const base = process.env.NEXT_PUBLIC_KATARA_API_BASE_URL ?? "https://katara.tawajood.com/api";
  const headers: Record<string, string> = { Accept: "application/json", "Accept-Language": language };
  const response = await fetch(`${base.replace(/\/$/, "")}/sliders`, {
    headers, credentials: "omit", cache: "no-store",
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
  });
  const body = await response.json();
  if (!response.ok || body?.result !== true || !Array.isArray(body.data)) {
    throw new Error("Unable to load home slides");
  }
  return body.data.flatMap((value: unknown): HomeSlide[] => {
    if (!value || typeof value !== "object") return [];
    const item = value as Record<string, unknown>;
    if ((typeof item.id !== "string" && typeof item.id !== "number") || typeof item.title !== "string") return [];
    let image: string | null = null;
    if (typeof item.image === "string") {
      try {
        const url = new URL(item.image);
        if (url.protocol === "https:" || url.protocol === "http:") image = url.href;
      } catch { /* Missing or malformed images use the default hero background. */ }
    }
    return [{ id: String(item.id), title: item.title, description: typeof item.description === "string" ? item.description : "", image }];
  });
}
