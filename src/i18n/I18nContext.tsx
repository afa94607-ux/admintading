import React, { createContext, useContext, useEffect, useState } from 'react';
import en from '../locales/en.json';
import zhCN from '../locales/zh-CN.json';
import km from '../locales/km.json';

export type AdminLang = 'en' | 'zh-CN' | 'km';

const STORAGE_KEY = 'aurex_admin_lang';

const DICTIONARIES: Record<AdminLang, Record<string, any>> = {
  en,
  'zh-CN': zhCN,
  km,
};

const INTL_LOCALES: Record<AdminLang, string> = {
  en: 'en-US',
  'zh-CN': 'zh-CN',
  km: 'km-KH',
};

function getNested(obj: Record<string, any>, path: string): string | undefined {
  const parts = path.split('.');
  let cur: any = obj;
  for (const p of parts) {
    if (cur == null || typeof cur !== 'object') return undefined;
    cur = cur[p];
  }
  return typeof cur === 'string' ? cur : undefined;
}

interface I18nContextValue {
  lang: AdminLang;
  setLang: (lang: AdminLang) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  formatDateTime: (value: string | number | Date) => string;
  formatDate: (value: string | number | Date) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<AdminLang>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'zh-CN' || saved === 'km') return saved;
    } catch {
      // Ignore storage error
    }
    return 'en';
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage error
    }
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (next: AdminLang) => {
    setLangState(next);
  };

  const t = (key: string, vars?: Record<string, string | number>): string => {
    let template = getNested(DICTIONARIES[lang], key) ?? getNested(DICTIONARIES.en, key) ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        template = template.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
      }
    }
    return template;
  };

  const formatDateTime = (value: string | number | Date): string => {
    const d = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return new Intl.DateTimeFormat(INTL_LOCALES[lang], {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(d);
  };

  const formatDate = (value: string | number | Date): string => {
    const d = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return new Intl.DateTimeFormat(INTL_LOCALES[lang], {
      dateStyle: 'medium',
    }).format(d);
  };

  return (
    <I18nContext.Provider value={{ lang, setLang, t, formatDateTime, formatDate }}>
      {children}
    </I18nContext.Provider>
  );
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
