import assert from "node:assert/strict";
import test from "node:test";
import { loadProjectModule } from "./helpers/load-project-module.mjs";
const { getHomeSections } = loadProjectModule("lib/home/home-sections.ts");

test("loads banner title, subtitle and bullet items with language and corrected image origin", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "https://katara.tawajood.com/api/home-sections");
    assert.deepEqual(init.headers, { Accept: "application/json", "Accept-Language": "ar" });
    assert.equal(init.credentials, "omit");
    assert.equal(init.cache, "no-store");
    return Response.json({ result: true, errNum: 200, data: [{ id: 1, title: "اكتشف أفضل عروض السفر في العالم مع كتارا جو", subtitle: "", items: ["ابحث وقارن واحجز", "وفّر أكثر", "عبر الدردشة"], image: "http://localhost:8000/storage/upload/home-section/images/1/banner.jpg", meta: null }] });
  });
  const sections = await getHomeSections("ar");
  assert.equal(sections[0].id, "1");
  assert.equal(sections[0].title, "اكتشف أفضل عروض السفر في العالم مع كتارا جو");
  assert.equal(sections[0].subtitle, "");
  assert.deepEqual(sections[0].items, ["ابحث وقارن واحجز", "وفّر أكثر", "عبر الدردشة"]);
  assert.equal(sections[0].image, "https://katara.tawajood.com/storage/upload/home-section/images/1/banner.jpg");
});

test("preserves API order and handles optional fields and unsafe images", async (t) => {
  t.mock.method(globalThis, "fetch", async (_url, init) => {
    assert.equal(init.headers["Accept-Language"], "en");
    return Response.json({ result: true, data: [null, {}, { id: 2, title: "First", subtitle: "Details", items: [null, "", "Point"], image: "javascript:alert(1)" }, { id: 1, title: "Second" }] });
  });
  const sections = await getHomeSections("en");
  assert.deepEqual(sections.map(item => item.id), ["2", "1"]);
  assert.equal(sections[0].image, null);
  assert.equal(sections[0].subtitle, "Details");
  assert.deepEqual(sections[0].items, ["Point"]);
  assert.deepEqual(sections[1].items, []);
});

test("handles empty banners, failures and canceled requests", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ result: true, data: [] }));
  assert.deepEqual(await getHomeSections("en"), []);
  for (const body of [{ result: false, data: [] }, { result: true, data: {} }]) {
    t.mock.method(globalThis, "fetch", async () => Response.json(body));
    await assert.rejects(getHomeSections("en"));
  }
  t.mock.method(globalThis, "fetch", async () => new Response("Unavailable", { status: 503 }));
  await assert.rejects(getHomeSections("en"));
  const controller = new AbortController();
  controller.abort();
  t.mock.method(globalThis, "fetch", async (_url, init) => {
    assert.equal(init.signal.aborted, true);
    throw init.signal.reason;
  });
  await assert.rejects(getHomeSections("ar", controller.signal));
});
