export type TravelOffer = {
  id: string;
  destination_name: string;
  trip_type: string;
  trip_type_label: string;
  cabin_class: string;
  cabin_class_label: string;
  start_date: string;
  end_date: string;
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

export type TravelOffersData = {
  selected_country: string;
  selected_origin_city_id: number | null;
  countries: { code: string; name: string }[];
  origin_cities: { id: number; code: string; name: string }[];
  offers: TravelOffer[];
};

export async function getTravelOffers(language: "ar" | "en", currency: string, country: string, signal?: AbortSignal, originCityId?: number): Promise<TravelOffersData> {
  const base = process.env.NEXT_PUBLIC_KATARA_API_BASE_URL ?? "https://katara.tawajood.com/api";
  const query = new URLSearchParams({ country });
  if (originCityId !== undefined) query.set("origin_city_id", String(originCityId));
  const response = await fetch(`${base.replace(/\/$/, "")}/travel-offers?${query}`, {
    method: "GET", credentials: "omit", cache: "no-store",
    headers: { Accept: "application/json", "Accept-Language": language, "X-Currency": currency },
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
  });
  const body = await response.json();
  if (!response.ok || body?.result !== true || !body.data || !Array.isArray(body.data.offers)) {
    throw new Error("Unable to load travel offers");
  }
  const offers = body.data.offers.flatMap((value: unknown): TravelOffer[] => {
    if (!value || typeof value !== "object") return [];
    const item = value as Record<string, unknown>;
    if ((typeof item.id !== "number" && typeof item.id !== "string") || typeof item.destination_name !== "string" || !item.destination_name.trim()) return [];
    const price = item.starting_price as Record<string, unknown> | null;
    const validPrice = price && typeof price.amount === "number" && Number.isFinite(price.amount)
      && typeof price.decimal === "number" && Number.isFinite(price.decimal)
      && typeof price.currency === "string" && price.currency.trim();
    return [{
      id: String(item.id), destination_name: item.destination_name,
      trip_type: typeof item.trip_type === "string" ? item.trip_type : "",
      trip_type_label: typeof item.trip_type_label === "string" ? item.trip_type_label : "",
      cabin_class: typeof item.cabin_class === "string" ? item.cabin_class : "",
      cabin_class_label: typeof item.cabin_class_label === "string" ? item.cabin_class_label : "",
      start_date: typeof item.start_date === "string" ? item.start_date : "",
      end_date: typeof item.end_date === "string" ? item.end_date : "",
      origin_code: typeof item.origin_code === "string" ? item.origin_code : "",
      destination_code: typeof item.destination_code === "string" ? item.destination_code : "",
      image: destinationImage(item.image, base),
      starting_price: validPrice ? {
        amount: price.amount as number, decimal: price.decimal as number, currency: price.currency as string,
        formatted: typeof price.formatted === "string" && price.formatted.trim() ? price.formatted : `${price.decimal} ${price.currency}`,
      } : null,
      sort_order: typeof item.sort_order === "number" && Number.isFinite(item.sort_order) ? item.sort_order : Number.MAX_SAFE_INTEGER,
    }];
  }).sort((a: TravelOffer, b: TravelOffer) => a.sort_order - b.sort_order);
  const data = body.data;
  return {
    selected_country: typeof data.selected_country === "string" ? data.selected_country : country,
    selected_origin_city_id: typeof data.selected_origin_city_id === "number" ? data.selected_origin_city_id : null,
    countries: Array.isArray(data.countries) ? data.countries.filter((item: TravelOffersData["countries"][number]) => item && typeof item.code === "string" && typeof item.name === "string") : [],
    origin_cities: Array.isArray(data.origin_cities) ? data.origin_cities.filter((item: TravelOffersData["origin_cities"][number]) => item && typeof item.id === "number" && typeof item.code === "string" && typeof item.name === "string") : [],
    offers,
  };
}

const offerCache = new Map<string, { data: TravelOffersData; expires: number }>();
const pendingOffers = new Map<string, Promise<TravelOffersData>>();
function offerCacheKey(language: string, currency: string, country: string, originCityId?: number) {
  return JSON.stringify([process.env.NEXT_PUBLIC_KATARA_API_BASE_URL, language, currency, country, originCityId]);
}
export function getCachedTravelOffers(language: "ar" | "en", currency: string, country: string, originCityId?: number) {
  const key = offerCacheKey(language, currency, country, originCityId);
  const entry = offerCache.get(key);
  if (entry && entry.expires > Date.now()) return entry.data;
  offerCache.delete(key);
  return null;
}
export function loadTravelOffers(language: "ar" | "en", currency: string, country: string, originCityId?: number): Promise<TravelOffersData> {
  const cached = getCachedTravelOffers(language, currency, country, originCityId);
  if (cached) return Promise.resolve(cached);
  const key = offerCacheKey(language, currency, country, originCityId);
  const pending = pendingOffers.get(key);
  if (pending) return pending;
  const request = getTravelOffers(language, currency, country, undefined, originCityId).then((data) => {
    offerCache.set(key, { data, expires: Date.now() + 60000 });
    return data;
  }).finally(() => pendingOffers.delete(key));
  pendingOffers.set(key, request);
  return request;
}
