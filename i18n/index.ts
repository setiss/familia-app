import da from './da';
import es from './es';

export type TranslationKey = keyof typeof da;

const translations = { da, es };

export type Language = keyof typeof translations;

export function t(key: TranslationKey, lang: Language, params?: Record<string, string>): string {
  let text = translations[lang][key] || translations['da'][key] || key;
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      text = text.replace(`{${k}}`, v);
    });
  }
  return text;
}

export default translations;
