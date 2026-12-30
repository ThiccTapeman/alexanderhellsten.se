"use client";

import { createContext, useContext, useEffect, useState } from "react";

const DyslexicContext = createContext();

export function DyslexicProvider({ children }) {
  const [dyslexic, setDyslexic] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem("openDyslexic") !== "true") return;
      const frame = requestAnimationFrame(() => setDyslexic(true));
      return () => cancelAnimationFrame(frame);
    } catch {
      // Storage can be disabled.
    }
  }, []);

  function toggleDyslexic() {
    setDyslexic(!dyslexic);
    try {
      localStorage.setItem("openDyslexic", String(!dyslexic));
    } catch {
      // Keep the choice for this visit.
    }
  }

  useEffect(() => {
    document.body.classList.toggle("font-dyslexic", dyslexic);
    return () => document.body.classList.remove("font-dyslexic");
  }, [dyslexic]);

  return (
    <DyslexicContext.Provider value={{ dyslexic, toggleDyslexic }}>
      {children}
    </DyslexicContext.Provider>
  );
}

export function useDyslexic() {
  return useContext(DyslexicContext);
}

export function DyslexicToggleButton() {
  const { dyslexic, toggleDyslexic } = useDyslexic();
  return (
    <button
      aria-pressed={dyslexic}
      onClick={toggleDyslexic}
      className="fontToggle">
      <strong aria-hidden="true">Aa</strong>
      OpenDyslexic font
      <span className="switch" aria-hidden="true" />
      <span className="sr-only">This website uses the OpenDyslexic font to improve readability for dyslexic users.</span>
    </button>
  );
}
