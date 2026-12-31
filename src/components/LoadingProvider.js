/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Loader from "@/components/Loader";
import { pageLoader } from "./pageLoader";
import "./pageLoader.css";

const LoadingCtx = createContext({ show: () => {} });

export function LoadingProvider({ children }) {
  const pathname = usePathname();
  const loader = useRef(null);

  function hide() {
    loader.current?.stop();
  }

  const show = useCallback(() => {
    loader.current?.stop();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!document.querySelector("main.portfolio")) return;

    loader.current = new Loader({
      ...pageLoader,
      onStop: () => { loader.current = null; },
    });
    loader.current.start();
  }, []);

  // Back and forward don't go through DelayedLink. Take the copy before
  // the browser restores the scroll position for the previous page.
  useEffect(() => {
    function onNavigate(event) {
      if (event.navigationType !== "traverse" || !event.destination.sameDocument) return;
      if (new URL(event.destination.url).pathname !== pathname) show();
    }

    function onHistoryChange() {
      if (window.location.pathname !== pathname) show();
    }

    if (window.navigation) {
      window.navigation.addEventListener("navigate", onNavigate);
      return () => window.navigation.removeEventListener("navigate", onNavigate);
    }

    window.addEventListener("popstate", onHistoryChange, true);
    return () => window.removeEventListener("popstate", onHistoryChange, true);
  }, [pathname, show]);

  useLayoutEffect(() => {
    const transition = loader.current;
    if (!transition) return;

    // Let Next restore the scroll position before measuring the new page.
    const frame = requestAnimationFrame(() => transition.changePage());
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    window.addEventListener("resize", hide);
    window.addEventListener("pagehide", hide);
    reducedMotion.addEventListener("change", hide);
    return () => {
      hide();
      window.removeEventListener("resize", hide);
      window.removeEventListener("pagehide", hide);
      reducedMotion.removeEventListener("change", hide);
    };
  }, []);

  return <LoadingCtx.Provider value={{ show }}>{children}</LoadingCtx.Provider>;
}

export function useLoading() {
  return useContext(LoadingCtx);
}
