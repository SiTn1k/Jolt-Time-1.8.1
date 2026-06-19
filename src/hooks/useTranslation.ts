import { useState, useCallback } from 'react';
import { t, setLanguage, getLanguage, Language } from '../i18n/config';

export function useTranslation() {
  const [language, setLangState] = useState<Language>(getLanguage());

  const setLang = useCallback((lang: Language) => {
    setLanguage(lang);
    setLangState(lang);
  }, []);

  const translate = useCallback((key: string, fallback?: string) => {
    return t(key, fallback);
  }, []);

  return {
    t: translate,
    language,
    setLanguage: setLang,
  };
}
