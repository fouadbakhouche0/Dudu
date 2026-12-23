import { cookies } from "next/headers";
import { ar, type Dict } from "../content/ar";
import { de } from "../content/de";
import { en } from "../content/en";
import { es } from "../content/es";
import { fr } from "../content/fr";
import { defaultLocale, isLocale, LOCALE_COOKIE, type Locale } from "./locales";

const dicts: Record<Locale, Dict> = { ar, en, fr, es, de };

export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  const v = store.get(LOCALE_COOKIE)?.value;
  return isLocale(v) ? v : defaultLocale;
}

export function getDict(locale: Locale): Dict {
  return dicts[locale];
}
