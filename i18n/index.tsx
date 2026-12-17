import React, { createContext, useState, useContext, useMemo, useCallback, useEffect } from 'react';
import es, { Translations } from './locales/es';
import en from './locales/en';

const translations: { [key in Language]: Translations } = { es, en };

export type Language = 'es' | 'en';

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, options?: { [key: string]: string | number }) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

const findTranslation = (lang: Language, keys: string[]): string | undefined => {
    let result: any = translations[lang];
    for (const k of keys) {
        result = result?.[k];
        if (result === undefined) return undefined;
    }
    return result;
};

const currentLanguage = (): Language => {
    try {
        const saved = localStorage.getItem('andanzas_lang');
        return saved === 'en' || saved === 'es' ? saved : 'es';
    } catch { return 'es'; }
};

/**
 * Traducción fuera de componentes (servicios, constantes de módulo, subcomponentes de una sola línea).
 * Lee el idioma guardado; en componentes React se prefiere useI18n().t, que además se re-renderiza al cambiar de idioma.
 */
export const translate = (key: string, options?: { [key: string]: string | number }): string => {
    const keys = key.split('.');
    let translation = findTranslation(currentLanguage(), keys) ?? findTranslation('es', keys) ?? key;
    if (options) {
        Object.keys(options).forEach(optKey => {
            translation = translation.split(`{{${optKey}}}`).join(String(options[optKey]));
        });
    }
    return translation;
};

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Intentar leer del almacenamiento local, si no existe, usar 'es' (español) por defecto
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('andanzas_lang');
    return (saved === 'en' || saved === 'es') ? saved : 'es';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('andanzas_lang', lang);
  };

  const t = useCallback((key: string, options?: { [key: string]: string | number }): string => {
    const keys = key.split('.');

    let translation = findTranslation(language, keys) ?? findTranslation('es', keys) ?? key;

    if (options) {
      Object.keys(options).forEach(optKey => {
        translation = translation.split(`{{${optKey}}}`).join(String(options[optKey]));
      });
    }

    return translation;
  }, [language]);

  const value = useMemo(() => ({ language, setLanguage, t }), [language, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = () => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};