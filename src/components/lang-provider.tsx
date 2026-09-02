"use client";

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { dict, type Lang, type Dict } from "@/lib/i18n";

interface LangCtx {
  lang: Lang;
  t: Dict;
  setLang: (l: Lang) => void;
}

const Ctx = createContext<LangCtx>({ lang: "es", t: dict.es, setLang: () => {} });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("es");

  // Restaurar preferencia tras montar (evita hydration mismatch)
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem("enigma-lang");
        if (saved === "en" || saved === "es") {
          setLangState(saved);
          document.documentElement.lang = saved;
        }
      } catch {}
    });
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("enigma-lang", l);
      document.documentElement.lang = l;
    } catch {}
  }, []);

  const value: LangCtx = { lang, t: lang === "es" ? dict.es : dict.en, setLang };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLang() {
  return useContext(Ctx);
}
