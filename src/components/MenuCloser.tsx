"use client";
import { useEffect } from "react";

/** Closes the phone menu after a link in it is chosen, or on Escape. */
export function MenuCloser() {
  useEffect(() => {
    const menu = document.getElementById("site-menu") as HTMLDetailsElement | null;
    if (!menu) return;
    const click = (event: MouseEvent) => {
      const target = event.target as Element;
      if (target.closest("a") || !menu.contains(target)) menu.open = false;
    };
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !menu.open) return;
      menu.open = false;
      menu.querySelector("summary")?.focus();
    };
    document.addEventListener("click", click);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("click", click);
      document.removeEventListener("keydown", key);
    };
  }, []);
  return null;
}
