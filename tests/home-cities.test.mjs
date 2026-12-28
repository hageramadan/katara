import assert from "node:assert/strict";
import test from "node:test";
import { loadProjectModule } from "./helpers/load-project-module.mjs";
const { cityDirectory } = loadProjectModule("lib/cities.ts");
function waitFor(store, predicate) {
  return new Promise(resolve => {
    let cleanup = () => {};
    cleanup = store.subscribe(() => { const state = store.getSnapshot(); if (predicate(state)) { cleanup(); resolve(state); } });
    const state = store.getSnapshot();
    if (predicate(state)) { cleanup(); resolve(state); }
  });
}
test("loads API cities progressively across pages and caches completed directories", async (t) => {
  let calls = 0;
  const records = [{ id: 1, name: "Anaa", code: "AAA" }, { id: 2, name: "Kuwait", code: "KWI" }, { id: 3, name: "Dubai", code: "DXB" }];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.ok(url.startsWith("https://katara.tawajood.com/api/cities?"));
    assert.equal(init.headers["Accept-Language"], "ar");
    assert.equal(init.credentials, "omit");
    const page = Number(new URL(url).searchParams.get("page")); calls++;
    return Response.json({ result: true, data: [records[page - 1]], pagination: { current_page: page, last_page: 3 } });
  });
  const store = cityDirectory("ar");
  const snapshots = [];
  const unsubscribe = store.subscribe(() => snapshots.push(store.getSnapshot().cities.length));
  const state = await waitFor(store, value => value.complete);
  unsubscribe();
  assert.ok(snapshots.includes(1));
  assert.deepEqual(state.cities.map(city => city.code), ["AAA", "KWI", "DXB"]);
  assert.equal(calls, 3);
  const reopen = store.subscribe(() => {}); reopen();
  assert.equal(calls, 3);
});
test("retains successful pages and retries failed requests", async (t) => {
  let fail = true;
  t.mock.method(globalThis, "fetch", async url => {
    const page = Number(new URL(url).searchParams.get("page"));
    if (page === 2 && fail) return new Response("Unavailable", { status: 503 });
    return Response.json({ result: true, data: [null, { id: page, name: page === 1 ? "Anaa" : "Dubai", code: page === 1 ? "AAA" : "DXB" }], pagination: { current_page: page, last_page: 2 } });
  });
  const store = cityDirectory("en");
  const keepOpen = store.subscribe(() => {});
  const failed = await waitFor(store, value => value.error);
  assert.equal(failed.cities.length, 1);
  assert.equal(failed.complete, false);
  fail = false;
  await new Promise(resolve => setImmediate(resolve));
  store.retry();
  const state = await waitFor(store, value => value.complete);
  keepOpen();
  assert.deepEqual(state.cities.map(city => city.code), ["AAA", "DXB"]);
});
