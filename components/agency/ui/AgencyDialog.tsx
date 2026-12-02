"use client";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { FiX } from "react-icons/fi";
import { useApp } from "@/context/AppContext";

export default function AgencyDialog({ open, title, onClose, children, wide = false }: { open: boolean; title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId(); const { dir, lang } = useApp();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    return () => { dialog.close(); document.body.style.overflow = previousOverflow; };
  }, [open]);
  return <dialog ref={ref} dir={dir} aria-labelledby={id} onCancel={(event) => { event.preventDefault(); onClose(); }} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }} className={`fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl border-0 bg-white p-0 text-[#25262A] shadow-2xl backdrop:bg-black/30 ${wide ? "max-w-5xl" : "max-w-md"}`}>
    <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#ECEEF2] bg-white px-4 py-3 sm:px-5 sm:py-4"><h2 id={id} className="min-w-0 text-sm font-bold sm:text-base">{title}</h2><button type="button" onClick={onClose} aria-label={lang === "ar" ? "إغلاق" : "Close"} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-slate-100"><FiX /></button></div>
    <div className="min-w-0 p-4 sm:p-5">{children}</div>
  </dialog>;
}
