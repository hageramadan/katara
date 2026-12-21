export type HomeSection = {
  id: string;
  title: string;
  subtitle: string;
  items: string[];
  image: string | null;
};

function sectionImage(value: unknown, base: string): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const api = new URL(base);
    const icon = new URL(value, `${api.origin}/`);
    if (icon.protocol !== "http:" && icon.protocol !== "https:") return null;
    // Some API environments return development storage URLs in public responses.
    if (["localhost", "127.0.0.1", "[::1]"].includes(icon.hostname)) {
      return new URL(`${icon.pathname}${icon.search}${icon.hash}`, api.origin).href;
    }
    return icon.href;
  } catch { return null; }
}

export async function getHomeSections(language: "ar" | "en", signal?: AbortSignal): Promise<HomeSection[]> {
  const base = process.env.NEXT_PUBLIC_KATARA_API_BASE_URL ?? "https://katara.tawajood.com/api";
  const response = await fetch(`${base.replace(/\/$/, "")}/home-sections`, {
    method: "GET", credentials: "omit", cache: "no-store",
    headers: { Accept: "application/json", "Accept-Language": language },
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
  });
  const body = await response.json();
  if (!response.ok || body?.result !== true || !Array.isArray(body.data)) {
    throw new Error("Unable to load home sections");
  }
  return body.data.flatMap((value: unknown): HomeSection[] => {
    if (!value || typeof value !== "object") return [];
    const item = value as Record<string, unknown>;
    if ((typeof item.id !== "number" && typeof item.id !== "string") || typeof item.title !== "string" || !item.title.trim()) return [];
    return [{
      id: String(item.id), title: item.title,
      subtitle: typeof item.subtitle === "string" ? item.subtitle : "",
      items: Array.isArray(item.items) ? item.items.filter((text: unknown): text is string => typeof text === "string" && Boolean(text.trim())) : [],
      image: sectionImage(item.image, base),
    }];
  });
}
