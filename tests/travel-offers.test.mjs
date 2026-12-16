import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import { loadProjectModule } from "./helpers/load-project-module.mjs";
const { getTravelOffers } = loadProjectModule("lib/home/travel-offers.ts");

test("filters by country, sends language and currency, and preserves offer details in display order", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "https://katara.tawajood.com/api/travel-offers?country=SA");
    assert.deepEqual(init.headers, { Accept: "application/json", "Accept-Language": "ar", "X-Currency": "USD" });
    assert.equal(init.credentials, "omit");
    return Response.json({ result: true, data: { offers: [
      { id: 8, destination_name: "Istanbul", origin_code: "RUH", destination_code: "IST",
        image: "http://localhost:8000/storage/offer.png", starting_price: { amount: 25333, decimal: 253.33, currency: "USD", formatted: "253.33 USD" },
        trip_type: "round_trip", trip_type_label: "Round trip", cabin_class: "economy", cabin_class_label: "Economy", start_date: "2026-10-14", end_date: "2026-12-15", sort_order: 8 },
      { id: 1, destination_name: "Dubai", sort_order: 1, image: "javascript:alert(1)" }, null, {},
    ] } });
  });
  const { offers: items } = await getTravelOffers("ar", "USD", "SA");
  assert.deepEqual(items.map(item => item.id), ["1", "8"]);
  assert.equal(items[0].image, null);
  assert.equal(items[0].starting_price, null);
  assert.equal(items[1].image, "https://katara.tawajood.com/storage/offer.png");
  assert.equal(items[1].starting_price.formatted, "253.33 USD");
  assert.equal(items[1].trip_type_label, "Round trip");
  assert.equal(items[1].start_date, "2026-10-14");
  assert.equal(items[1].cabin_class_label, "Economy");
});

test("handles empty responses, errors, and canceled requests", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ result: true, data: { offers: [] } }));
  assert.deepEqual((await getTravelOffers("en", "KWD", "KW")).offers, []);
  for (const body of [{ result: false, data: [] }, { result: true, data: {} }]) {
    t.mock.method(globalThis, "fetch", async () => Response.json(body));
    await assert.rejects(getTravelOffers("en", "KWD", "KW"));
  }
  t.mock.method(globalThis, "fetch", async () => new Response("Unavailable", { status: 503 }));
  await assert.rejects(getTravelOffers("en", "KWD", "KW"));
  const controller = new AbortController();
  controller.abort();
  t.mock.method(globalThis, "fetch", async (_url, init) => {
    assert.equal(init.signal.aborted, true);
    throw init.signal.reason;
  });
  await assert.rejects(getTravelOffers("en", "USD", "SA", controller.signal));
});

test("reads the supplied API response with country and origin metadata", async (t) => {
  const fixture = JSON.parse(readFileSync(new URL("./fixtures/travel-offers.json", import.meta.url), "utf8"));
  t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(url, "https://katara.tawajood.com/api/travel-offers?country=KW&origin_city_id=2807");
    return Response.json(fixture);
  });
  const data = await getTravelOffers("en", "USD", "KW", undefined, 2807);
  assert.equal(data.selected_country, "KW");
  assert.equal(data.selected_origin_city_id, 2807);
  assert.deepEqual(data.countries.map(item => item.code), ["KW", "SA", "AE"]);
  assert.deepEqual(data.origin_cities, [{ id: 2807, code: "KWI", name: "Kuwait" }]);
  assert.equal(data.offers.length, 6);
  assert.equal(data.offers[0].starting_price.formatted, "38.22 USD");
  assert.equal(data.offers[5].cabin_class, "business");
});

test("reuses prefetched requests and keeps cache separated by currency", async (t) => {
  const { loadTravelOffers, getCachedTravelOffers } = loadProjectModule("lib/home/travel-offers.ts");
  let requests = 0;
  t.mock.method(globalThis, "fetch", async () => {
    requests++;
    return Response.json({ result: true, data: { offers: [], countries: [], origin_cities: [] } });
  });
  const first = loadTravelOffers("en", "SAR", "SA");
  const second = loadTravelOffers("en", "SAR", "SA");
  assert.equal(first, second);
  await Promise.all([first, second]);
  await loadTravelOffers("en", "SAR", "SA");
  assert.equal(requests, 1);
  assert.ok(getCachedTravelOffers("en", "SAR", "SA"));
  assert.equal(getCachedTravelOffers("en", "USD", "SA"), null);
  await loadTravelOffers("en", "USD", "SA");
  assert.equal(requests, 2);
});
