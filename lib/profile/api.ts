import { readStoredAuthToken } from "@/lib/auth/storage";
import { normalizeRegistrationErrors } from "@/lib/auth/registration";
import type { RegistrationErrors } from "@/lib/auth/types";

export type PersonalInfoValues = {
  first_name: string; last_name: string; country_id: string; date_of_birth: string;
  gender: string; country_code: string; phone: string; email: string;
  passport_number: string; passport_expiry_date: string;
  national_id_number: string; national_id_expiry_date: string;
};
export type MemberProfile = { id: string | number; nationalityName: string; values: PersonalInfoValues };

export class ProfileApiError extends Error {
  constructor(message: string, public errors: RegistrationErrors = {}) {
    super(message);
    this.name = "ProfileApiError";
  }
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid profile response");
  return value as Record<string, unknown>;
}
function text(value: unknown): string {
  if (value == null) return "";
  if (typeof value !== "string") throw new Error("Invalid profile field");
  return value;
}

export function parseMemberProfile(value: unknown): MemberProfile {
  const data = record(value);
  if (!["number", "string"].includes(typeof data.id) || data.user_type !== "member") throw new Error("Invalid member profile");
  const details = record(data.personal_details);
  const contact = record(data.contact_info);
  const nationality = details.nationality == null ? {} : record(details.nationality);
  if (nationality.id != null && !["number", "string"].includes(typeof nationality.id)) throw new Error("Invalid nationality");
  const documents = data.travel_documents == null ? {} : record(data.travel_documents);
  const passport = documents.passport == null ? {} : record(documents.passport);
  const nationalId = documents.national_id == null ? {} : record(documents.national_id);
  return {
    id: data.id as string | number, nationalityName: text(nationality.name),
    values: {
      first_name: text(details.first_name), last_name: text(details.last_name),
      country_id: nationality.id == null ? "" : String(nationality.id),
      date_of_birth: text(details.date_of_birth), gender: text(details.gender),
      country_code: text(contact.country_code), phone: text(contact.phone), email: text(contact.email),
      passport_number: text(passport.number), passport_expiry_date: text(passport.expiry_date),
      national_id_number: text(nationalId.number), national_id_expiry_date: text(nationalId.expiry_date),
    },
  };
}

export function buildProfileUpdate(values: PersonalInfoValues) {
  const payload: Record<string, string | number | null> = {};
  for (const key of Object.keys(values) as (keyof PersonalInfoValues)[]) {
    payload[key] = key === "country_id" && /^\d+$/.test(values[key])
      ? Number(values[key]) : values[key] || null;
  }
  return payload;
}

async function requestProfile(language: "ar" | "en", init: RequestInit = {}) {
  const token = readStoredAuthToken();
  const fallback = language === "ar" ? "تعذر تحميل أو حفظ البيانات الشخصية. حاولي مرة أخرى." : "Unable to load or save personal information. Please try again.";
  if (!token) throw new ProfileApiError(language === "ar" ? "يرجى تسجيل الدخول مرة أخرى." : "Please sign in again.");
  const baseUrl = process.env.NEXT_PUBLIC_KATARA_API_BASE_URL ?? "https://katara.tawajood.com/api";
  let response: Response;
  try {
    response = await fetch(`${baseUrl.replace(/\/$/, "")}/member/profile`, {
      ...init, credentials: "omit", cache: "no-store",
      headers: { Accept: "application/json", "Accept-Language": language, Authorization: `Bearer ${token}`,
        ...(init.body ? { "Content-Type": "application/json" } : {}) },
      signal: init.signal ? AbortSignal.any([init.signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
    });
  } catch (error) {
    if (init.signal?.aborted) throw error;
    throw new ProfileApiError(fallback);
  }
  const body = await response.json().catch(() => null);
  if (!response.ok || body?.result !== true) {
    throw new ProfileApiError(typeof body?.message === "string" ? body.message : fallback,
      normalizeRegistrationErrors(body?.errors ?? body?.data?.errors ?? body?.data));
  }
  return body;
}

export async function getMemberProfile(language: "ar" | "en", signal?: AbortSignal): Promise<MemberProfile> {
  const body = await requestProfile(language, { method: "GET", signal });
  try { return parseMemberProfile(body.data); }
  catch { throw new ProfileApiError(language === "ar" ? "تعذر قراءة بيانات الملف الشخصي." : "Unable to read profile information."); }
}

export async function updateMemberProfile(payload: Record<string, string | number | null>, language: "ar" | "en") {
  await requestProfile(language, { method: "POST", body: JSON.stringify({ ...payload, _method: "put" }) });
}
