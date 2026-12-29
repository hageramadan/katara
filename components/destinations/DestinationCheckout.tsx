"use client";
import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiCheck, FiDownload } from "react-icons/fi";
import { useApp } from "@/context/AppContext";
import { getDestinationFlights, getDestinationTravelDate, destinationTitle, flightTaxes, type Destination, type DestinationFlight } from "@/lib/destinations/data";
import { useDestinationBooking, type DestinationPassenger } from "./DestinationBookingContext";
import DestinationPageHeader from "./DestinationPageHeader";

const buttonClass = "inline-flex min-h-11 min-w-0 items-center justify-center rounded-lg bg-[#262567] px-7 py-3 text-base font-bold text-white transition hover:bg-[#353688] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#262567]";
const inputClass = "mt-2 min-h-11 w-full min-w-0 rounded-xl border border-[#E5E8F1] bg-white px-4 py-3 text-base outline-none placeholder:text-[#A0A9BF] focus:border-[#44488F] focus:ring-2 focus:ring-[#262567]/5";
const panelClass = "min-w-0 rounded-2xl bg-white p-4 shadow-[0_3px_10px_rgba(25,30,60,0.045)] sm:p-6";

function Steps({ step, ar }: { step: number; ar: boolean }) {
  const labels = ar ? ["بيانات المسافرين", "الدفع", "التأكيد"] : ["Passenger details", "Payment", "Confirmation"];
  return <ol aria-label={ar ? "خطوات الحجز" : "Booking steps"} className="grid grid-cols-3 gap-2 py-5 text-xs sm:flex sm:flex-wrap sm:justify-center sm:gap-9 sm:py-7 sm:text-sm">
    {labels.map((label, index) => <li key={label} aria-current={step === index ? "step" : undefined} className={"flex min-w-0 flex-col items-center gap-2 text-center sm:flex-row " + (index < step ? "text-[#11A04B]" : index === step ? "font-bold text-[#262567]" : "text-[#A0A9BC]")}>
      <span className={"flex size-6 items-center justify-center rounded-full " + (index < step ? "bg-[#11A04B] text-white" : index === step ? "bg-[#262567] text-white" : "bg-[#E7E9EF]")}>{index < step ? <FiCheck className="size-3.5" /> : index + 1}</span>{label}
    </li>)}
  </ol>;
}
function Frame({ children, step, ar }: { children: ReactNode; step: number; ar: boolean }) {
  return <main className="bg-[#F5F5FA] text-[#263144]">
    <DestinationPageHeader title={step === 2 ? (ar ? "تم تأكيد الحجز" : "Booking confirmed") : (ar ? "إكمال الحجز" : "Complete booking")} crumbs={[{ label: ar ? "الوجهات" : "Destinations", href: "/destinations" }, { label: ar ? "الحجز" : "Booking" }]} />
    <div className="container pb-12 sm:pb-16"><Steps step={step} ar={ar} />{children}</div>
  </main>;
}
function Summary({ destination, flight, ar, detailed = false, discount = 0 }: { destination: Destination; flight: DestinationFlight; ar: boolean; detailed?: boolean; discount?: number }) {
  const { booking } = useDestinationBooking();
  const selection = booking?.destination === destination.slug ? booking : null;
  const travelerCount = selection?.travelers ? selection.travelers.adults + selection.travelers.children + selection.travelers.infants : 1;
  const origin = selection?.origin ?? "KWI";
  const defaultDate = getDestinationTravelDate(destination.slug);
  const selectedDate = booking?.destination === destination.slug ? booking.travelDate ?? defaultDate : defaultDate;
  return <section className={"relative " + panelClass}>
    {!detailed && <span aria-hidden="true" className="absolute inset-y-0 start-0 w-2 rounded-full bg-linear-to-b from-[#20B6C4] to-[#087689]" />}
    <h2 className="mb-5 text-base font-bold">{ar ? "ملخص الرحلة" : "Flight summary"}</h2>
    <p className="mb-4 text-xs leading-5 text-[#9BA6BE]"><bdi>{selectedDate}</bdi> · {ar ? `اتجاه واحد · ${travelerCount} مسافر` : `One way · ${travelerCount} traveler(s)`}</p>
    <p dir="ltr" className="break-words text-center text-sm font-bold sm:text-base">{origin} {flight.departure} <span className="mx-2">→</span> {destination.code} {flight.arrival}</p>
    <p className="mb-5 mt-4 text-center text-xs text-[#78849A]">{flight.airline} · <bdi>{flight.duration}</bdi> · {flight.direct ? (ar ? "مباشر" : "Direct") : (ar ? "توقف واحد" : "1 stop")}</p>
    {detailed && <dl className="space-y-3 border-t border-[#ECEEF4] py-4 text-sm text-[#98A2B9]">
      {[[ar ? `سعر التذاكر (${travelerCount} مسافر)` : `Tickets (${travelerCount} travelers)`, `KWD ${flight.price * travelerCount}`], [ar ? "الضرائب والرسوم" : "Taxes and fees", `KWD ${flightTaxes * travelerCount}`], [ar ? "كود الخصم" : "Discount", `− KWD ${discount}`]].map(([label, value]) => <div key={label} className="flex justify-between gap-3"><dt>{label}</dt><dd dir="ltr" className="font-semibold text-[#59667D]">{value}</dd></div>)}
    </dl>}
    <div className="flex items-center justify-between border-t border-[#ECEEF4] pt-4"><span className="text-base font-bold">{ar ? "الإجمالي" : "Total"}</span><strong dir="ltr" className="text-xl text-[#0AB74E]">KWD {(flight.price + flightTaxes) * travelerCount - discount}</strong></div>
  </section>;
}

export function DestinationPassengers({ destination }: { destination: Destination }) {
  const { lang } = useApp(); const ar = lang === "ar";
  const { booking, savePassenger } = useDestinationBooking(); const router = useRouter();
  const current = booking?.destination === destination.slug ? booking : null;
  const flight = getDestinationFlights(destination.slug).find(item => item.id === current?.flightId) ?? getDestinationFlights(destination.slug)[0];
  const [passenger, setPassenger] = useState<DestinationPassenger>(current?.passenger ?? { firstName: "", lastName: "", passport: "", nationality: "", email: "", phone: "" });
  const fields: { key: keyof DestinationPassenger; ar: string; en: string; type?: string; placeholder: string; autoComplete?: string }[] = [
    { key: "firstName", ar: "الاسم الأول", en: "First name", placeholder: ar ? "أدخل الاسم الأول" : "First name", autoComplete: "given-name" },
    { key: "lastName", ar: "اسم العائلة", en: "Last name", placeholder: ar ? "أدخل اسم العائلة" : "Last name", autoComplete: "family-name" },
    { key: "passport", ar: "رقم الجواز", en: "Passport number", placeholder: ar ? "أدخل رقم الجواز" : "Passport number" },
    { key: "nationality", ar: "الجنسية", en: "Nationality", placeholder: ar ? "أدخل الجنسية" : "Nationality", autoComplete: "country-name" },
    { key: "phone", ar: "رقم الجوال", en: "Mobile number", type: "tel", placeholder: "+965 000 00000", autoComplete: "tel" },
    { key: "email", ar: "البريد الإلكتروني", en: "Email", type: "email", placeholder: "name@example.com", autoComplete: "email" },
  ];
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (Object.values(passenger).some(value => !value.trim())) return;
    savePassenger(destination.slug, flight.id, passenger);
    router.push(`/destinations/${destination.slug}/payment`);
  }
  return <Frame step={0} ar={ar}>
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <form onSubmit={submit} className={panelClass}>
        <h2 className="mb-6 text-lg font-bold">{ar ? "بيانات المسافر" : "Passenger details"}</h2>
        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
          {fields.map(field => <label key={field.key} className="block min-w-0 text-sm font-semibold">{ar ? field.ar : field.en}<input required maxLength={field.key === "email" ? 120 : 60} autoComplete={field.autoComplete} type={field.type ?? "text"} value={passenger[field.key]} onChange={event => setPassenger(current => ({ ...current, [field.key]: event.target.value }))} placeholder={field.placeholder} className={inputClass} /></label>)}
        </div>
        <div className="mt-5 flex justify-end"><button type="submit" className={buttonClass}>{ar ? "متابعة للدفع" : "Continue to payment"}</button></div>
      </form>
      <Summary destination={destination} flight={flight} ar={ar} />
    </div>
  </Frame>;
}

export function DestinationPayment({ destination }: { destination: Destination }) {
  const { lang } = useApp(); const ar = lang === "ar";
  const { booking, applyDiscount, completePreview } = useDestinationBooking(); const router = useRouter();
  const [method, setMethod] = useState("card"); const [coupon, setCoupon] = useState(""); const [couponMessage, setCouponMessage] = useState("");
  const current = booking?.destination === destination.slug ? booking : null;
  const flight = getDestinationFlights(destination.slug).find(item => item.id === current?.flightId) ?? getDestinationFlights(destination.slug)[0];
  if (!current?.passenger) return <Frame step={1} ar={ar}><div className={panelClass}><p className="mb-5 text-base">{ar ? "أكملي بيانات المسافر أولًا." : "Complete passenger details first."}</p><Link href={`/destinations/${destination.slug}/booking`} className={buttonClass}>{ar ? "بيانات المسافر" : "Passenger details"}</Link></div></Frame>;
  const travelerCount = current.travelers ? current.travelers.adults + current.travelers.children + current.travelers.infants : 1;
  const total = (flight.price + flightTaxes) * travelerCount - current.discount;
  const methods = [{ key: "card", label: ar ? "بطاقة ائتمانية" : "Credit card", hint: "Visa · Mastercard" }, { key: "knet", label: "KNET", hint: ar ? "الدفع عبر بطاقة كي نت" : "Pay with KNET" }, { key: "apple", label: "Apple Pay", hint: ar ? "الدفع السريع" : "Express payment" }];
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    completePreview(); router.push(`/destinations/${destination.slug}/confirmation`);
  }
  return <Frame step={1} ar={ar}>
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <form onSubmit={submit} className={panelClass}>
        <h2 className="mb-5 text-xl font-bold">{ar ? "طريقة الدفع" : "Payment method"}</h2>
        <fieldset className="mb-5 space-y-3"><legend className="sr-only">{ar ? "اختاري طريقة الدفع" : "Choose payment method"}</legend>
          {methods.map(item => <label key={item.key} className={"flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-base " + (method === item.key ? "border-[#262567] bg-[#F0F0FF]" : "border-[#E5E8F1]")}><span className="flex items-center gap-2 font-bold"><input type="radio" name="destination-payment" value={item.key} checked={method === item.key} onChange={() => setMethod(item.key)} className="accent-[#262567]" />{item.label}</span><span className="text-sm text-[#9BA6BE]">{item.hint}</span></label>)}
        </fieldset>
        {method === "card" && <div className="space-y-5">
          <label className="block min-w-0 text-sm font-semibold">{ar ? "رقم البطاقة" : "Card number"}<input required inputMode="numeric" autoComplete="off" pattern="[0-9 ]{13,23}" placeholder="0000 0000 0000 0000" maxLength={23} className={inputClass} /></label>
          <label className="block min-w-0 text-sm font-semibold">{ar ? "اسم حامل البطاقة" : "Cardholder name"}<input required autoComplete="off" placeholder={ar ? "كما هو مكتوب على البطاقة" : "Name on card"} maxLength={80} className={inputClass} /></label>
          <div className="grid grid-cols-2 gap-4">
            <label className="block min-w-0 text-sm font-semibold">{ar ? "تاريخ الانتهاء" : "Expiry date"}<input required autoComplete="off" inputMode="numeric" pattern="(0[1-9]|1[0-2]) ?/ ?[0-9]{2}" placeholder="MM / YY" maxLength={7} className={inputClass} /></label>
            <label className="block min-w-0 text-sm font-semibold">CVV<input required autoComplete="off" type="password" inputMode="numeric" pattern="[0-9]{3,4}" placeholder="000" maxLength={4} className={inputClass} /></label>
          </div>
        </div>}
        <p className="mt-4 rounded-lg bg-[#F5F6FB] px-3 py-2 text-sm leading-5 text-[#78849A]">{ar ? "معاينة حجز تجريبي — لن يتم خصم أي مبلغ. استخدمي بيانات اختبار فقط." : "Demo booking preview — no payment will be charged. Use test details only."}</p>
        <label className="my-5 flex items-center gap-2 text-sm text-[#7F89A0]"><input required type="checkbox" className="accent-[#262567]" /><span>{ar ? "أوافق على " : "I agree to the "}<Link href="/terms" target="_blank" className="underline">{ar ? "الشروط والأحكام وسياسة الإلغاء" : "terms and cancellation policy"}</Link></span></label>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:justify-end"><Link href={`/destinations/${destination.slug}/booking`} className="min-h-11 rounded-lg border border-[#262567] px-6 py-3 text-center text-base font-bold text-[#262567]">{ar ? "رجوع" : "Back"}</Link><button type="submit" className={buttonClass}>{ar ? "ادفع" : "Pay"} <bdi className="mx-1">KWD {total}</bdi></button></div>
      </form>
      <aside className="space-y-4">
        <Summary destination={destination} flight={flight} ar={ar} detailed discount={current.discount} />
        <form className={panelClass} onSubmit={event => { event.preventDefault(); const valid = coupon.trim().toUpperCase() === "KATARA10"; applyDiscount(valid ? 10 : 0); setCouponMessage(valid ? (ar ? "تم تطبيق الخصم التجريبي" : "Demo discount applied") : (ar ? "كود الخصم غير صالح" : "Invalid discount code")); }}>
          <label htmlFor="destination-coupon" className="mb-3 block text-base font-bold">{ar ? "لديك كود خصم؟" : "Have a promo code?"}</label>
          <div className="flex gap-2"><input id="destination-coupon" value={coupon} onChange={event => setCoupon(event.target.value)} maxLength={32} placeholder={ar ? "أدخل الكود" : "Enter code"} className="min-w-0 flex-1 rounded-lg border border-[#E5E8F1] px-3 py-2 text-base outline-none" /><button className="rounded-lg bg-[#262567] px-4 py-2 text-base font-bold text-white">{ar ? "تطبيق" : "Apply"}</button></div>
          {couponMessage && <p role="status" className="mt-2 text-sm text-[#78849A]">{couponMessage}</p>}
        </form>
      </aside>
    </div>
  </Frame>;
}

export function DestinationConfirmation({ destination }: { destination: Destination }) {
  const { lang } = useApp(); const ar = lang === "ar";
  const { booking } = useDestinationBooking();
  const current = booking?.destination === destination.slug ? booking : null;
  const flight = getDestinationFlights(destination.slug).find(item => item.id === current?.flightId) ?? getDestinationFlights(destination.slug)[0];
  if (!current?.reference || !current.passenger) return <Frame step={2} ar={ar}><div className={panelClass}><p className="mb-5 text-base">{ar ? "أكملي خطوات الحجز لعرض التأكيد." : "Complete booking steps to view confirmation."}</p><Link href={`/destinations/${destination.slug}/booking`} className={buttonClass}>{ar ? "متابعة الحجز" : "Continue booking"}</Link></div></Frame>;
  const passenger = current.passenger;
  const travelerCount = current.travelers ? current.travelers.adults + current.travelers.children + current.travelers.infants : 1;
  const total = (flight.price + flightTaxes) * travelerCount - current.discount;
  const details = [[ar ? "الرحلة" : "Route", `${current.origin ?? "KWI"} → ${destination.code}`], [ar ? "الوجهة" : "Destination", destinationTitle(destination, ar)], [ar ? "التاريخ" : "Date", current?.travelDate ?? getDestinationTravelDate(destination.slug)], [ar ? "الإقلاع / الوصول" : "Departure / arrival", `${flight.departure} / ${flight.arrival}`], [ar ? "شركة الطيران" : "Airline", flight.airline], [ar ? "المسافر" : "Passenger", `${passenger.firstName} ${passenger.lastName}`], [ar ? "الأمتعة" : "Baggage", ar ? "45 كجم" : "45 kg"]];
  function downloadTicket() {
    const text = [ar ? "معاينة التذكرة الإلكترونية — حجز تجريبي" : "E-ticket preview — demo booking", current!.reference, ...details.map(([label, value]) => `${label}: ${value}`), `KWD ${total}`].join("\n");
    const url = URL.createObjectURL(new Blob(["\ufeff", text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = `ticket-${current!.reference}.txt`; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <Frame step={2} ar={ar}>
    <div className="mx-auto max-w-[760px] space-y-4">
      <section className={panelClass + " text-center"}>
        <span className="mx-auto mb-5 flex size-20 items-center justify-center rounded-full bg-[#EEFCF3]"><span className="flex size-14 items-center justify-center rounded-full bg-[#DAFBE7]"><FiCheck className="size-8 text-[#0AB74E]" /></span></span>
        <h2 className="mb-3 text-xl font-bold">{ar ? "تم تأكيد حجزك بنجاح" : "Your booking is confirmed"}</h2>
        <p className="text-sm leading-6 text-[#8D99B1]">{ar ? "حجز تجريبي للمعاينة، لم يتم إصدار تذكرة أو خصم مبلغ." : "Demo booking preview. No ticket has been issued and no payment has been charged."}</p>
        <p className="mx-auto mt-4 w-fit rounded-xl bg-[#EFEFFF] px-4 py-3 text-sm text-[#98A2B9]">{ar ? "رقم الحجز" : "Booking reference"} <bdi className="ms-2 text-base font-bold text-[#262567]">{current.reference}</bdi></p>
      </section>
      <section className={panelClass}>
        <h2 className="mb-4 text-base font-bold">{ar ? "التذكرة الإلكترونية" : "E-ticket"}</h2>
        <dl className="space-y-3 border-t border-[#ECEEF4] pt-4 text-sm">{details.map(([label, value]) => <div key={label} className="flex min-w-0 flex-col gap-1 sm:flex-row sm:justify-between sm:gap-5"><dt className="text-[#98A2B9]">{label}</dt><dd className="min-w-0 break-words font-medium sm:text-end">{value}</dd></div>)}</dl>
        <div className="mt-5 flex justify-between border-t border-[#ECEEF4] pt-4"><span className="text-base font-bold">{ar ? "المبلغ المدفوع (معاينة)" : "Amount (preview)"}</span><strong dir="ltr" className="text-xl text-[#0AB74E]">KWD {total}</strong></div>
      </section>
      <div className="grid gap-2 sm:grid-cols-3"><button onClick={downloadTicket} type="button" className={buttonClass + " gap-2 px-3"}><FiDownload />{ar ? "تحميل التذكرة" : "Download ticket"}</button><Link href="/profile/bookings" className="rounded-lg border border-[#262567] px-3 py-3 text-center text-sm font-bold text-[#262567]">{ar ? "عرض حجوزاتي" : "My bookings"}</Link><Link href="/" className="rounded-lg border border-[#262567] px-3 py-3 text-center text-sm font-bold text-[#262567]">{ar ? "العودة للرئيسية" : "Back home"}</Link></div>
    </div>
  </Frame>;
}
