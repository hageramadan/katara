import { readStoredAuthToken } from "./storage";
import { normalizeRegistrationErrors } from "./registration";
import type { RegistrationErrors } from "./types";

export type PasswordChangePayload = {
  old_password: string;
  new_password: string;
  new_password_confirmation: string;
};

export class PasswordChangeError extends Error {
  constructor(message: string, public errors: RegistrationErrors = {}) {
    super(message);
    this.name = "PasswordChangeError";
  }
}

export function validatePasswordChange(payload: PasswordChangePayload, language: "ar" | "en"): RegistrationErrors {
  const errors: RegistrationErrors = {};
  if (!payload.old_password.trim()) errors.old_password = [language === "ar" ? "أدخلي كلمة المرور الحالية." : "Enter your current password."];
  if (!payload.new_password.trim()) {
    errors.new_password = [language === "ar" ? "أدخلي كلمة المرور الجديدة." : "Enter your new password."];
  } else {
    const requirements: string[] = [];
    if (payload.new_password.length < 10) requirements.push(language === "ar" ? "كلمة المرور يجب ألا تقل عن 10 أحرف." : "Use at least 10 characters.");
    if (!/[A-Z]/.test(payload.new_password)) requirements.push(language === "ar" ? "كلمة المرور يجب أن تحتوي على حرف إنجليزي كبير واحد على الأقل." : "Include at least one uppercase letter.");
    if (requirements.length) errors.new_password = requirements;
  }
  if (!payload.new_password_confirmation) {
    errors.new_password_confirmation = [language === "ar" ? "أكّدي كلمة المرور الجديدة." : "Confirm your new password."];
  } else if (payload.new_password_confirmation !== payload.new_password) {
    errors.new_password_confirmation = [language === "ar" ? "تأكيد كلمة المرور غير مطابق." : "Passwords do not match."];
  }
  return errors;
}

export async function changePassword(payload: PasswordChangePayload, language: "ar" | "en"): Promise<string> {
  const fallback = language === "ar" ? "تعذر تغيير كلمة المرور. حاولي مرة أخرى." : "Unable to change your password. Please try again.";
  const errors = validatePasswordChange(payload, language);
  if (Object.keys(errors).length) throw new PasswordChangeError(fallback, errors);
  const token = readStoredAuthToken();
  if (!token) throw new PasswordChangeError(language === "ar" ? "يرجى تسجيل الدخول مرة أخرى." : "Please sign in again.");
  const baseUrl = process.env.NEXT_PUBLIC_KATARA_API_BASE_URL ?? "https://katara.tawajood.com/api";
  let response: Response;
  try {
    response = await fetch(`${baseUrl.replace(/\/$/, "")}/auth/password-change`, {
      method: "POST", credentials: "omit", cache: "no-store",
      headers: { Accept: "application/json", "Content-Type": "application/json", "Accept-Language": language, Authorization: `Bearer ${token}` },
      body: JSON.stringify({ old_password: payload.old_password, new_password: payload.new_password,
        new_password_confirmation: payload.new_password_confirmation }),
      signal: AbortSignal.timeout(15000),
    });
  } catch { throw new PasswordChangeError(fallback); }
  const body = await response.json().catch(() => null);
  if (!response.ok || body?.result !== true) {
    throw new PasswordChangeError(typeof body?.message === "string" ? body.message : fallback,
      normalizeRegistrationErrors(body?.errors ?? body?.data?.errors ?? body?.data));
  }
  return typeof body.message === "string" ? body.message : (language === "ar" ? "تم تغيير كلمة المرور بنجاح." : "Password changed successfully.");
}
