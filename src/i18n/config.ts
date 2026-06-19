import uk from './locales/uk.json';
import en from './locales/en.json';

export type Language = 'uk' | 'en';
export type TranslationKeys = typeof uk;

const translations: Record<Language, TranslationKeys> = { uk, en };

let currentLanguage: Language = 'uk';

export function setLanguage(lang: Language): void {
  currentLanguage = lang;
}

export function getLanguage(): Language {
  return currentLanguage;
}

export function t(key: string, fallback?: string): string {
  const keys = key.split('.');
  let value: unknown = translations[currentLanguage];

  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = (value as Record<string, unknown>)[k];
    } else {
      return fallback ?? key;
    }
  }

  return typeof value === 'string' ? value : fallback ?? key;
}

export { translations };
