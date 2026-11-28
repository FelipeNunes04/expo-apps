import { getLocales } from "expo-localization";
import ptBR from "../../locales/pt-BR.json";
import en from "../../locales/en.json";
import es from "../../locales/es.json";

export type Language = "pt" | "en" | "es";
type Dict = { [key: string]: string | string[] | Dict };

const dictionaries: Record<Language, Dict> = { pt: ptBR, en, es };

function detect(): { language: Language; locale: string; region: string | null } {
  const first = getLocales()[0];
  const code = first?.languageCode ?? "pt";
  // Unsupported system languages fall back to English.
  const language: Language = code === "pt" || code === "es" ? code : "en";
  return { language, locale: first?.languageTag ?? "pt-BR", region: first?.regionCode ?? null };
}

const detected = detect();
export const language: Language = detected.language;
/** BCP-47 tag used for number formatting (e.g. "pt-BR", "en-US"). */
export const locale = detected.locale;
export const region = detected.region;

function lookup(dict: Dict, key: string): string | string[] | undefined {
  let node: string | string[] | Dict | undefined = dict;
  for (const part of key.split(".")) {
    if (node == null || typeof node === "string" || Array.isArray(node)) return undefined;
    node = node[part];
  }
  return typeof node === "string" || Array.isArray(node) ? node : undefined;
}

function interpolate(s: string, params?: Record<string, string | number>): string {
  if (!params) return s;
  return s.replace(/\{\{(\w+)\}\}/g, (_, k: string) => (params[k] != null ? String(params[k]) : ""));
}

/**
 * Translate `key` ("home.title"). With a numeric `count` param, `key_one` /
 * `key_other` are tried first. Falls back to pt-BR, then to the key itself.
 */
export function t(key: string, params?: Record<string, string | number>): string {
  const keys =
    typeof params?.count === "number" ? [`${key}_${params.count === 1 ? "one" : "other"}`, key] : [key];
  for (const dict of [dictionaries[language], dictionaries.pt]) {
    for (const k of keys) {
      const v = lookup(dict, k);
      if (typeof v === "string") return interpolate(v, params);
    }
  }
  return key;
}

/** String arrays (e.g. reminder text pools). */
export function tList(key: string): string[] {
  const v = lookup(dictionaries[language], key) ?? lookup(dictionaries.pt, key);
  return Array.isArray(v) ? v : [];
}
