"use client";
import { FiCopy, FiShare2 } from "react-icons/fi";
import toast from "react-hot-toast";
import { useApp } from "@/context/AppContext";
import { account } from "@/lib/agency/data";
import { AgencyCard } from "./ui/AgencyPrimitives";

export default function AgencyWallet() {
  const { lang } = useApp(); const ar = lang === "ar";
  async function copy() { try { await navigator.clipboard.writeText(account.code); toast.success(ar ? "تم نسخ كود الحساب" : "Account code copied"); } catch { toast.error(ar ? "تعذر نسخ الكود" : "Unable to copy code"); } }
  async function share() { try { if (navigator.share) await navigator.share({ title: "Katara Go", text: account.code }); else await copy(); } catch { /* Dismissing the share sheet requires no feedback. */ } }
  return <div className="space-y-5"><h1 className="text-xl font-bold sm:text-2xl">{ar ? "المحفظة" : "Wallet"}</h1><AgencyCard><div className="relative rounded-xl bg-[#252B5C] p-5 text-white sm:p-7"><p className="text-xs text-white/75">{ar ? "كود الحساب" : "Account code"}</p><p className="mt-3 text-xl font-bold"><bdi>{account.code}</bdi></p><p className="mt-8 text-xs text-white/75">{ar ? "رصيد المحفظة" : "Wallet balance"}</p><p className="mt-2 text-xl font-bold"><bdi>2000 KWD</bdi></p><div className="mt-5 flex justify-end gap-2"><button type="button" aria-label={ar ? "مشاركة كود الحساب" : "Share account code"} onClick={share} className="grid size-9 place-items-center rounded-md border border-[#93D9F0] hover:bg-white/10"><FiShare2 /></button><button type="button" aria-label={ar ? "نسخ كود الحساب" : "Copy account code"} onClick={copy} className="grid size-9 place-items-center rounded-md border border-[#93D9F0] hover:bg-white/10"><FiCopy /></button></div></div></AgencyCard></div>;
}
