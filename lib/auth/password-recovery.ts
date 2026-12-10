import { normalizeRegistrationErrors } from "./registration";
import type { RegistrationErrors } from "./types";

export type VerificationMethod = "email" | "sms" | "whatsapp";
export type RecoveryIdentity =
  | { method_verification_type: "email"; email: string }
  | { method_verification_type: "sms" | "whatsapp"; country_code: string; phone: string };
export type ResetPasswordPayload = RecoveryIdentity & {
  reset_token: string; password: string; password_confirmation: string;
};

export class PasswordRecoveryError extends Error {
  constructor(message: string, public errors: RegistrationErrors = {}) {
    super(message);
    this.name = "PasswordRecoveryError";
  }
}

export function validateRecoveryIdentity(identity: RecoveryIdentity, language: "ar" | "en"): RegistrationErrors {
  if (identity.method_verification_type === "email") {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identity.email.trim()) ? {} : { email: [language === "ar" ? "يرجى إدخال بريد إلكتروني صالح، مثل example@gmail.com." : "Enter a valid email address, such as example@gmail.com."] };
  }
  const errors: RegistrationErrors = {};
  if (!/^\+\d{1,4}$/.test(identity.country_code.trim())) errors.country_code = [language === "ar" ? "يرجى اختيار كود دولة صالح." : "Choose a valid country calling code."];
  if (!/^\d{5,15}$/.test(identity.phone.trim())) errors.phone = [identity.method_verification_type === "whatsapp"
    ? language === "ar" ? "يرجى إدخال رقم واتساب صالح." : "Enter a valid WhatsApp number."
    : language === "ar" ? "يرجى إدخال رقم هاتف صالح." : "Enter a valid phone number."];
  return errors;
}

async function recoveryRequest(path: string, identity: RecoveryIdentity, extra: Record<string, string>, language: "ar" | "en") {
  const fallback = language === "ar" ? "تعذر إكمال الطلب. حاولي مرة أخرى." : "Unable to complete the request. Please try again.";
  const errors = validateRecoveryIdentity(identity, language);
  if (Object.keys(errors).length) throw new PasswordRecoveryError(fallback, errors);
  // Explicitly serialize only the selected channel's identity fields.
  const contact = identity.method_verification_type === "email"
    ? { method_verification_type: identity.method_verification_type, email: identity.email.trim() }
    : { method_verification_type: identity.method_verification_type, country_code: identity.country_code.trim(), phone: identity.phone.trim() };
  const base = process.env.NEXT_PUBLIC_KATARA_API_BASE_URL ?? "https://katara.tawajood.com/api";
  let response: Response;
  try {
    response = await fetch(`${base.replace(/\/$/, "")}/auth/${path}`, {
      method: "POST", credentials: "omit", cache: "no-store",
      headers: { Accept: "application/json", "Content-Type": "application/json", "Accept-Language": language },
      body: JSON.stringify({ ...contact, ...extra }), signal: AbortSignal.timeout(15000),
    });
  } catch { throw new PasswordRecoveryError(fallback); }
  const body = await response.json().catch(() => null);
  if (!response.ok || body?.result !== true) {
    throw new PasswordRecoveryError(typeof body?.message === "string" ? body.message : fallback,
      normalizeRegistrationErrors(body?.errors ?? body?.data?.errors ?? body?.data));
  }
  return body;
}

export async function requestPasswordOtp(identity: RecoveryIdentity, language: "ar" | "en"): Promise<void> {
  await recoveryRequest("forget-password", identity, {}, language);
}

export async function verifyPasswordOtp(identity: RecoveryIdentity, otp: string, language: "ar" | "en"): Promise<string> {
  if (!/^\d{4}$/.test(otp)) throw new PasswordRecoveryError(language === "ar" ? "أدخلي رمز التحقق المكون من 4 أرقام." : "Enter the 4-digit verification code.");
  const body = await recoveryRequest("verify-otp", identity, { otp }, language);
  const token = body.data?.reset_token ?? body.reset_token;
  if (typeof token !== "string" || !token.trim()) {
    throw new PasswordRecoveryError(language === "ar" ? "لم يتم استلام رمز إعادة التعيين. حاولي مرة أخرى." : "No reset token was returned. Please try again.");
  }
  return token;
}

export async function resetPassword(payload: ResetPasswordPayload, language: "ar" | "en"): Promise<void> {
  const errors: RegistrationErrors = {};
  if (payload.password.length < 8 || !payload.password.trim()) errors.password = [language === "ar" ? "استخدمي 8 أحرف على الأقل." : "Use at least 8 characters."];
  if (!payload.password_confirmation || payload.password !== payload.password_confirmation) errors.password_confirmation = [language === "ar" ? "تأكيد كلمة المرور غير مطابق." : "Passwords do not match."];
  if (!payload.reset_token.trim()) errors.reset_token = [language === "ar" ? "تحققي من الرمز أولاً." : "Verify your code first."];
  if (Object.keys(errors).length) throw new PasswordRecoveryError(language === "ar" ? "راجعي البيانات المدخلة." : "Check the entered details.", errors);
  await recoveryRequest("reset-password", payload, {
    reset_token: payload.reset_token, password: payload.password, password_confirmation: payload.password_confirmation,
  }, language);
}
