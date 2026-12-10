import assert from "node:assert/strict";
import test from "node:test";
import { loadProjectModule } from "./helpers/load-project-module.mjs";

const { changePassword, validatePasswordChange, PasswordChangeError } = loadProjectModule("lib/auth/password-change.ts");
const payload = { old_password: " old+&=password ", new_password: " New+&=password123 ", new_password_confirmation: " New+&=password123 " };

function authenticate(t, token = "test-password-change-token") {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  const writes = [];
  Object.defineProperty(globalThis, "window", { configurable: true, value: { localStorage: {
    getItem: () => token, setItem: (...args) => writes.push(args), removeItem: (...args) => writes.push(args),
  } } });
  t.after(() => { if (previous) Object.defineProperty(globalThis, "window", previous); else delete globalThis.window; });
  return writes;
}

test("posts the exact password-change contract with authorization and preserves password characters", async (t) => {
  const writes = authenticate(t);
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "https://katara.tawajood.com/api/auth/password-change");
    assert.equal(init.method, "POST");
    assert.equal(init.headers.Authorization, "Bearer test-password-change-token");
    assert.equal(init.headers["Content-Type"], "application/json");
    assert.equal(init.headers["Accept-Language"], "ar");
    assert.equal(init.cache, "no-store");
    assert.equal(init.credentials, "omit");
    assert.ok(init.signal instanceof AbortSignal);
    assert.deepEqual(JSON.parse(init.body), payload);
    return Response.json({ result: true, errNum: 200, message: "تم تغيير كلمة المرور بنجاح", data: [] });
  });
  assert.equal(await changePassword(payload, "ar"), "تم تغيير كلمة المرور بنجاح");
  assert.deepEqual(writes, []);
});

test("rejects empty old passwords, weak new passwords and mismatched confirmation before sending", async (t) => {
  authenticate(t);
  const fetchMock = t.mock.method(globalThis, "fetch", () => { throw new Error("Must not send invalid data"); });
  for (const invalid of [
    { ...payload, old_password: "" }, { ...payload, new_password: "Short1" },
    { ...payload, new_password: "lowercase1234" }, { ...payload, new_password_confirmation: "different" },
    { ...payload, new_password_confirmation: "" },
  ]) {
    assert.ok(Object.keys(validatePasswordChange(invalid, "en")).length);
    await assert.rejects(changePassword(invalid, "en"), PasswordChangeError);
  }
  assert.equal(fetchMock.mock.callCount(), 0);
});

test("requires a login token without sending an anonymous request", async (t) => {
  authenticate(t, null);
  const fetchMock = t.mock.method(globalThis, "fetch", () => { throw new Error("Must not call API"); });
  await assert.rejects(changePassword(payload, "en"), /sign in again/);
  assert.equal(fetchMock.mock.callCount(), 0);
});

test("returns specific field feedback for missing values, password requirements and mismatched confirmation", () => {
  const empty = { old_password: "", new_password: "", new_password_confirmation: "" };
  assert.deepEqual(validatePasswordChange(empty, "ar"), {
    old_password: ["أدخلي كلمة المرور الحالية."],
    new_password: ["أدخلي كلمة المرور الجديدة."],
    new_password_confirmation: ["أكّدي كلمة المرور الجديدة."],
  });
  assert.equal(validatePasswordChange({ ...payload, old_password: "   " }, "en").old_password[0], "Enter your current password.");
  const weak = validatePasswordChange({ ...payload, new_password: "short", new_password_confirmation: "different" }, "en");
  assert.deepEqual(weak.new_password, ["Use at least 10 characters.", "Include at least one uppercase letter."]);
  assert.deepEqual(weak.new_password_confirmation, ["Passwords do not match."]);
  assert.deepEqual(validatePasswordChange(payload, "ar"), {});
});

test("surfaces API validation and handles expired sessions, invalid responses and network failures", async (t) => {
  const writes = authenticate(t);
  t.mock.method(globalThis, "fetch", async () => Response.json({ result: false, message: "Incorrect password", errors: { old_password: ["Incorrect password"] } }, { status: 422 }));
  await assert.rejects(changePassword(payload, "en"), (error) => {
    assert.ok(error instanceof PasswordChangeError);
    assert.equal(error.message, "Incorrect password");
    assert.deepEqual(error.errors, { old_password: ["Incorrect password"] });
    return true;
  });
  for (const upstream of [
    () => Response.json({ result: false }, { status: 401 }),
    () => Response.json({ result: false }, { status: 200 }),
    () => new Response("Unavailable", { status: 503 }),
    () => { throw new TypeError("Offline"); },
  ]) {
    t.mock.method(globalThis, "fetch", upstream);
    await assert.rejects(changePassword(payload, "en"), PasswordChangeError);
  }
  assert.deepEqual(writes, []);
});
