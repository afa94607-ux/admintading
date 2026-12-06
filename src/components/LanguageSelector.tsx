import React from 'react';
import { Globe } from 'lucide-react';
import { type AdminLang, useI18n } from '../i18n/I18nContext';

interface LanguageSelectorProps {
  variant?: 'light' | 'dark';
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ variant = 'light' }) => {
  const { lang, setLang, t } = useI18n();

  const selectClasses =
    variant === 'dark'
      ? 'bg-[#2F4054] text-white border-slate-600 focus:border-[#1890FF]'
      : 'bg-white text-slate-700 border-slate-300 focus:border-[#1890FF]';

  return (
    <div className="inline-flex items-center gap-1.5">
      <Globe
        className={`w-3.5 h-3.5 shrink-0 ${variant === 'dark' ? 'text-slate-300' : 'text-slate-500'}`}
      />
      <select
        aria-label={t('lang.label')}
        value={lang}
        onChange={(e) => setLang(e.target.value as AdminLang)}
        className={`px-2 py-1 text-xs border rounded focus:outline-none cursor-pointer ${selectClasses}`}
      >
        <option value="en">{t('lang.en')}</option>
        <option value="zh-CN">{t('lang.zh-CN')}</option>
        <option value="km">{t('lang.km')}</option>
      </select>
    </div>
  );
};
