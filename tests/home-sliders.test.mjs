import assert from "node:assert/strict";
import test from "node:test";
import { loadProjectModule } from "./helpers/load-project-module.mjs";

const { getHomeSlides } = loadProjectModule("lib/home/sliders.ts");
const rows = [
  { id: 2, title: "رحلتك القادمة تبدأ من هنا", description: "اكتشف العالم", image: "https://katara.tawajood.com/storage/slider.png" },
  { id: 1, title: "وجهتك الأولى", description: "أفضل الشركاء", image: null },
];

function storage(t, token) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", { configurable: true, value: { localStorage: { getItem: (key) => key === "token" ? token : null } } });
  t.after(() => { if (previous) Object.defineProperty(globalThis, "window", previous); else delete globalThis.window; });
}

test("fetches home slides with the stored bearer token and requested language, preserving API order and null images", async (t) => {
  storage(t, "slider-test-token");
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "https://katara.tawajood.com/api/v1/sliders");
    assert.equal(init.headers.Authorization, "Bearer slider-test-token");
    assert.equal(init.headers["Accept-Language"], "ar");
    assert.equal(init.headers.Accept, "application/json");
    assert.equal(init.cache, "no-store");
    assert.equal(init.credentials, "omit");
    assert.ok(init.signal instanceof AbortSignal);
    return Response.json({ result: true, data: rows });
  });
  assert.deepEqual(await getHomeSlides("ar"), rows.map((row) => ({ ...row, id: String(row.id) })));
});

test("guests omit authorization and can receive an empty slider list", async (t) => {
  storage(t, null);
  t.mock.method(globalThis, "fetch", async (_url, init) => {
    assert.equal(init.headers.Authorization, undefined);
    assert.equal(init.headers["Accept-Language"], "en");
    return Response.json({ result: true, data: [] });
  });
  assert.deepEqual(await getHomeSlides("en"), []);
});

test("rejects API failures and malformed bodies for the UI fallback", async (t) => {
  for (const response of [
    () => Response.json({ result: false, data: rows }),
    () => Response.json({ result: true, data: {} }),
    () => Response.json({ result: true, data: rows }, { status: 401 }),
    () => new Response("Unavailable", { status: 503 }),
    () => { throw new TypeError("Offline"); },
  ]) {
    t.mock.method(globalThis, "fetch", response);
    await assert.rejects(getHomeSlides("en"));
  }
});

test("skips malformed slides and uses the default background for invalid image URLs", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ result: true, data: [
    null, {}, { id: 3, title: "Safe slide", image: "javascript:alert(1)" },
    { id: 4, title: "Missing image", image: "invalid" },
  ] }));
  assert.deepEqual(await getHomeSlides("en"), [
    { id: "3", title: "Safe slide", description: "", image: null },
    { id: "4", title: "Missing image", description: "", image: null },
  ]);
});

test("forwards cancellation to the slider request", async (t) => {
  const controller = new AbortController();
  controller.abort();
  t.mock.method(globalThis, "fetch", async (_url, init) => {
    assert.equal(init.signal.aborted, true);
    throw init.signal.reason;
  });
  await assert.rejects(getHomeSlides("en", controller.signal));
});
