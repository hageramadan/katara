import assert from "node:assert/strict";
import test from "node:test";
import { loadProjectModule } from "./helpers/load-project-module.mjs";

const { requestPasswordOtp, verifyPasswordOtp, resetPassword, PasswordRecoveryError } = loadProjectModule("lib/auth/password-recovery.ts");
const identities = [
  { method_verification_type: "email", email: "member@example.com" },
  { method_verification_type: "sms", country_code: "+966", phone: "501234567" },
  { method_verification_type: "whatsapp", country_code: "+966", phone: "051234567" },
];

for (const identity of identities) {
  test(`password recovery preserves the ${identity.method_verification_type} identity across all three endpoints`, async (t) => {
    const requests = [];
    t.mock.method(globalThis, "fetch", async (url, init) => {
      requests.push({ url, body: JSON.parse(init.body) });
      assert.equal(init.method, "POST");
      assert.equal(init.credentials, "omit");
      assert.equal(init.cache, "no-store");
      assert.equal(init.headers["Content-Type"], "application/json");
      assert.equal(init.headers["Accept-Language"], "ar");
      assert.equal(init.headers.Authorization, undefined);
      assert.ok(init.signal instanceof AbortSignal);
      return Response.json({ result: true, data: { reset_token: "verified-reset-token" } });
    });
    await requestPasswordOtp(identity, "ar");
    const token = await verifyPasswordOtp(identity, "0123", "ar");
    assert.equal(token, "verified-reset-token");
    const password = " New+&=password123 ";
    await resetPassword({ ...identity, reset_token: token, password, password_confirmation: password }, "ar");
    assert.deepEqual(requests, [
      { url: "https://katara.tawajood.com/api/auth/forget-password", body: identity },
      { url: "https://katara.tawajood.com/api/auth/verify-otp", body: { ...identity, otp: "0123" } },
      { url: "https://katara.tawajood.com/api/auth/reset-password", body: { ...identity, reset_token: token, password, password_confirmation: password } },
    ]);
  });
}

test("invalid contacts, OTPs, missing tokens and password mismatches never send requests", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", () => { throw new Error("Should not send"); });
  for (const identity of [
    { method_verification_type: "email", email: "invalid" },
    { method_verification_type: "sms", country_code: "", phone: "123" },
  ]) await assert.rejects(requestPasswordOtp(identity, "en"), PasswordRecoveryError);
  await assert.rejects(verifyPasswordOtp(identities[0], "12x4", "en"), PasswordRecoveryError);
  await assert.rejects(resetPassword({ ...identities[0], reset_token: "", password: "Password123", password_confirmation: "Password123" }, "en"), PasswordRecoveryError);
  await assert.rejects(resetPassword({ ...identities[0], reset_token: "token", password: "Password123", password_confirmation: "mismatch" }, "en"), PasswordRecoveryError);
  assert.equal(fetchMock.mock.callCount(), 0);
});

test("verification requires a nonempty reset token and supports a top-level reset_token", async (t) => {
  for (const data of [{}, { reset_token: "" }, { reset_token: 123 }]) {
    t.mock.method(globalThis, "fetch", async () => Response.json({ result: true, data }));
    await assert.rejects(verifyPasswordOtp(identities[0], "1234", "en"), /No reset token/);
  }
  t.mock.method(globalThis, "fetch", async () => Response.json({ result: true, reset_token: "top-level-token" }));
  assert.equal(await verifyPasswordOtp(identities[0], "1234", "en"), "top-level-token");
});

test("surfaces API validation and rejects expired OTPs, invalid responses and network failures", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ result: false, message: "Expired OTP", errors: { otp: ["Request a new code"] } }, { status: 422 }));
  await assert.rejects(verifyPasswordOtp(identities[0], "1234", "en"), (error) => {
    assert.equal(error.message, "Expired OTP");
    assert.deepEqual(error.errors, { otp: ["Request a new code"] });
    return true;
  });
  for (const upstream of [
    () => Response.json({ result: false }),
    () => new Response("Unavailable", { status: 503 }),
    () => { throw new TypeError("Offline"); },
  ]) {
    t.mock.method(globalThis, "fetch", upstream);
    await assert.rejects(requestPasswordOtp(identities[1], "ar"), PasswordRecoveryError);
  }
});
