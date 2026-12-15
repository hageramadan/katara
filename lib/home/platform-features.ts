export type PlatformFeature = {
  id: string;
  title: string;
  description: string;
  icon: string | null;
  sort_order: number;
};

function featureIcon(value: unknown, base: string): string | null {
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

export async function getPlatformFeatures(language: "ar" | "en", signal?: AbortSignal): Promise<PlatformFeature[]> {
  const base = process.env.NEXT_PUBLIC_KATARA_API_BASE_URL ?? "https://katara.tawajood.com/api";
  const response = await fetch(`${base.replace(/\/$/, "")}/platform-features`, {
    method: "GET", credentials: "omit", cache: "no-store",
    headers: { Accept: "application/json", "Accept-Language": language },
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
  });
  const body = await response.json();
  if (!response.ok || body?.result !== true || !Array.isArray(body.data)) {
    throw new Error("Unable to load platform features");
  }
  return body.data.flatMap((value: unknown): PlatformFeature[] => {
    if (!value || typeof value !== "object") return [];
    const item = value as Record<string, unknown>;
    if ((typeof item.id !== "number" && typeof item.id !== "string") || typeof item.title !== "string" || !item.title.trim()) return [];
    return [{
      id: String(item.id), title: item.title,
      description: typeof item.description === "string" ? item.description : "",
      icon: featureIcon(item.icon, base),
      sort_order: typeof item.sort_order === "number" && Number.isFinite(item.sort_order) ? item.sort_order : Number.MAX_SAFE_INTEGER,
    }];
  }).sort((a: PlatformFeature, b: PlatformFeature) => a.sort_order - b.sort_order);
}
