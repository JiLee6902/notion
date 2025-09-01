import { Injectable } from '@nestjs/common';
import { PAYMENT_METHODS_CONFIG } from '../constants';

export interface LocalizedPaymentMethod {
  pg: string;
  pay_method: string;
  label: string;
}

// Simple translation mappings for payment methods
const PAYMENT_METHOD_TRANSLATIONS: Record<string, Record<string, string>> = {
  en: {
    'payment.title': 'Payment',
    'payment.methods.card': 'Credit Card',
    'payment.methods.vbank': 'Virtual Account',
    'payment.methods.trans': 'Bank Transfer',
    'payment.methods.phone': 'Mobile Payment',
    'payment.methods.cultureland': 'Cultureland',
    'payment.methods.kakaopay': 'Kakao Pay',
    'payment.methods.payco': 'Payco',
    'payment.methods.lpay': 'L Pay',
    'payment.methods.tosspay': 'Toss Pay',
    'payment.methods.paypal': 'PayPal',
  },
  ko: {
    'payment.title': '결제',
    'payment.methods.card': '카드',
    'payment.methods.vbank': '가상계좌',
    'payment.methods.trans': '계좌이체',
    'payment.methods.phone': '휴대폰결제',
    'payment.methods.cultureland': '컬쳐랜드',
    'payment.methods.kakaopay': '카카오페이',
    'payment.methods.payco': '페이코',
    'payment.methods.lpay': 'L페이',
    'payment.methods.tosspay': '토스페이',
    'payment.methods.paypal': 'PayPal',
  },
};

@Injectable()
export class PaymentMethodsProvider {
  /**
   * Simple translation function
   * @param key Translation key
   * @param language Language code
   * @returns Translated string
   */
  private translate(key: string, language: string): string {
    return (
      PAYMENT_METHOD_TRANSLATIONS[language]?.[key] ||
      PAYMENT_METHOD_TRANSLATIONS['en'][key] ||
      key
    );
  }

  /**
   * Get localized payment methods
   * @param language Language code (en, ko, etc.)
   * @param enabledMethods Optional array of enabled payment methods
   * @returns Array of localized payment methods
   */
  async getLocalizedPaymentMethods(
    language: string = 'ko',
    enabledMethods?: string[],
  ): Promise<LocalizedPaymentMethod[]> {
    let methods = PAYMENT_METHODS_CONFIG;

    // Filter by enabled methods if provided
    if (enabledMethods && enabledMethods.length > 0) {
      methods = methods.filter((method) =>
        enabledMethods.includes(method.pay_method),
      );
    }

    // Translate labels using the simple translation function
    return methods.map((method) => ({
      pg: method.pg,
      pay_method: method.pay_method,
      label: this.translate(`payment.methods.${method.pay_method}`, language),
    }));
  }

  /**
   * Get localized payment title
   * @param language Language code
   * @returns Localized payment title
   */
  async getPaymentTitle(language: string = 'ko'): Promise<string> {
    return this.translate('payment.title', language);
  }

  /**
   * Get payment methods by country/region
   * @param country Country code
   * @param language Language code
   * @returns Country-specific payment methods
   */
  async getPaymentMethodsByCountry(
    country: string,
    language: string = 'ko',
  ): Promise<LocalizedPaymentMethod[]> {
    // Define country-specific payment methods
    const countryMethods: Record<string, string[]> = {
      KR: ['card', 'kakaopay', 'tosspay'],
      US: ['card', 'paypal'],
      // Add more countries as needed
    };

    const enabledMethods = countryMethods[country] || ['card'];
    return this.getLocalizedPaymentMethods(language, enabledMethods);
  }
}
