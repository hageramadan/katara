"use client";

import { useLayoutEffect, useState, type CSSProperties, type RefObject } from "react";

/** Keep an anchored panel inside the visible screen, including a mobile keyboard or dialog. */
export function useAnchoredPopover({ open, anchor, panel, minWidth = 280, maxHeight = 360, align = "start" }: {
  open: boolean;
  anchor: RefObject<HTMLElement | null>;
  panel: RefObject<HTMLElement | null>;
  minWidth?: number;
  maxHeight?: number;
  align?: "start" | "end";
}): CSSProperties {
  const [style, setStyle] = useState<CSSProperties>({ visibility: "hidden" });

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const element = anchor.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const viewport = window.visualViewport;
      let leftEdge = viewport?.offsetLeft ?? 0;
      let topEdge = viewport?.offsetTop ?? 0;
      let rightEdge = leftEdge + (viewport?.width ?? window.innerWidth);
      let bottomEdge = topEdge + (viewport?.height ?? window.innerHeight);
      const dialog = element.closest("dialog");
      if (dialog) {
        const bounds = dialog.getBoundingClientRect();
        leftEdge = Math.max(leftEdge, bounds.left);
        rightEdge = Math.min(rightEdge, bounds.right);
        topEdge = Math.max(topEdge, bounds.top);
        bottomEdge = Math.min(bottomEdge, bounds.bottom);
      }
      const width = Math.max(0, Math.min(Math.max(rect.width, minWidth), rightEdge - leftEdge - 24));
      const rtl = getComputedStyle(element).direction === "rtl";
      const alignRight = align === "start" ? rtl : !rtl;
      const preferredLeft = alignRight ? rect.right - width : rect.left;
      const left = Math.max(leftEdge + 12, Math.min(preferredLeft, rightEdge - width - 12));
      const below = Math.max(0, bottomEdge - rect.bottom - 20);
      const above = Math.max(0, rect.top - topEdge - 20);
      const showAbove = below < Math.min(240, maxHeight) && above > below;
      setStyle({
        position: "absolute", left: left - rect.left, right: "auto", width, minWidth: 0, maxWidth: "none",
        maxHeight: Math.min(maxHeight, showAbove ? above : below),
        top: showAbove ? "auto" : "100%", bottom: showAbove ? "100%" : "auto",
        marginTop: showAbove ? 0 : 8, marginBottom: showAbove ? 8 : 0,
        transformOrigin: showAbove ? "bottom" : "top",
        visibility: rect.bottom <= topEdge || rect.top >= bottomEdge ? "hidden" : "visible",
      });
    };
    const onScroll = (event: Event) => {
      if (event.target instanceof Node && panel.current?.contains(event.target)) return;
      place();
    };
    place();
    const observer = new ResizeObserver(place);
    if (anchor.current) observer.observe(anchor.current);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", onScroll, true);
    window.visualViewport?.addEventListener("resize", place);
    window.visualViewport?.addEventListener("scroll", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", onScroll, true);
      window.visualViewport?.removeEventListener("resize", place);
      window.visualViewport?.removeEventListener("scroll", place);
    };
  }, [open, anchor, panel, minWidth, maxHeight, align]);

  return style;
}
