"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Lang } from "./types";

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({
  lang: "bn",
  setLang: () => {},
});

const STORAGE_KEY = "purakirti-lang";
const EVENT = "purakirti-lang-change";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

function getSnapshot(): Lang {
  return window.localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "bn";
}

function getServerSnapshot(): Lang {
  return "bn";
}

export function LangProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setLang = useCallback((l: Lang) => {
    window.localStorage.setItem(STORAGE_KEY, l);
    window.dispatchEvent(new Event(EVENT));
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "bn" ? "bn" : "en";
  }, [lang]);

  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

/** Pick the string for the active language. Bangla is the default layer. */
export function pick(lang: Lang, bn: string, en: string): string {
  return lang === "bn" ? bn : en;
}

/**
 * Numbers stay in Latin digits in both languages: counts, coordinates and
 * years are set in the mono/cartographic face, which has no Bangla digits
 * (fallback glyphs rendered ambiguously). Labels remain Bangla.
 */
export function num(_lang: Lang, value: number | string): string {
  return String(value);
}
