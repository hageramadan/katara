"use client";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import type { RegistrationUser } from "@/lib/auth/types";
import toast from "react-hot-toast";
import FloatingLabelInput from "@/components/auth/common/FloatingLabelInput";
import FloatingLabelDate from "@/components/auth/common/FloatingLabelDate";
import FloatingLabelPhone from "@/components/auth/common/FloatingLabelPhone";
import { MdVpnKey } from "react-icons/md";
import Link from "next/link";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import SelectField from "@/components/auth/common/SelectField";
import { useRegistrationFields } from "@/lib/auth/use-registration-fields";
import { buildProfileUpdate, getMemberProfile, updateMemberProfile, ProfileApiError, type MemberProfile } from "@/lib/profile/api";
import type { RegistrationErrors } from "@/lib/auth/types";

export default function PersonalInfoPage() {
  const { user } = useAuth();
  const { lang } = useApp();
  if (!user) return null;
  if (user.user_type !== "member") return <p role="status" className="rounded-2xl bg-white p-6">{lang === "ar" ? "المعلومات الشخصية متاحة حاليًا لحسابات الأعضاء فقط." : "Personal information is currently available for member accounts only."}</p>;
  return <PersonalInfoLoader key={`${user.id}:${lang}`} user={user} />;
}

function PersonalInfoLoader({ user }: { user: RegistrationUser }) {
  const { lang } = useApp();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{ attempt: number; profile?: MemberProfile; error?: string } | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    getMemberProfile(lang, controller.signal).then((profile) => {
      if (String(profile.id) !== String(user.id)) throw new ProfileApiError(lang === "ar" ? "يرجى تسجيل الدخول مرة أخرى." : "Please sign in again.");
      if (!controller.signal.aborted) setState({ attempt, profile });
    }).catch((error) => {
      if (!controller.signal.aborted) setState({ attempt, error: error instanceof Error ? error.message : (lang === "ar" ? "تعذر تحميل البيانات." : "Unable to load information.") });
    });
    return () => controller.abort();
  }, [lang, user.id, attempt]);
  if (state?.attempt !== attempt) return <div className="flex min-h-64 items-center justify-center rounded-2xl bg-white" aria-busy="true"><LoadingSpinner label={lang === "ar" ? "جارٍ تحميل بياناتك الشخصية" : "Loading your personal information"} /></div>;
  if (!state.profile) return <div className="rounded-2xl border border-red-200 bg-white p-6"><p role="alert">{state.error}</p><button type="button" className="mt-4 rounded-xl bg-primary px-5 py-3 text-white" onClick={() => setAttempt((value) => value + 1)}>{lang === "ar" ? "إعادة المحاولة" : "Try again"}</button></div>;
  return <PersonalInfoForm user={user} profile={state.profile} />;
}

function PersonalInfoForm({ user, profile }: { user: RegistrationUser; profile: MemberProfile }) {
  const { lang } = useApp();
  const { setAuthenticatedUser } = useAuth();
  const { fields, status: countriesStatus, retry: retryCountries } = useRegistrationFields("member", lang);
  const currentCountry = profile.values.country_id;
  const countryOptions = (fields.find((field) => field.key === "country_id")?.options ?? []).map((option) => ({
    value: String(option.value),
    label: String(option.value) === currentCountry && profile.nationalityName ? profile.nationalityName : option.label,
  }));
  if (currentCountry && !countryOptions.some((option) => option.value === currentCountry)) countryOptions.unshift({ value: currentCountry, label: profile.nationalityName || currentCountry });
  const [original, setOriginal] = useState(profile.values);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [message, setMessage] = useState("");
  const feedback = useRef<HTMLDivElement>(null);
  const saveLock = useRef(false);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  const [lastName, setLastName] = useState(profile.values.last_name);
  const [firstName, setFirstName] = useState(profile.values.first_name);
  const [birthDate, setBirthDate] = useState(profile.values.date_of_birth);
  const [nationality, setNationality] = useState(profile.values.country_id);
  const [gender, setGender] = useState(profile.values.gender);

  const [phone, setPhone] = useState(profile.values.phone);
  const [phoneCode, setPhoneCode] = useState(profile.values.country_code);
  const [email, setEmail] = useState(profile.values.email);

  const [passportNumber, setPassportNumber] = useState(profile.values.passport_number);
  const [passportExpiry, setPassportExpiry] = useState(profile.values.passport_expiry_date);
  const [idNumber, setIdNumber] = useState(profile.values.national_id_number);
  const [idExpiry, setIdExpiry] = useState(profile.values.national_id_expiry_date);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saveLock.current) return;
    const values = { first_name: firstName.trim(), last_name: lastName.trim(), country_id: nationality,
      date_of_birth: birthDate, gender, country_code: phoneCode, phone: phone.replace(/\s/g, ""), email: email.trim(),
      passport_number: passportNumber.trim(), passport_expiry_date: passportExpiry,
      national_id_number: idNumber.trim(), national_id_expiry_date: idExpiry };
    const hasChanges = (Object.keys(values) as (keyof typeof values)[]).some((key) => values[key] !== original[key]);
    if (!hasChanges) { toast(lang === "ar" ? "لا توجد تغييرات للحفظ." : "No changes to save."); return; }
    const payload = buildProfileUpdate(values);
    saveLock.current = true;
    setSaving(true); setErrors({}); setMessage("");
    try {
      await updateMemberProfile(payload, lang);
      if (!mounted.current) return;
      setOriginal(values);
      setAuthenticatedUser({ ...user, display_name: `${values.first_name} ${values.last_name}`.trim(),
        email: values.email, phone: values.phone, country_code: values.country_code });
      toast.success(lang === "ar" ? "تم حفظ البيانات الشخصية بنجاح." : "Personal information saved successfully.");
    } catch (error) {
      if (!mounted.current) return;
      setErrors(error instanceof ProfileApiError ? error.errors : {});
      setMessage(error instanceof Error ? error.message : (lang === "ar" ? "تعذر حفظ البيانات." : "Unable to save information."));
      requestAnimationFrame(() => feedback.current?.focus());
    } finally {
      saveLock.current = false;
      if (mounted.current) setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      noValidate
      aria-busy={saving}
      className="bg-white rounded-2xl shadow-sm border border-[#DCE3EC] overflow-hidden"
    >
      <fieldset disabled={saving} className="min-w-0">
      {(message || Object.keys(errors).length > 0) && <div ref={feedback} role="alert" tabIndex={-1} className="m-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 outline-none focus:ring-2 focus:ring-red-300">
        {message && <p>{message}</p>}
        {Object.entries(errors).map(([key, messages]) => <p key={key}>{messages.join(" ")}</p>)}
      </div>}
      {/* Header */}
      <div className="p-6 md:p-8 border-b border-[#DCE3EC]">
        <h1 className="text-lg md:text-xl font-bold text-[#0D0D0D] mb-2 lg:mb-4">
          {lang === "ar" ? "البيانات الشخصية" : "Personal Information"}
        </h1>
        {/* <p className="text-xs md:text-sm text-[#6F7E89]">
          {lang === "ar" ? "إدارة بياناتك الشخصية ومعلومات الاتصال" : "Manage your personal info"}
        </p> */}
      </div>

      {/* Section 1: Personal Details */}
      <div className="p-6 md:p-8 border-b border-[#DCE3EC]">
        <h2 className="text-base md:text-lg font-bold text-[#0D0D0D] mb-1 lg:mb-3">
          {lang === "ar" ? "تفاصيل شخصية" : "Personal Details"}
        </h2>
        <p className="text-[11px] md:text-xs text-[#A4A4A4] leading-relaxed mb-5">
          <span className="text-[#D1454A] font-bold">*</span>{" "}
          {lang === "ar" ?"جميع الحقول إلزامية. أدخل الأسماء تماما كما هي مسجلة في جواز سفرك/ بطاقتك وذلك لتفادي أي عقبات أثناء تسجيل الدخول.": "All fields are mandatory. Please enter your names exactly as they appear on your passport or ID card to avoid any issues during the check-in process."}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-7">
          
          <FloatingLabelInput
            label={lang === "ar" ? "الإسم الأول" : "First Name"}
            error={errors.first_name?.join(" ")}
            required
            value={firstName}
            onChange={setFirstName}
          />
          <FloatingLabelInput
            label={lang === "ar" ? "اسم العائلة" : "Last Name"}
            error={errors.last_name?.join(" ")}
            required
            value={lastName}
            onChange={setLastName}
          />
          <SelectField
            label={lang === "ar" ? "الجنسية" : "Nationality"}
            floatingLabel
            required
            name="country_id"
            options={countryOptions}
            error={errors.country_id?.join(" ")}
            value={nationality}
            onChange={setNationality}
          />
           <FloatingLabelDate
            label={lang === "ar" ? "تاريخ الميلاد" : "Birth Date"}
            error={errors.date_of_birth?.join(" ")}
            required
            value={birthDate}
            onChange={setBirthDate}
          />
        </div>

        {countriesStatus === "error" && <p className="mt-2 text-xs text-red-700">{lang === "ar" ? "تعذر تحميل خيارات الجنسية." : "Unable to load nationality options."} <button type="button" onClick={retryCountries} className="underline">{lang === "ar" ? "إعادة المحاولة" : "Try again"}</button></p>}

        {/* Gender */}
        <div className="mt-4 lg:mt-6">
          <label className="block text-sm md:text-base font-semibold text-[#0D0D0D] mb-2 lg:mb-5">
            {lang === "ar" ? "الجنس" : "Gender"}
            <span className="text-[#D1454A] font-bold ms-1">*</span>
          </label>
          <div className="flex items-center gap-6">
            {[
              { value: "female", ar: "أنثى", en: "Female" },
              { value: "male", ar: "ذكر", en: "Male" },
            ].map((g) => {
              const active = gender === g.value;
              return (
                <label key={g.value} className="flex items-center gap-2 cursor-pointer select-none">
                  <input type="radio" name="gender" value={g.value} checked={active} onChange={() => setGender(g.value)} className="sr-only" />
                  <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition ${active ? "border-[#0D154B] bg-[#0D154B]" : "border-gray-300 bg-white"}`}>
                    {active && <span className="w-2 h-2 rounded-full bg-white" />}
                  </span>
                  <span className="text-sm md:text-base text-[#172B35] font-medium">
                    {lang === "ar" ? g.ar : g.en}
                  </span>
                </label>
              );
            })}
          </div>
          {errors.gender && <p className="mt-2 text-xs text-red-700">{errors.gender.join(" ")}</p>}
        </div>
      </div>

      {/* Section 2: Contact */}
      <div className="p-6 md:p-8 border-b border-[#DCE3EC]">
        <h2 className="text-base md:text-lg font-bold text-[#0D0D0D] mb-1 lg:mb-3">
          {lang === "ar" ? "معلومات الاتصال" : "Contact Information"}
        </h2>
        <p className="text-[11px] md:text-xs text-[#A4A4A4] leading-relaxed mb-5">
          {lang === "ar" ? "قم بملء معلومات الاتصال الخاصة بك لتجربة حجز أكثر سلاسة." : "Fill in your contact information for a smoother booking experience."}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-1 gap-6 mt-3 lg:mt-6">
          <FloatingLabelPhone
            label={lang === "ar" ? "رقم الهاتف" : "Phone Number"}
            required
            value={phone}
            dialCode={phoneCode}
            onValueChange={setPhone}
            onDialCodeChange={setPhoneCode}
          />
          {(errors.phone || errors.country_code) && <p className="text-xs text-red-700">{[...(errors.country_code ?? []), ...(errors.phone ?? [])].join(" ")}</p>}
          <FloatingLabelInput
            label={lang === "ar" ? "البريد الإلكتروني" : "Email"}
            error={errors.email?.join(" ")}
            required
            type="email"
            value={email}
            onChange={setEmail}
          />
        </div>
      </div>

      {/* Section 3: Travel Documents */}
      <div className="p-6 md:p-8 border-b border-[#DCE3EC]">
        <h2 className="text-base md:text-lg font-bold text-[#0D0D0D] mb-1 lg:mb-3">
          {lang === "ar" ? "ملفات السفر" : "Travel Documents"}
        </h2>
        <p className="text-[11px] md:text-xs text-[#A4A4A4] leading-relaxed mb-5">
          {lang === "ar" ? "يرجى التأكد من أنك تحمل وثائق صحيحة وصالحة. (اختياري)" : "Please ensure valid documents. (Optional)"}
        </p>

        <h3 className="text-sm md:text-lg font-bold text-[#172B35] mb-3 flex items-center gap-2">
          
          {lang === "ar" ? "جواز السفر" : "Passport"}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <FloatingLabelInput
            label={lang === "ar" ? "رقم جواز السفر" : "Passport Number"}
            error={errors.passport_number?.join(" ")}
            value={passportNumber}
            onChange={setPassportNumber}
          />
          <FloatingLabelDate
            label={lang === "ar" ? "تاريخ انتهاء الصلاحية" : "Expiry Date"}
            value={passportExpiry}
            error={errors.passport_expiry_date?.join(" ")}
            onChange={setPassportExpiry}
          />
        </div>

        <h3 className="text-sm md:text-lg font-bold text-[#172B35] mb-3 flex items-center gap-2">
          
          {lang === "ar" ? "الهوية الوطنية" : "National ID"}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FloatingLabelInput
            label={lang === "ar" ? "رقم الهوية الوطنية" : "National ID Number"}
            error={errors.national_id_number?.join(" ")}
            value={idNumber}
            onChange={setIdNumber}
          />
          <FloatingLabelDate
            label={lang === "ar" ? "تاريخ انتهاء الصلاحية" : "Expiry Date"}
            value={idExpiry}
            error={errors.national_id_expiry_date?.join(" ")}
            onChange={setIdExpiry}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="p-6 md:p-8 bg-[#FAFCFE] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <Link
          href="/profile/settings#password-change"
          className="inline-flex cursor-pointer items-center justify-center gap-2 border-2 border-[#0D154B] text-[#0D154B] font-semibold text-sm md:text-base px-6 py-3 rounded-xl hover:bg-[#0D154B] hover:text-white transition"
        >
          <MdVpnKey className="text-2xl" />
          {lang === "ar" ? "تغيير كلمة المرور" : "Change Password"}
        </Link>
        <button
          type="submit"
          className="inline-flex items-center cursor-pointer justify-center gap-2 bg-[#0D154B] text-white font-bold text-sm md:text-base px-10 py-3 rounded-xl hover:opacity-90 active:scale-[0.99] transition"
        >
          {saving ? <LoadingSpinner size="sm" className="text-white" label={lang === "ar" ? "جارٍ الحفظ" : "Saving"} /> : (lang === "ar" ? "حفظ" : "Save")}
        </button>
      </div>
      </fieldset>
    </form>
  );
}
