"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { IoCheckmarkCircle, IoHeadsetOutline, IoTicketOutline, IoNotificationsOutline, IoFlashOutline } from "react-icons/io5";
import { useApp } from "@/context/AppContext";

const benefits = [
  { icon: IoHeadsetOutline, ar: "دعم على مدار الساعة", en: "24/7 support", detailAr: "فريق الدعم متاح في أي وقت", detailEn: "Our support team is always here for you" },
  { icon: IoTicketOutline, ar: "تذاكرك دائمًا معك", en: "Your tickets, always with you", detailAr: "كل حجوزاتك وتذاكرك في مكان واحد", detailEn: "All your bookings and tickets in one place" },
  { icon: IoNotificationsOutline, ar: "تنبيهات الأسعار", en: "Price alerts", detailAr: "إشعارات فورية عند انخفاض السعر", detailEn: "Get notified when prices drop" },
  { icon: IoFlashOutline, ar: "حجز سريع", en: "Quick booking", detailAr: "احجز رحلتك في أقل من دقيقتين", detailEn: "Book your trip in just a few taps" },
];

export default function MobileAppPage() {
  const { lang, dir } = useApp();
  const ar = lang === "ar";
  const [phone, setPhone] = useState("");

  function shareLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const number = phone.replace(/[\s()-]/g, "");
    const body = `${ar ? "اكتشف تطبيق كتارا جو" : "Discover the Katara Go app"}: ${window.location.origin}/mobile-app`;
    window.location.href = `sms:${number}?body=${encodeURIComponent(body)}`;
  }

  return (
    <main dir={dir} className="text-[#252f40]">
      <section className="bg-linear-to-br from-[#f1f3ff] via-[#fafbff] to-white py-8 md:py-20">
        <div className="site-container grid min-w-0 items-center gap-8 md:grid-cols-2 md:gap-16">
          <div className="mx-auto w-full max-w-xl">
            <span className="inline-block rounded-full bg-[#eef0ff] px-4 py-1.5 text-xs font-semibold text-primary">{ar ? "تطبيق كتارا جو" : "Katara Go app"}</span>
            <h1 className="mt-4 text-xl font-bold leading-relaxed sm:text-3xl lg:text-4xl">{ar ? "اكتشف أفضل عروض السفر في العالم مع كتارا جو" : "Discover the best travel deals worldwide with Katara Go"}</h1>
            <p className="mt-4 text-sm leading-7 text-[#7c8395]">{ar ? "ابحث وقارن واحجز أفضل عروض الرحلات والفنادق — كل ذلك في تطبيق واحد." : "Search, compare and book the best flight and hotel deals — all in one app."}</p>
            <ul className="mt-5 space-y-4 text-xs leading-6 text-[#7c8395] sm:text-sm">
              {[ar ? "وفّر أكثر مع رمز الخصم داخل التطبيق، اختر أرخص يوم للسفر." : "Save with in-app offers and find the cheapest day to fly.", ar ? "عبر الدردشة والواتساب والهاتف والبريد الإلكتروني، نحن بجانبك." : "We are here for you via chat, WhatsApp, phone and email."].map(text => <li key={text} className="flex items-start gap-3"><IoCheckmarkCircle className="mt-1 shrink-0 text-lg text-emerald-500" />{text}</li>)}
            </ul>
            <div id="download" className="mt-7 scroll-mt-24">
              <h2 className="mb-3 text-sm font-bold">{ar ? "امسح للتحميل" : "Scan to download"}</h2>
              <div className="flex items-center gap-4">
                <Image src="/images/explore/qr-code.png" alt={ar ? "رمز تحميل تطبيق كتارا جو" : "Katara Go app download QR code"} width={800} height={800} className="size-28 rounded-lg bg-white p-1 object-contain sm:size-32" />
                <div className="space-y-2" aria-label={ar ? "متاجر التطبيق" : "App stores"}>
                  {[{ name: "Google Play", icon: "google-play", top: "GET IT ON" }, { name: "App Store", icon: "app-store", top: "Download on the" }, { name: "AppGallery", icon: "app-gallery", top: "EXPLORE IT ON" }].map(store => <div key={store.icon} dir="ltr" className="flex w-36 items-center gap-2 rounded-lg bg-[#101014] px-3 py-2 text-white"><Image src={`/images/stores/${store.icon}.png`} alt="" width={28} height={28} className="size-6 object-contain" /><span className="leading-tight"><span className="block text-[8px] text-white/70">{store.top}</span><span className="text-xs font-semibold">{store.name}</span></span></div>)}
                </div>
              </div>
            </div>
          </div>
          <AppPreview ar={ar} />
        </div>
      </section>

      <section className="bg-[#f6f7fc] py-10 md:py-14">
        <div className="site-container space-y-9">
          <div>
            <h2 className="mb-6 text-xl font-bold md:text-2xl">{ar ? "لماذا تستخدم تطبيق كتارا جو؟" : "Why use the Katara Go app?"}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {benefits.map(({ icon: Icon, ...item }) => <div key={item.en} className="rounded-2xl bg-white p-4 sm:p-6"><span className="mb-4 inline-flex size-11 items-center justify-center rounded-xl bg-[#eef0ff] text-xl text-primary"><Icon /></span><h3 className="text-sm font-bold">{ar ? item.ar : item.en}</h3><p className="mt-3 text-xs leading-6 text-[#8c93a8]">{ar ? item.detailAr : item.detailEn}</p></div>)}
            </div>
          </div>
          <div>
            <h2 className="mb-6 text-xl font-bold md:text-2xl">{ar ? "ابدأ في 3 خطوات" : "Get started in 3 steps"}</h2>
            <ol className="grid gap-4 md:grid-cols-3">
              {[{ ar: "حمّل التطبيق", en: "Download the app", detailAr: "من Google Play أو App Store أو AppGallery", detailEn: "From Google Play, App Store or AppGallery" }, { ar: "سجّل حسابك", en: "Create your account", detailAr: "برقم الجوال أو البريد الإلكتروني", detailEn: "With your phone number or email" }, { ar: "احجز واستمتع", en: "Book and enjoy", detailAr: "ابحث عن رحلتك واستمتع بأمان", detailEn: "Find your next trip and travel with confidence" }].map((step, index) => <li key={step.en} className="rounded-2xl bg-white p-4 sm:p-6"><span className="mb-4 inline-flex size-9 items-center justify-center rounded-full bg-[#29286d] text-sm font-bold text-white">{index + 1}</span><h3 className="text-sm font-bold">{ar ? step.ar : step.en}</h3><p className="mt-3 text-xs leading-6 text-[#8c93a8]">{ar ? step.detailAr : step.detailEn}</p></li>)}
            </ol>
          </div>
          <div className="flex flex-col justify-between gap-6 rounded-3xl bg-linear-to-b from-[#414d9e] to-[#22245f] p-6 text-white md:flex-row md:items-center md:p-9">
            <div><h2 className="text-lg font-bold">{ar ? "أرسل رابط التحميل إلى جوالك" : "Send the download link to your phone"}</h2><p id="sms-help" className="mt-3 text-xs leading-6 text-white/70">{ar ? "أدخل رقم جوالك لفتح تطبيق الرسائل وإرسال الرابط بنفسك." : "Enter your number to open your messaging app and send the link yourself."}</p></div>
            <form onSubmit={shareLink} className="flex min-w-0 flex-col gap-3 sm:flex-row md:max-w-md">
              <label className="sr-only" htmlFor="app-phone">{ar ? "رقم الجوال مع رمز الدولة" : "Phone number with country code"}</label>
              <input id="app-phone" type="tel" autoComplete="tel" dir="ltr" required pattern="\+?[0-9\s()\-]{7,20}" aria-describedby="sms-help" placeholder="+965 0000 0000" value={phone} onChange={event => setPhone(event.target.value)} className="min-h-12 min-w-0 rounded-xl border border-white/25 bg-white/15 px-4 text-sm text-white placeholder:text-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" />
              <button type="submit" className="min-h-12 shrink-0 rounded-xl bg-white px-6 text-sm font-bold text-primary transition hover:bg-[#eef0ff] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">{ar ? "أرسل الرابط" : "Send link"}</button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}

function AppPreview({ ar }: { ar: boolean }) {
  return <div dir="ltr" aria-hidden="true" className="relative mx-auto h-85 w-full max-w-110 sm:h-110">
    <div className="absolute start-[7%] top-[10%] h-[76%] w-[43%] rotate-9 overflow-hidden rounded-[2rem] border-[6px] border-[#17212c] bg-white shadow-xl">
      <div className="absolute inset-x-[35%] top-2 z-10 h-1 w-[30%] rounded-full bg-white/70" />
      <div className="relative h-[42%]"><Image src="/images/explore/app-preview.png" alt="" fill sizes="200px" className="object-cover" /><div className="absolute inset-0 flex items-end bg-black/25 p-3 text-right text-sm font-bold text-white">{ar ? "رحلتك القادمة تبدأ من هنا" : "Your next journey starts here"}</div></div>
      <p className="p-3 text-right text-[10px] font-bold">{ar ? "أقسام التطبيق" : "Explore the app"}</p>
      <div className="grid grid-cols-2 gap-2 px-3">{[{ image: "flights", ar: "رحلات طيران", en: "Flights" }, { image: "offers", ar: "عروض السفر", en: "Offers" }, { image: "experts", ar: "دعم ومساعدة", en: "Support" }, { image: "value", ar: "أفضل الأسعار", en: "Best prices" }].map(item => <div key={item.en} className="rounded-lg bg-[#edf5f9] p-2 text-center"><Image src={`/images/why-us/${item.image}.png`} alt="" width={35} height={35} className="mx-auto size-7 object-contain" /><span className="text-[7px]">{ar ? item.ar : item.en}</span></div>)}</div>
    </div>
    <div className="absolute end-[5%] top-[4%] flex h-[89%] w-[48%] -rotate-6 items-center justify-center overflow-hidden rounded-[2rem] border-[7px] border-[#10151e] bg-linear-to-br from-[#314352] to-[#1d2c3c] shadow-xl"><div className="absolute inset-x-[36%] top-2 h-1 w-[28%] rounded-full bg-white/70" /><div className="w-[90%] text-center"><div className="mx-auto aspect-[1.9] w-[85%] overflow-hidden"><Image src="/logo.png" alt="" width={368} height={256} className="h-auto w-full" /></div><span className="whitespace-nowrap font-serif text-xl tracking-wider text-white sm:text-2xl">KATARA<span className="text-[#c89746]">GO</span></span></div></div>
  </div>;
}

