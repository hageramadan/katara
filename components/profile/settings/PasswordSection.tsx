"use client";
import { useEffect, useRef, useState, useMemo } from "react";
import { useApp } from "@/context/AppContext";
import { FiCheck } from "react-icons/fi";
import FloatingLabelInput from "@/components/auth/common/FloatingLabelInput";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import toast from "react-hot-toast";
import { changePassword, PasswordChangeError, validatePasswordChange, type PasswordChangePayload } from "@/lib/auth/password-change";
import type { RegistrationErrors } from "@/lib/auth/types";

export default function PasswordSection() {
  const { lang } = useApp();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof PasswordChangePayload, boolean>>>({});
  const submittingRef = useRef(false);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  // ✅ قواعد التحقق
  const checks = useMemo(
    () => ({
      length: newPassword.length >= 10,
      uppercase: /[A-Z]/.test(newPassword),
    }),
    [newPassword]
  );

  const payload = { old_password: oldPassword, new_password: newPassword, new_password_confirmation: confirmPassword };
  const clientErrors = validatePasswordChange(payload, lang);
  const fieldError = (field: keyof PasswordChangePayload) => (touched[field] ? clientErrors[field] : undefined)?.join(" ") || errors[field]?.join(" ");
  const markTouched = (field: keyof PasswordChangePayload) => setTouched((current) => ({ ...current, [field]: true }));
  const clearServerError = (field: keyof PasswordChangePayload) => {
    setMessage("");
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      if (field === "new_password") delete next.new_password_confirmation;
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    setTouched({ old_password: true, new_password: true, new_password_confirmation: true });
    if (Object.keys(clientErrors).length) {
      const field = Object.keys(clientErrors)[0];
      const input = e.currentTarget.querySelector<HTMLInputElement>(`input[name="${field}"]`);
      requestAnimationFrame(() => input?.focus());
      return;
    }
    submittingRef.current = true;
    setSubmitting(true); setMessage(""); setErrors({});
    try {
      const successMessage = await changePassword(payload, lang);
      if (!mounted.current) return;
      setOldPassword(""); setNewPassword(""); setConfirmPassword("");
      setTouched({});
      toast.success(successMessage);
    } catch (error) {
      if (!mounted.current) return;
      setErrors(error instanceof PasswordChangeError ? error.errors : {});
      setMessage(error instanceof PasswordChangeError ? error.message : (lang === "ar" ? "تعذر تغيير كلمة المرور." : "Unable to change your password."));
      requestAnimationFrame(() => feedbackRef.current?.focus());
    } finally {
      submittingRef.current = false;
      if (mounted.current) setSubmitting(false);
    }
  };

  return (
    <div id="password-change" className="scroll-mt-24 bg-white rounded-2xl border border-[#DCE3EC] overflow-hidden">
      {/* Header */}
      <div className="px-6 md:px-8 py-4 mt-4">
        <h1 className="text-base md:text-xl font-bold text-[#0D0D0D] mb-1">
          {lang === "ar" ? "أمان الحساب" : "Account Security"}
        </h1>
     
      </div>

      <form onSubmit={handleSubmit} noValidate aria-busy={submitting} className="px-6 md:px-8 py-4">
        {(message || Object.keys(errors).length > 0) && <div ref={feedbackRef} role="alert" tabIndex={-1} className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 outline-none focus:ring-2 focus:ring-red-300">
          {message && <p>{message}</p>}
          {Object.entries(errors).map(([key, messages]) => <p key={key}>{messages.join(" ")}</p>)}
        </div>}
        <fieldset disabled={submitting} className="flex min-w-0 flex-col gap-5">
        {/* Section title */}
        <div className="mb-4">
          <h3 className="text-sm md:text-lg font-bold text-[#172B35] mb-2">
            {lang === "ar" ? "تغيير كلمة المرور" : "Change Password"}
          </h3>
          <p className="text-xs md:text-sm text-[#6F7E89]">
            {lang === "ar"
              ? "إدارة حسابك على كتارا جو"
              : "Manage your Katra Go account"}
          </p>
        </div>

        {/* Old Password */}
        <FloatingLabelInput
          label={lang === "ar" ? "كلمة المرور القديمة" : "Old Password"}
          required
          type="password"
          showPasswordToggle
          value={oldPassword}
          name="old_password"
          autoComplete="current-password"
          error={fieldError("old_password")}
          onBlur={() => markTouched("old_password")}
          onChange={(value) => { setOldPassword(value); clearServerError("old_password"); }}
        />

        {/* New Password */}
        <FloatingLabelInput
          label={lang === "ar" ? "كلمة المرور الجديدة" : "New Password"}
          required
          type="password"
          showPasswordToggle
          value={newPassword}
          name="new_password"
          autoComplete="new-password"
          error={fieldError("new_password")}
          onBlur={() => markTouched("new_password")}
          onChange={(value) => { setNewPassword(value); clearServerError("new_password"); }}
        />

        {/* Confirm Password */}
        <FloatingLabelInput
          label={
            lang === "ar"
              ? "تأكيد كلمة المرور الجديدة"
              : "Confirm New Password"
          }
          required
          type="password"
          showPasswordToggle
          value={confirmPassword}
          name="new_password_confirmation"
          autoComplete="new-password"
          error={fieldError("new_password_confirmation")}
          onBlur={() => markTouched("new_password_confirmation")}
          onChange={(value) => { setConfirmPassword(value); clearServerError("new_password_confirmation"); }}
        />

        {/* ==================== Password Requirements ==================== */}
        <div className="rounded-xl p-4">
          <p className="text-xs md:text-sm font-bold text-[#172B35] mb-3">
            {lang === "ar" ? "متطلبات كلمة المرور" : "Password Requirements"}
          </p>

          <ul className="flex flex-col gap-2.5">
            {/* Length */}
            <li className="flex items-center gap-2">
              <span
                className={`
                  w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition
                  ${checks.length ? "bg-[#16A34A] text-white" : "bg-gray-200 text-gray-400"}
                `}
              >
                {checks.length ? (
                  <FiCheck className="text-xs" strokeWidth={3} />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                )}
              </span>
              <span
                className={`text-xs md:text-sm flex-1 ${
                  checks.length ? "text-[#16A34A]" : "text-[#6F7E89]"
                }`}
              >
                {lang === "ar"
                  ? "تحتوي على 10 أحرف كحد أدنى."
                  : "At least 10 characters."}
              </span>
              <span className="text-[11px] md:text-xs font-mono text-[#6F7E89]">
                {Math.min(newPassword.length, 10)}/10
              </span>
            </li>

            {/* Uppercase */}
            <li className="flex items-center gap-2">
              <span
                className={`
                  w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition
                  ${checks.uppercase ? "bg-[#16A34A] text-white" : "bg-gray-200 text-gray-400"}
                `}
              >
                {checks.uppercase ? (
                  <FiCheck className="text-xs" strokeWidth={3} />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                )}
              </span>
              <span
                className={`text-xs md:text-sm flex-1 ${
                  checks.uppercase ? "text-[#16A34A]" : "text-[#6F7E89]"
                }`}
              >
                {lang === "ar"
                  ? "تحتوي على حرف كبير واحد على الأقل."
                  : "At least one uppercase letter."}
              </span>
              <span className="text-[11px] md:text-xs font-mono text-[#6F7E89]">
                {checks.uppercase ? "1" : "0"}/1
              </span>
            </li>
          </ul>
        </div>

       <div className="flex justify-end">
         {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="
            w-full md:w-fit flex items-center justify-center gap-2
            bg-[#0D154B] text-white font-bold text-sm md:text-base
            py-3.5 rounded-xl mt-2
            hover:opacity-90 active:scale-[0.99] transition
             disabled:cursor-not-allowed px-4
          "
        >
         
          {submitting ? <LoadingSpinner size="sm" className="text-white" label={lang === "ar" ? "جارٍ تغيير كلمة المرور" : "Changing password"} /> : (lang === "ar" ? "تغيير كلمة المرور" : "Change Password")}
        </button>
       </div>
       </fieldset>
      </form>
    </div>
  );
}
