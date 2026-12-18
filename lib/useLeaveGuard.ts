"use client";
import { useEffect } from "react";

// While "isActive", clicks on links to other pages call onLeave with the link's
// path instead of navigating, and closing or reloading the tab asks first.
export const useLeaveGuard = (isActive: boolean, onLeave: (href: string) => void) => {
  useEffect(() => {
    if (!isActive) return;

    const handleClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      // Let new-tab clicks and downloads through: they don't leave the page.
      if (
        !(link instanceof HTMLAnchorElement) ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        link.target === "_blank" ||
        link.hasAttribute("download")
      ) {
        return;
      }
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;

      // Runs before React and Next.js see the click, so the link does nothing.
      event.preventDefault();
      event.stopImmediatePropagation();
      onLeave(url.pathname + url.search + url.hash);
    };

    const handleBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();

    window.addEventListener("click", handleClick, true);
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("click", handleClick, true);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isActive, onLeave]);
};
