import { Language } from '@watch/common/enum/language.enum';

type TranslationData = {
  [key in Language]?: Record<string, any>;
};

const isPlainObject = (value: any): boolean => {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
};

export const getSupportedLanguages = (): Language[] => {
  return Object.values(Language);
};

const isLanguageKey = (key: string): key is Language => {
  return getSupportedLanguages().includes(key as Language);
};

/**
 * FE format: { url: '', en: { title: '', description: '' }, ko: { title: '', description: '' } }
 * BE format: { url: '', translations: [{ language: 'en', title: '', description: '' }, { language: 'ko', title: '', description: '' }] }
 */
export function transformTranslations(input: any): any {
  if (Array.isArray(input)) {
    return input.map((item) => transformTranslations(item));
  }

  if (!isPlainObject(input)) {
    return input;
  }

  const result: Record<string, any> = {};
  const translationData: TranslationData = {};
  const supportedLanguages = getSupportedLanguages();

  for (const key in input) {
    const value = input[key];

    if (isLanguageKey(key)) {
      if (isPlainObject(value)) {
        translationData[key] = value;
      }
    } else {
      if (isPlainObject(value)) {
        result[key] = transformTranslations(value);
      } else {
        result[key] = value;
      }
    }
  }

  const translations: Array<{ language: Language; [key: string]: any }> = [];

  for (const language of supportedLanguages) {
    if (
      translationData[language] &&
      Object.keys(translationData[language]).length > 0
    ) {
      translations.push({
        language,
        ...translationData[language],
      });
    }
  }

  if (translations.length > 0) {
    result.translations = translations;
  }

  return result;
}

export function transformNestedTranslations(
  input: any,
  nestedKeys: string[] = [],
): any {
  if (Array.isArray(input)) {
    return input.map((item) => transformNestedTranslations(item, nestedKeys));
  }

  if (!isPlainObject(input)) {
    return input;
  }

  const result: Record<string, any> = {};

  for (const key in input) {
    const value = input[key];

    if (nestedKeys.includes(key) && isPlainObject(value)) {
      result[key] = transformTranslations(value);
    } else if (isPlainObject(value)) {
      result[key] = transformNestedTranslations(value, nestedKeys);
    } else {
      result[key] = value;
    }
  }

  return transformTranslations(result);
}

export function validateTranslationStructure(
  data: any,
  requiredLanguages: Language[] = [],
): boolean {
  if (!isPlainObject(data)) {
    return false;
  }

  const supportedLanguages = getSupportedLanguages();
  const hasLanguageData = supportedLanguages.some((lang) => lang in data);

  if (!hasLanguageData && requiredLanguages.length > 0) {
    return false;
  }

  for (const requiredLang of requiredLanguages) {
    if (!(requiredLang in data) || !isPlainObject(data[requiredLang])) {
      return false;
    }
  }

  return true;
}

export function extractTranslationFields(
  translationData: Record<string, any>,
): string[] {
  const fields = new Set<string>();
  const supportedLanguages = getSupportedLanguages();

  for (const language of supportedLanguages) {
    if (translationData[language] && isPlainObject(translationData[language])) {
      Object.keys(translationData[language]).forEach((key) => fields.add(key));
    }
  }

  return Array.from(fields);
}

export function mergeTranslationDefaults(
  data: any,
  defaults: Record<string, any> = {},
): any {
  const transformed = transformTranslations(data);

  if (transformed.translations && Array.isArray(transformed.translations)) {
    transformed.translations = transformed.translations.map((translation) => ({
      ...defaults,
      ...translation,
    }));
  }

  return transformed;
}
