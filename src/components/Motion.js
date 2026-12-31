"use client";

import { createContext, useContext, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { followScroll, moveImages } from "./scrollMotion";

const MotionContext = createContext();
const preference = "(prefers-reduced-motion: reduce)";

function subscribe(onChange) {
  const system = window.matchMedia(preference);
  system.addEventListener("change", onChange);
  return () => system.removeEventListener("change", onChange);
}

function systemPreference() {
  return window.matchMedia(preference).matches;
}

export function MotionProvider({ children }) {
  const pathname = usePathname();
  const system = useSyncExternalStore(subscribe, systemPreference, () => true);
  const [choice, setChoice] = useState(null);
  const reduced = choice ?? system;

  useLayoutEffect(() => {
    function readChoice() {
      try {
        const saved = localStorage.getItem("reduceMotion");
        setChoice(saved === null ? null : saved === "true");
      } catch {
        // Still allow changing it for this visit.
      }
    }
    readChoice();
    window.addEventListener("storage", readChoice);
    return () => window.removeEventListener("storage", readChoice);
  }, []);

  useLayoutEffect(() => {
    if (reduced) return;
    const root = document.documentElement;
    root.dataset.motion = "";
    return () => { delete root.dataset.motion; };
  }, [reduced]);

  useLayoutEffect(() => {
    if (reduced) return;
    const main = Array.from(document.querySelectorAll("main.portfolio")).find(page => page.getClientRects().length);
    if (!main) return;

    const stopImages = moveImages(main);
    const stopScroll = followScroll((velocity) => {
      const limit = window.innerWidth <= 740 ? 6 : 9;
      const bend = Math.min(limit, Math.abs(velocity) * .01);
      main.style.setProperty("--bend", bend + "px");
      main.toggleAttribute("data-up", velocity < 0);
    });
    return () => {
      stopScroll();
      stopImages();
      main.style.removeProperty("--bend");
      main.removeAttribute("data-up");
    };
  }, [pathname, reduced]);

  function toggle() {
    setChoice(!reduced);
    try {
      localStorage.setItem("reduceMotion", String(!reduced));
    } catch {
      // Storage can be disabled.
    }
  }

  return <MotionContext.Provider value={{ reduced, toggle }}>{children}</MotionContext.Provider>;
}

export function useMotion() {
  return useContext(MotionContext);
}

export function ReduceMotionButton() {
  const { reduced, toggle } = useMotion();
  return (
    <button type="button" className="fontToggle" aria-pressed={reduced} onClick={toggle}>
      Reduce Motion
      <span className="switch" aria-hidden="true" />
    </button>
  );
}
