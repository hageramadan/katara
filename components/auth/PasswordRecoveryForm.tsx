"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FiArrowLeft, FiArrowRight, FiCheck, FiLock, FiShield } from "react-icons/fi";
import { useApp } from "@/context/AppContext";
import PhoneInput from "./common/PhoneInput";
import PasswordField from "./common/PasswordField";
import RecoveryOtpInput from "./RecoveryOtpInput";
import { PasswordRecoveryError, requestPasswordOtp, verifyPasswordOtp, resetPassword, type RecoveryIdentity, type VerificationMethod } from "@/lib/auth/password-recovery";
import type { RegistrationErrors } from "@/lib/auth/types";

type Step = "contact" | "sent" | "verify" | "verified" | "reset" | "done";

export default function PasswordRecoveryForm() {
  const { lang, dir } = useApp();
  const ar = lang === "ar";
  const [step, setStep] = useState<Step>("contact");
  const [method, setMethod] = useState<VerificationMethod>("sms");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [countryCode, setCountryCode] = useState("+965");
  const [identity, setIdentity] = useState<RecoveryIdentity | null>(null);
  const [otp, setOtp] = useState("");
  // Tokens stay in this mounted flow only, never in URLs or browser storage.
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [resendAt, setResendAt] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [notice, setNotice] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const otpStep = step === "verify" || step === "verified";
  const insetCard = step === "sent" || otpStep;

  useEffect(() => { heading.current?.focus(); }, [step]);
  useEffect(() => {
    if (step !== "verify" && step !== "sent") return;
    const update = () => setRemaining(Math.max(0, Math.ceil((resendAt - Date.now()) / 1000)));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [resendAt, step]);

  function clearErrors() { setError(""); setErrors({}); }
  function editContact() {
    setStep("contact"); setIdentity(null); setOtp(""); setResetToken("");
    setPassword(""); setConfirmation(""); setNotice(""); clearErrors();
  }
  async function perform(action: () => Promise<void>) {
    if (pending.current) return;
    pending.current = true; setBusy(true); clearErrors(); setNotice("");
    try { await action(); }
    catch (failure) {
      setError(failure instanceof Error ? failure.message : ar ? "تعذر إكمال الطلب." : "Unable to complete the request.");
      if (failure instanceof PasswordRecoveryError) setErrors(failure.errors);
    } finally { pending.current = false; setBusy(false); }
  }
  function startCooldown() { setResendAt(Date.now() + 45000); setRemaining(45); }
  function resend() {
    if (!identity || Date.now() < resendAt) return;
    void perform(async () => {
      await requestPasswordOtp(identity, lang);
      setOtp(""); startCooldown();
      setNotice(ar ? "تم إرسال رمز تحقق جديد." : "A new verification code has been sent.");
    });
  }
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void perform(async () => {
      if (step === "contact") {
        const contact: RecoveryIdentity = method === "email"
          ? { method_verification_type: "email", email: email.trim() }
          : { method_verification_type: method, country_code: countryCode, phone: phone.trim() };
        await requestPasswordOtp(contact, lang);
        setIdentity(contact); setOtp(""); startCooldown(); setStep("sent");
      } else if (step === "verify" && identity) {
        const token = await verifyPasswordOtp(identity, otp, lang);
        setResetToken(token); setStep("verified");
      } else if (step === "reset" && identity) {
        await resetPassword({ ...identity, reset_token: resetToken, password, password_confirmation: confirmation }, lang);
        setResetToken(""); setPassword(""); setConfirmation(""); setIdentity(null); setOtp(""); setStep("done");
      }
    });
  }
  const contactLabel = method === "email" ? ar ? "البريد الإلكتروني" : "Email address"
    : method === "whatsapp" ? ar ? "رقم الواتساب" : "WhatsApp number" : ar ? "رقم الهاتف" : "Phone number";
  const contactValue = identity ? identity.method_verification_type === "email" ? identity.email : `${identity.country_code}-${identity.phone}` : "";
  const maskedContact = identity?.method_verification_type === "email"
    ? `${identity.email.split("@")[0].slice(0, 4)}••••@${identity.email.split("@")[1]}`
    : identity ? `${identity.country_code} ••••${identity.phone.slice(-3)}` : "";
  const fieldError = (field: string) => errors[field]?.join(" ");
  const contactInvalid = Boolean(errors.email || errors.phone || errors.country_code);
  const otpInvalid = step === "verify" && Boolean(error);
  const inputClass = `h-[48px] min-w-0 w-full rounded-lg border px-3 text-start text-[16px] outline-none placeholder:text-[#B4CADF] focus:ring-2 focus:ring-[#50B9C4]/20 ${errors.email ? "border-red-500 bg-[#FFF7F7]" : "border-[#E1E9F0] bg-[#FAFCFE] focus:border-[#50B9C4]"}`;
  const buttonClass = "flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#50B9C4] px-4 py-3 text-base font-bold transition hover:bg-[#43aab5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163B45] disabled:cursor-not-allowed disabled:bg-[#E4E5E9] disabled:text-[#8B91A0]";
  const resendButton = <button type="button" disabled={busy || remaining > 0} onClick={resend} className="min-h-[44px] text-sm text-[#777AF0] disabled:text-[#8B91A0]">{remaining > 0 ? <>{ar ? "إعادة إرسال الرمز" : "Resend code"} <bdi>{`${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`}</bdi></> : ar ? "إعادة الإرسال" : "Resend code"}</button>;
  const errorBlock = error && <div id="recovery-error" role="alert" className="wrap-break-word text-center text-sm leading-6 text-[#DF231C]">
    <p>{error}</p>
    {Object.entries(errors).filter(([key]) => !["email", "phone", "country_code", "password", "password_confirmation"].includes(key)).map(([key, messages]) => <p key={key}>{messages.join(" ")}</p>)}
  </div>;

  return (
    <main dir={dir} className="relative flex min-w-0 flex-1 items-start justify-center px-3 py-6 sm:items-center sm:px-0 sm:py-9">
      <section aria-labelledby="recovery-title" className={`flex min-w-0 w-full max-w-[1000px] sm:min-h-[394px] items-center justify-center rounded-2xl bg-white text-[#163B45] sm:w-[78%] ${insetCard ? "px-4 py-7 sm:py-6" : "px-4 py-8 sm:px-0 sm:py-12"}`}>
        <div className={`mx-auto min-w-0 w-full ${otpStep ? "max-w-[420px] sm:rounded-[22px] sm:border sm:border-[#E6E9EF] sm:px-9 sm:py-9 sm:shadow-[0_5px_18px_#0000000d]" : step === "sent" ? "max-w-[460px] sm:rounded-[22px] sm:px-6 sm:py-7 sm:shadow-[0_6px_20px_#0000001a]" : "max-w-[720px] sm:w-[72%]"}`}>
          {step === "contact" && <div role="group" aria-label={ar ? "طريقة التحقق" : "Verification method"} className="mx-auto mb-4 grid w-full max-w-[360px] grid-cols-3 rounded-full sm:mb-2 sm:flex sm:w-fit bg-[#E3F2F5] p-[3px]">
            {([
              { value: "sms", label: ar ? "رسالة قصيرة" : "SMS" },
              { value: "whatsapp", label: ar ? "واتساب" : "WhatsApp" },
              { value: "email", label: ar ? "عبر الإيميل" : "Email" },
            ] as const).map((option) => <button key={option.value} type="button" aria-pressed={method === option.value} disabled={busy} onClick={() => { setMethod(option.value); clearErrors(); }} className={`min-h-[44px] min-w-0 rounded-full px-1.5 py-2 text-[13px] leading-5 sm:px-3 sm:text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#50B9C4] disabled:opacity-60 ${method === option.value ? "bg-white font-bold text-[#163B45]" : "text-[#84939F] hover:text-[#163B45]"}`}>{option.label}</button>)}
          </div>}
          {(step === "sent" || step === "done") && <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-[#DAFCE7] text-[#007737]"><FiCheck className="size-9" strokeWidth={2.5} aria-hidden="true" /></div>}
          {otpStep && <div className="relative mx-auto mb-6 size-12 text-[#83B89B]" aria-hidden="true"><FiShield className="size-12" strokeWidth={1.3} /><FiLock className="absolute start-3.5 top-3.5 size-5 text-[#007737]" strokeWidth={2} /></div>}
          <h1 id="recovery-title" ref={heading} tabIndex={-1} className={`wrap-break-word text-center font-extrabold leading-8 outline-none ${step === "done" ? "text-2xl text-[#4D2B88] sm:text-[28px]" : otpStep || step === "sent" ? "text-xl" : "text-2xl sm:text-[28px]"}`}>
            {step === "contact" ? ar ? "هل نسيت كلمة المرور؟" : "Forgot your password?"
              : step === "sent" ? ar ? "تم إرسال رمز التحقق" : "Verification code sent"
              : otpStep ? ar ? "أدخل رمز التحقق الخاص بك" : "Enter your verification code"
              : step === "reset" ? ar ? "إنشاء كلمة مرور جديدة" : "Create a new password"
              : ar ? "تم تغيير كلمة المرور بنجاح" : "Password changed successfully"}
          </h1>
          <p className={`text-center text-sm leading-7 text-[#7D899B] ${otpStep ? "mt-4" : "mt-2"}`}>
            {step === "contact" ? <>{ar ? `أدخل ${contactLabel} المرتبط بحسابك،` : `Enter the ${contactLabel.toLowerCase()} linked to your account,`}<br className="hidden sm:block" />{" "}{ar ? "وسنرسل لك رمزًا لإعادة تعيين كلمة المرور." : "and we’ll send you a code to reset your password."}</>
              : step === "sent" ? <>{ar ? "أرسلنا الرمز إلى بيانات الاتصال المرتبطة بحسابك." : "We sent a code to your account’s contact details."}<br className="hidden sm:block" />{" "}{ar ? "أدخله لإكمال إعادة تعيين كلمة المرور." : "Enter it to continue resetting your password."}</>
              : otpStep ? ar ? "تم إرسال الرمز إلى" : "The code was sent to"
              : step === "reset" ? ar ? "أدخل كلمة مرور جديدة" : "Enter a new password"
              : <>{ar ? "يمكنك الآن تسجيل الدخول إلى حسابك" : "You can now sign in to your account"}<br className="hidden sm:block" />{" "}{ar ? "باستخدام كلمة المرور الجديدة." : "using your new password."}</>}
          </p>
          {step === "sent" && <>
            <p className="mx-auto mt-3 w-fit max-w-full break-all rounded-lg border border-[#B4F7CC] bg-[#DDFCE9] px-3 py-2 text-center text-sm text-[#168149]">{ar ? "تم الإرسال إلى" : "Sent to"} <bdi>{maskedContact}</bdi></p>
            <button type="button" disabled={busy} onClick={() => { clearErrors(); setStep("verify"); }} className={`${buttonClass} mt-4 bg-[#299FB1]!`}>{ar ? "متابعة" : "Continue"}</button>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-1 text-center text-sm">{ar ? "لم يصلك الرمز؟ " : "Didn’t receive the code? "}{resendButton}</div>
            {notice && <p role="status" className="text-center text-sm text-[#007737]">{notice}</p>}
            {errorBlock}
            <button type="button" disabled={busy} onClick={editContact} className="mx-auto mt-2 block min-h-[44px] text-sm text-[#617D8B] hover:underline">{ar ? "تعديل بيانات الاتصال" : "Edit contact details"}</button>
          </>}
          {otpStep && <p dir="ltr" className="mt-4 break-all text-center text-sm font-bold text-[#007737]">{contactValue}</p>}
          {(step === "contact" || step === "verify" || step === "reset") && <form onSubmit={submit} noValidate className="mt-6 space-y-4" aria-busy={busy}>
            <fieldset disabled={busy} className="min-w-0 space-y-3">
              {step === "contact" && (method === "email" ? <div>
                <label htmlFor="recovery-email" className="mb-2 block text-sm font-medium">{contactLabel}</label>
                <input id="recovery-email" name="email" type="email" autoComplete="email" placeholder="example@gmail.com" required value={email} onChange={(e) => { setEmail(e.target.value); clearErrors(); }} className={inputClass} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} />
                {errors.email && <p id="email-error" className="mt-2 text-sm text-red-600">{fieldError("email")}</p>}
              </div> : <PhoneInput variant="recovery" label={contactLabel} required name="phone" dialCodeName="country_code" value={phone} dialCode={countryCode} onValueChange={(value) => { setPhone(value); clearErrors(); }} onDialCodeChange={(value) => { setCountryCode(value); clearErrors(); }} validateLength={false} error={fieldError("phone")} dialCodeError={fieldError("country_code")} />)}
              {step === "verify" && <RecoveryOtpInput value={otp} onChange={(value) => { setOtp(value); clearErrors(); }} invalid={otpInvalid} verified={false} disabled={busy} language={lang} />}
              {step === "reset" && <>
                <PasswordField variant="recovery" label={ar ? "كلمة المرور الجديدة" : "New password"} placeholder={ar ? "كلمة المرور الجديدة" : "New password"} required minLength={8} value={password} onChange={(value) => { setPassword(value); clearErrors(); }} error={fieldError("password")} invalid={Boolean(errors.password_confirmation)} />
                <PasswordField variant="recovery" label={ar ? "تأكيد كلمة المرور الجديدة" : "Confirm new password"} placeholder={ar ? "تأكيد كلمة المرور الجديدة" : "Confirm new password"} required value={confirmation} onChange={(value) => { setConfirmation(value); clearErrors(); }} error={fieldError("password_confirmation")} />
              </>}
            </fieldset>
            {!(step === "contact" && contactInvalid) && !(step === "reset" && (errors.password || errors.password_confirmation)) && errorBlock}
            <button type="submit" disabled={busy || (step === "verify" && otp.length !== 4)} className={`${buttonClass} ${step === "verify" ? "bg-[#299FB1] text-white hover:bg-[#238D9D]" : ""}`}>
              {busy ? ar ? "جارٍ الإرسال..." : "Please wait…" : step === "contact" ? contactInvalid ? ar ? `تصحيح ${contactLabel}` : `Correct ${contactLabel.toLowerCase()}` : ar ? "إرسال رمز التحقق" : "Send verification code" : step === "verify" ? ar ? "تأكيد" : "Confirm" : ar ? "إنشاء كلمة المرور" : "Create password"}
              {step === "reset" && (dir === "rtl" ? <FiArrowLeft aria-hidden="true" /> : <FiArrowRight aria-hidden="true" />)}
            </button>
            {step === "verify" && <div className="text-center">{resendButton}{notice && <p role="status" className="text-sm text-[#007737]">{notice}</p>}</div>}
          </form>}
          {step === "verified" && <div className="mt-6 space-y-4">
            <RecoveryOtpInput value={otp} onChange={setOtp} invalid={false} verified disabled language={lang} />
            <p id="otp-success" role="status" className="text-center text-sm text-[#007737]">{ar ? "تم التحقق بنجاح ✓" : "Verified successfully ✓"}</p>
            <button type="button" onClick={() => { setOtp(""); setStep("reset"); }} className={`${buttonClass} bg-[#299FB1]! text-white`}>{ar ? "متابعة" : "Continue"}</button>
          </div>}
          {(step === "contact" || step === "done") && <Link href="/login" className={step === "done" ? `${buttonClass} mx-auto mt-7 max-w-sm` : "mx-auto mt-2 flex min-h-[44px] w-fit items-center text-sm hover:underline"}>{ar ? "العودة إلى تسجيل الدخول" : "Back to sign in"}</Link>}
          {(step === "verify" || step === "reset") && <button type="button" disabled={busy} onClick={editContact} className="mx-auto mt-3 block min-h-[44px] text-sm text-[#617D8B] hover:underline">{ar ? "تعديل بيانات الاتصال" : "Edit contact details"}</button>}
        </div>
      </section>
    </main>
  );
}


