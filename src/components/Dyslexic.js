"use client";

import { createContext, useContext, useEffect, useState } from "react";

const DyslexicContext = createContext();

export function DyslexicProvider({ children }) {
  const [dyslexic, setDyslexic] = useState(false);

  const toggleDyslexic = () => setDyslexic((prev) => !prev);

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
      className="text-xs sm:text-base flex items-center gap-2 font-semibold rounded transition duration-200 cursor-pointer bg-yellow-300 text-black hover:bg-amber-500 hover:text-white px-8 py-3 w-max mx-auto">
      {dyslexic ? "Disable Dyslexic Font" : "Enable Dyslexic Font"}
    </button>
  );
}
