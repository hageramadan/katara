import assert from "node:assert/strict";
import test from "node:test";
import { loadProjectModule } from "./helpers/load-project-module.mjs";

const { getPlatformFeatures } = loadProjectModule("lib/home/platform-features.ts");

test("loads platform features with the language header, no authorization, sorted in API display order", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "https://katara.tawajood.com/api/platform-features");
    assert.equal(init.method, "GET");
    assert.deepEqual(init.headers, { Accept: "application/json", "Accept-Language": "ar" });
    assert.equal(init.credentials, "omit");
    assert.equal(init.cache, "no-store");
    assert.ok(init.signal instanceof AbortSignal);
    return Response.json({ result: true, data: [
      { id: 2, title: "إرشادات الخبراء", description: "", icon: "http://localhost:8000/storage/upload/platform-feature/icons/2/SVG.png", sort_order: 2 },
      { id: 1, title: "أفضل عروض السفر", description: "تفاصيل العرض", icon: "https://katara.tawajood.com/storage/icon.png", sort_order: 1 },
    ] });
  });
  assert.deepEqual(await getPlatformFeatures("ar"), [
    { id: "1", title: "أفضل عروض السفر", description: "تفاصيل العرض", icon: "https://katara.tawajood.com/storage/icon.png", sort_order: 1 },
    { id: "2", title: "إرشادات الخبراء", description: "", icon: "https://katara.tawajood.com/storage/upload/platform-feature/icons/2/SVG.png", sort_order: 2 },
  ]);
});

test("supports English, empty data, and configurable API and storage origins", async (t) => {
  const previousBase = process.env.NEXT_PUBLIC_KATARA_API_BASE_URL;
  process.env.NEXT_PUBLIC_KATARA_API_BASE_URL = "http://localhost:8000/api/";
  t.after(() => {
    if (previousBase === undefined) delete process.env.NEXT_PUBLIC_KATARA_API_BASE_URL;
    else process.env.NEXT_PUBLIC_KATARA_API_BASE_URL = previousBase;
  });
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "http://localhost:8000/api/platform-features");
    assert.equal(init.headers["Accept-Language"], "en");
    return Response.json({ result: true, data: [] });
  });
  assert.deepEqual(await getPlatformFeatures("en"), []);
});

test("ignores malformed entries and unsafe icons and keeps equal sort orders stable", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ result: true, data: [
    null, {}, { id: 0, title: " " },
    { id: 3, title: "Last", icon: null },
    { id: 2, title: "First", icon: "javascript:alert(1)", sort_order: 1 },
    { id: 1, title: "Second", icon: "/storage/feature.svg", sort_order: 1 },
  ] }));
  const features = await getPlatformFeatures("en");
  assert.deepEqual(features.map((item) => item.id), ["2", "1", "3"]);
  assert.equal(features[0].icon, null);
  assert.equal(features[0].description, "");
  assert.equal(features[1].icon, "https://katara.tawajood.com/storage/feature.svg");
});

test("rejects failed, malformed and unavailable responses so the component can use its fallback", async (t) => {
  for (const response of [
    () => Response.json({ result: false, data: [] }),
    () => Response.json({ result: true, data: {} }),
    () => new Response("Unavailable", { status: 503 }),
    () => { throw new TypeError("Offline"); },
  ]) {
    t.mock.method(globalThis, "fetch", response);
    await assert.rejects(getPlatformFeatures("en"));
  }
});

test("cancels obsolete requests when the language changes or the component unmounts", async (t) => {
  const controller = new AbortController();
  controller.abort();
  t.mock.method(globalThis, "fetch", async (_url, init) => {
    assert.equal(init.signal.aborted, true);
    throw init.signal.reason;
  });
  await assert.rejects(getPlatformFeatures("ar", controller.signal));
});
