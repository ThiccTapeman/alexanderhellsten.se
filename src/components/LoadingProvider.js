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
import { useMotion } from "./Motion";
import { FloatingPage, useTransitionControls } from "floating-transitions/react";
import { capturePage, pageLoader } from "./pageLoader";
import "./pageLoader.css";

const LoadingCtx = createContext({ show: () => {} });

export function LoadingProvider({ children }) {
  const pathname = usePathname();
  const { reduced } = useMotion();
  const controls = useTransitionControls(true);
  const pending = useRef(null);

  const show = useCallback(() => {
    if (reduced || !document.querySelector("main.portfolio")) return;

    // Next can fetch the new route after the click. Use the two halves of
    // the pinned v2 boundary's snapshot separately so the lift starts now.
    pending.current = capturePage(controls);
  }, [controls, reduced]);

  useLayoutEffect(() => {
    if (reduced) controls.cancel();
  }, [controls, reduced]);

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
    const transition = pending.current;
    pending.current = null;
    if (!transition) return;

    // Let Next restore the scroll position before measuring the new page.
    const frame = requestAnimationFrame(() => transition.commit());
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return (
    <LoadingCtx.Provider value={{ show }}>
      <FloatingPage {...pageLoader} controls={controls} enabled={!reduced}
        pageKey="portfolio" rootProps={{ style: { display: "contents" } }}>
        {children}
      </FloatingPage>
    </LoadingCtx.Provider>
  );
}

export function useLoading() {
  return useContext(LoadingCtx);
}
