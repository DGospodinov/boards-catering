"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { dictionary, Lang, DictionaryKey } from "@/lib/i18n";

type LanguageContextType = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: DictionaryKey) => string;
};

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("bg");

  useEffect(() => {
    const stored = localStorage.getItem("lang") as Lang | null;
    if (stored === "bg" || stored === "en") setLangState(stored);
  }, []);

  function setLang(newLang: Lang) {
    setLangState(newLang);
    localStorage.setItem("lang", newLang);
  }

  function t(key: DictionaryKey) {
    return dictionary[lang][key] || key;
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage трябва да се ползва вътре в LanguageProvider");
  return ctx;
}
