import en, { TranslationKey } from "./en";
import ptBR from "./pt-BR";

export type Locale = "en" | "pt-BR";

export const translations: Record<Locale, Record<TranslationKey, string>> = {
  en,
  "pt-BR": ptBR,
};

export function detectLocale(): Locale {
  if (typeof navigator === "undefined") return "en";

  const browserLangs = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];

  for (const lang of browserLangs) {
    const lower = lang.toLowerCase();
    if (lower.startsWith("pt")) return "pt-BR";
  }

  return "en";
}
