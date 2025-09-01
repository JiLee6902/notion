export enum Language {
  KO = 'ko',
  EN = 'en',
}

export class LanguageCurrencyMap {
  static getCurrency(language: Language): string {
    switch (language) {
      case Language.KO:
        return 'KRW';
      case Language.EN:
        return 'USD';
      default:
        return 'USD';
    }
  }
}
