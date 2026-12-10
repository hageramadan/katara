"use client";
import { useEffect, useState } from "react";
import type { ContactSettings } from "@/lib/settings/types";
import type { RegistrationUser } from "@/lib/auth/types";
import { useAuth } from "@/context/AuthContext";
import { useApp } from "@/context/AppContext";
import { getMemberProfile } from "@/lib/profile/api";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import PasswordSection from "./PasswordSection";
import NotificationsSection from "./NotificationsSection";
import AccountSection from "./AccountSection";

function contactDetails(email: string, phone = "", countryCode = ""): ContactSettings {
  return { email, phone: phone ? (phone.startsWith("+") ? phone : [countryCode, phone].filter(Boolean).join(" ")) : "" };
}

export default function SettingsContent() {
  const { user } = useAuth();
  const { lang } = useApp();
  return (
    <div className="flex flex-col gap-6">
      <PasswordSection />
      {user && (user.user_type === "member"
        ? <MemberNotifications key={`${user.id}:${lang}`} userId={user.id} />
        : <NotificationsSection contact={contactDetails(user.email, user.phone, user.country_code)} />)}
      <AccountSection />
    </div>
  );
}

function MemberNotifications({ userId }: { userId: RegistrationUser["id"] }) {
  const { lang } = useApp();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{ attempt: number; contact?: ContactSettings; error?: string } | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    getMemberProfile(lang, controller.signal).then((profile) => {
      if (String(profile.id) !== String(userId)) throw new Error(lang === "ar" ? "يرجى تسجيل الدخول مرة أخرى." : "Please sign in again.");
      if (!controller.signal.aborted) {
        const { email, phone, country_code } = profile.values;
        setState({ attempt, contact: contactDetails(email, phone, country_code) });
      }
    }).catch(() => {
      if (!controller.signal.aborted) setState({ attempt, error: lang === "ar" ? "تعذر تحميل بيانات التواصل." : "Unable to load contact information." });
    });
    return () => controller.abort();
  }, [userId, lang, attempt]);

  if (state?.attempt !== attempt) return <div aria-busy="true" className="flex min-h-48 items-center justify-center rounded-2xl border border-[#DCE3EC] bg-white"><LoadingSpinner label={lang === "ar" ? "جارٍ تحميل بيانات التواصل" : "Loading contact information"} /></div>;
  if (!state.contact) return <div className="rounded-2xl border border-[#DCE3EC] bg-white p-6"><p role="alert">{state.error}</p><button type="button" className="mt-3 rounded-xl bg-primary px-4 py-2 text-white" onClick={() => setAttempt((value) => value + 1)}>{lang === "ar" ? "إعادة المحاولة" : "Try again"}</button></div>;
  return <NotificationsSection contact={state.contact} />;
}
