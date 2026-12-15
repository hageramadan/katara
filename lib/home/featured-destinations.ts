export type FeaturedDestination = {
  id: string;
  title: string;
  origin_code: string;
  destination_code: string;
  image: string | null;
  starting_price: { amount: number; decimal: number; currency: string; formatted: string } | null;
  sort_order: number;
};

function destinationImage(value: unknown, base: string): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const api = new URL(base);
    const image = new URL(value, `${api.origin}/`);
    if (image.protocol !== "http:" && image.protocol !== "https:") return null;
    if (["localhost", "127.0.0.1", "[::1]"].includes(image.hostname)) {
      return new URL(`${image.pathname}${image.search}${image.hash}`, api.origin).href;
    }
    return image.href;
  } catch { return null; }
}

export async function getFeaturedDestinations(language: "ar" | "en", currency: string, signal?: AbortSignal): Promise<FeaturedDestination[]> {
  const base = process.env.NEXT_PUBLIC_KATARA_API_BASE_URL ?? "https://katara.tawajood.com/api";
  const response = await fetch(`${base.replace(/\/$/, "")}/featured-destinations`, {
    method: "GET", credentials: "omit", cache: "no-store",
    headers: { Accept: "application/json", "Accept-Language": language, "X-Currency": currency },
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
  });
  const body = await response.json();
  if (!response.ok || body?.result !== true || !Array.isArray(body.data)) {
    throw new Error("Unable to load featured destinations");
  }
  return body.data.flatMap((value: unknown): FeaturedDestination[] => {
    if (!value || typeof value !== "object") return [];
    const item = value as Record<string, unknown>;
    if ((typeof item.id !== "number" && typeof item.id !== "string") || typeof item.title !== "string" || !item.title.trim()) return [];
    const price = item.starting_price as Record<string, unknown> | null;
    const validPrice = price && typeof price.amount === "number" && Number.isFinite(price.amount)
      && typeof price.decimal === "number" && Number.isFinite(price.decimal)
      && typeof price.currency === "string" && price.currency.trim();
    return [{
      id: String(item.id), title: item.title,
      origin_code: typeof item.origin_code === "string" ? item.origin_code : "",
      destination_code: typeof item.destination_code === "string" ? item.destination_code : "",
      image: destinationImage(item.image, base),
      starting_price: validPrice ? {
        amount: price.amount as number, decimal: price.decimal as number, currency: price.currency as string,
        formatted: typeof price.formatted === "string" && price.formatted.trim() ? price.formatted : `${price.decimal} ${price.currency}`,
      } : null,
      sort_order: typeof item.sort_order === "number" && Number.isFinite(item.sort_order) ? item.sort_order : Number.MAX_SAFE_INTEGER,
    }];
  }).sort((a: FeaturedDestination, b: FeaturedDestination) => a.sort_order - b.sort_order);
}
