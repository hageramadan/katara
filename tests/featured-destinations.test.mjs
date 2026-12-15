import assert from "node:assert/strict";
import test from "node:test";
import { loadProjectModule } from "./helpers/load-project-module.mjs";

const { getFeaturedDestinations } = loadProjectModule("lib/home/featured-destinations.ts");

test("loads localized destinations with the selected currency and normalizes storage URLs and display order", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "https://katara.tawajood.com/api/featured-destinations");
    assert.equal(init.method, "GET");
    assert.deepEqual(init.headers, { Accept: "application/json", "Accept-Language": "ar", "X-Currency": "USD" });
    assert.equal(init.credentials, "omit");
    assert.equal(init.cache, "no-store");
    return Response.json({ result: true, data: [
      { id: 6, title: "الكويت إلى تريفاندروم", origin_code: "KWI", destination_code: "TRV",
        image: "http://localhost:8000/storage/destination.png", sort_order: 3,
        starting_price: { amount: 3822, decimal: 38.22, currency: "USD", formatted: "38.22 USD" } },
      { id: 5, title: "First", sort_order: 1 },
      null, {},
    ] });
  });
  const items = await getFeaturedDestinations("ar", "USD");
  assert.deepEqual(items.map((item) => item.id), ["5", "6"]);
  assert.equal(items[1].image, "https://katara.tawajood.com/storage/destination.png");
  assert.equal(items[1].starting_price.formatted, "38.22 USD");
  assert.equal(items[1].origin_code, "KWI");
  assert.equal(items[1].destination_code, "TRV");
  assert.equal(items[0].starting_price, null);
});

test("supports custom API origins, missing prices, and rejects unsafe images", async (t) => {
  const previous = process.env.NEXT_PUBLIC_KATARA_API_BASE_URL;
  process.env.NEXT_PUBLIC_KATARA_API_BASE_URL = "https://example.com/api/";
  t.after(() => {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_KATARA_API_BASE_URL;
    else process.env.NEXT_PUBLIC_KATARA_API_BASE_URL = previous;
  });
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "https://example.com/api/featured-destinations");
    assert.equal(init.headers["Accept-Language"], "en");
    assert.equal(init.headers["X-Currency"], "KWD");
    return Response.json({ result: true, data: [
      { id: 1, title: "Destination", image: "javascript:alert(1)", starting_price: { decimal: "bad" } },
      { id: 2, title: "Other", image: "/storage/image.png", starting_price: { amount: 12000, decimal: 12, currency: "KWD" } },
    ] });
  });
  const items = await getFeaturedDestinations("en", "KWD");
  assert.equal(items[0].image, null);
  assert.equal(items[0].starting_price, null);
  assert.equal(items[1].image, "https://example.com/storage/image.png");
  assert.equal(items[1].starting_price.formatted, "12 KWD");
});

test("handles empty results, failed responses, and cancellation", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ result: true, data: [] }));
  assert.deepEqual(await getFeaturedDestinations("en", "USD"), []);
  for (const body of [{ result: false, data: [] }, { result: true, data: {} }]) {
    t.mock.method(globalThis, "fetch", async () => Response.json(body));
    await assert.rejects(getFeaturedDestinations("en", "USD"));
  }
  t.mock.method(globalThis, "fetch", async () => Response.json({ result: true, data: [] }, { status: 500 }));
  await assert.rejects(getFeaturedDestinations("en", "USD"));
  const controller = new AbortController();
  controller.abort();
  t.mock.method(globalThis, "fetch", async (_url, init) => {
    assert.equal(init.signal.aborted, true);
    throw init.signal.reason;
  });
  await assert.rejects(getFeaturedDestinations("ar", "USD", controller.signal));
});
