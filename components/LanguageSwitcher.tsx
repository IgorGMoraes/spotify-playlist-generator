"use client";

import { useLanguage } from "@/context/LanguageContext";
import type { Locale } from "@/i18n";

export default function LanguageSwitcher() {
  const { locale, setLocale, t } = useLanguage();

  const options: { value: Locale; label: string }[] = [
    { value: "en", label: t("language.en") },
    { value: "pt-BR", label: t("language.ptBR") },
  ];

  return (
    <div className="flex items-center gap-1.5">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => setLocale(opt.value)}
          className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
            locale === opt.value
              ? "bg-gray-600 text-white"
              : "text-gray-500 hover:text-gray-300"
          }`}
        >
          {opt.value === "en" ? "EN" : "PT"}
        </button>
      ))}
    </div>
  );
}
