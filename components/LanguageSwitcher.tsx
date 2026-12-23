"use client";

import { useRouter } from "next/navigation";
import { isLocale, LOCALE_COOKIE, localeNames, locales } from "@/lib/locales";
import { useI18n } from "./I18nProvider";

export function LanguageSwitcher() {
  const { locale, t } = useI18n();
  const router = useRouter();

  function change(value: string) {
    if (!isLocale(value)) return;
    document.cookie = `${LOCALE_COOKIE}=${value}; path=/; max-age=31536000; samesite=lax`;
    try {
      localStorage.setItem(LOCALE_COOKIE, value);
    } catch {
      /* storage unavailable: the cookie is enough */
    }
    router.refresh();
  }

  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">{t.common.language}</span>
      <select
        value={locale}
        onChange={(e) => change(e.target.value)}
        className="min-h-11 cursor-pointer rounded-full border border-gold/40 bg-coal px-4 py-2 text-sm text-gold-soft focus:border-gold"
      >
        {locales.map((l) => (
          <option key={l} value={l}>
            {localeNames[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
