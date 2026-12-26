"use client";

import { createContext, useContext, type ReactNode } from "react";

export type Locale = "en" | "id";

const LocaleContext = createContext<Locale>("en");

/** Language of the built-in texts. Without it they are English. */
export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export const CLOSE_TEXT = { en: "Close", id: "Tutup" };

export const useLocale = () => useContext(LocaleContext);
