import assert from "node:assert/strict";
import test from "node:test";
import { loadProjectModule } from "./helpers/load-project-module.mjs";

const { getMemberProfile, updateMemberProfile, parseMemberProfile, buildProfileUpdate, ProfileApiError } = loadProjectModule("lib/profile/api.ts");
const data = {
  id: 3, user_type: "member",
  personal_details: { first_name: "Test", last_name: "Member", nationality: { id: 50, name: "مصري" }, date_of_birth: "2000-03-19", gender: "female" },
  contact_info: { country_code: "+20", phone: "01000000000", email: "member@example.test" },
  travel_documents: { passport: { number: null, expiry_date: null }, national_id: { number: null, expiry_date: null } },
};

function authenticate(t, token = "profile-test-token") {
  const original = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", { configurable: true, value: { localStorage: { getItem: () => token } } });
  t.after(() => { if (original) Object.defineProperty(globalThis, "window", original); else delete globalThis.window; });
}

test("loads the authenticated member profile with the selected language and no caching", async (t) => {
  authenticate(t);
  const controller = new AbortController();
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "https://katara.tawajood.com/api/member/profile");
    assert.equal(init.method, "GET");
    assert.equal(init.credentials, "omit");
    assert.equal(init.cache, "no-store");
    assert.equal(init.headers.Authorization, "Bearer profile-test-token");
    assert.equal(init.headers["Accept-Language"], "ar");
    assert.equal(init.body, undefined);
    assert.ok(init.signal instanceof AbortSignal);
    return Response.json({ result: true, data });
  });
  const profile = await getMemberProfile("ar", controller.signal);
  assert.equal(profile.id, 3);
  assert.equal(profile.nationalityName, "مصري");
  assert.deepEqual(profile.values, {
    first_name: "Test", last_name: "Member", country_id: "50", date_of_birth: "2000-03-19", gender: "female",
    country_code: "+20", phone: "01000000000", email: "member@example.test", passport_number: "", passport_expiry_date: "", national_id_number: "", national_id_expiry_date: "",
  });
});

test("maps both travel documents and handles an empty nationality or optional documents", () => {
  const profile = parseMemberProfile({ ...data, travel_documents: { passport: { number: "A12345678", expiry_date: "2030-12-31" }, national_id: { number: "00123456789012", expiry_date: "2032-06-15" } } });
  assert.equal(profile.values.passport_number, "A12345678");
  assert.equal(profile.values.passport_expiry_date, "2030-12-31");
  assert.equal(profile.values.national_id_number, "00123456789012");
  assert.equal(profile.values.national_id_expiry_date, "2032-06-15");
  const empty = parseMemberProfile({ ...data, personal_details: { ...data.personal_details, nationality: null }, travel_documents: null });
  assert.equal(empty.values.country_id, "");
  assert.equal(empty.values.passport_number, "");
});

test("changing only the name sends every profile field with the other values preserved", async (t) => {
  authenticate(t);
  const original = parseMemberProfile(data).values;
  const payload = buildProfileUpdate({ ...original, first_name: "Updated" });
  const expected = { first_name: "Updated", last_name: "Member", country_id: 50,
    date_of_birth: "2000-03-19", gender: "female", country_code: "+20",
    phone: "01000000000", email: "member@example.test", passport_number: null,
    passport_expiry_date: null, national_id_number: null, national_id_expiry_date: null };
  assert.deepEqual(payload, expected);
  const withDocuments = buildProfileUpdate({ ...original, passport_number: "A123", national_id_number: "00123456789012" });
  assert.equal(withDocuments.passport_number, "A123");
  assert.equal(withDocuments.national_id_number, "00123456789012");
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.match(url, /\/member\/profile$/);
    assert.equal(init.method, "POST");
    assert.equal(init.headers.Authorization, "Bearer profile-test-token");
    assert.equal(init.headers["Accept-Language"], "en");
    assert.equal(init.headers["Content-Type"], "application/json");
    assert.deepEqual(JSON.parse(init.body), { ...expected, _method: "put" });
    return Response.json({ result: true, message: "Updated" });
  });
  await updateMemberProfile(payload, "en");
});

test("surfaces field validation, expired sessions, server errors and invalid JSON", async (t) => {
  authenticate(t);
  for (const status of [200, 401, 422, 500]) {
    t.mock.method(globalThis, "fetch", async () => Response.json({ result: false, message: "Cannot update", errors: { email: ["Email already used"] } }, { status }));
    await assert.rejects(updateMemberProfile({ email: "used@example.test" }, "en"), (error) => {
      assert.ok(error instanceof ProfileApiError);
      assert.equal(error.message, "Cannot update");
      assert.deepEqual(error.errors, { email: ["Email already used"] });
      return true;
    });
  }
  for (const upstream of [
    () => new Response("Unavailable", { status: 503 }),
    () => { throw new TypeError("Offline"); },
    () => Response.json({ result: true, data: {} }),
    () => Response.json({ result: true, data: { ...data, user_type: "company" } }),
  ]) {
    t.mock.method(globalThis, "fetch", upstream);
    await assert.rejects(getMemberProfile("en"), ProfileApiError);
  }
});

test("does not make a request when signed out", async (t) => {
  authenticate(t, null);
  const mocked = t.mock.method(globalThis, "fetch", () => { throw new Error("Must not call API"); });
  await assert.rejects(getMemberProfile("en"), /sign in again/);
  await assert.rejects(updateMemberProfile({ first_name: "Updated" }, "en"), /sign in again/);
  assert.equal(mocked.mock.callCount(), 0);
});

test("forwards cancellation without converting it into a user-facing API error", async (t) => {
  authenticate(t);
  const controller = new AbortController();
  controller.abort();
  t.mock.method(globalThis, "fetch", async (url, init) => { init.signal.throwIfAborted(); });
  await assert.rejects(getMemberProfile("en", controller.signal), { name: "AbortError" });
});
