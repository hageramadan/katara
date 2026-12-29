"use client";
import { useEffect, useLayoutEffect, useRef, useState, ReactNode } from "react";
import { FiChevronDown } from "react-icons/fi";

type DropdownProps = {
  trigger: ReactNode;
  children: (close: () => void) => ReactNode;
  align?: "start" | "end";
  width?: string;
  /** ✅ className إضافية للحاوية الرئيسية */
  className?: string;
  /** ✅ className إضافية للزرار (trigger) */
  triggerClassName?: string;
  /** ✅ className إضافية للـ panel */
  panelClassName?: string;
  fitViewport?: boolean;
};

export default function Dropdown({
  trigger,
  children,
  align = "end",
  width = "w-56",
  className = "",
  triggerClassName = "",
  panelClassName = "",
  fitViewport = false,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [placement, setPlacement] = useState<{ left: number; width: number; maxHeight: number; above: boolean } | null>(null);

  useLayoutEffect(() => {
    if (!open || !fitViewport) return;
    const place = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const viewport = window.visualViewport;
      const viewportWidth = viewport?.width ?? window.innerWidth;
      const viewportHeight = viewport?.height ?? window.innerHeight;
      const viewportLeft = viewport?.offsetLeft ?? 0;
      const viewportTop = viewport?.offsetTop ?? 0;
      const panelWidth = Math.min(Math.max(rect.width, 240), viewportWidth - 24);
      const rtl = getComputedStyle(ref.current).direction === "rtl";
      const alignRight = align === "start" ? rtl : !rtl;
      const preferredLeft = alignRight ? rect.right - panelWidth : rect.left;
      const left = Math.max(viewportLeft + 12, Math.min(preferredLeft, viewportLeft + viewportWidth - panelWidth - 12));
      const below = viewportTop + viewportHeight - rect.bottom - 16;
      const above = rect.top - viewportTop - 16;
      const showAbove = below < 200 && above > below;
      setPlacement({ left: left - rect.left, width: panelWidth, maxHeight: Math.max(44, Math.min(256, showAbove ? above : below)), above: showAbove });
    };
    const onScroll = (event: Event) => { if (event.target instanceof Node && panel.current?.contains(event.target)) return; place(); };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", onScroll, true);
    window.visualViewport?.addEventListener("resize", place);
    window.visualViewport?.addEventListener("scroll", place);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", onScroll, true);
      window.visualViewport?.removeEventListener("resize", place);
      window.visualViewport?.removeEventListener("scroll", place);
    };
  }, [open, fitViewport, align]);

  // إغلاق عند الضغط برّه
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // إغلاق بـ Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  return (
    <div className={`relative ${className}`} ref={ref}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`
          flex items-center gap-1.5 font-bold text-primary text-sm hover:opacity-80 transition
          ${triggerClassName}
        `}
      >
        {trigger}
        <FiChevronDown
          className={`text-sm transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Panel */}
      <div
        ref={panel}
        aria-hidden={!open}
        inert={!open}
        style={fitViewport && placement ? { left: placement.left, right: "auto", width: placement.width, maxWidth: "none", maxHeight: placement.maxHeight, top: placement.above ? "auto" : "100%", bottom: placement.above ? "100%" : "auto", marginTop: placement.above ? 0 : 8, marginBottom: placement.above ? 8 : 0, transformOrigin: placement.above ? "bottom" : "top" } : undefined}
        className={`
          absolute top-full mt-3 ${align === "end" ? "inset-e-0" : "inset-s-0"} ${width} max-w-[calc(100vw-2rem)]
          bg-white rounded-xl shadow-xl border border-primary/10
          origin-top
          transition-all duration-200 ease-out
          ${
            open
              ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
              : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
          }
          z-50 overflow-hidden
          ${panelClassName}
        `}
      >
        {children(() => setOpen(false))}
      </div>
    </div>
  );
}
